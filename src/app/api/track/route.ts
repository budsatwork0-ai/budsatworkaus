// src/app/api/track/route.ts
// Enhanced public endpoint for the VisitorTracker component.
// Handles: pageview, heartbeat, engagement (scroll/time data), and event (CTA clicks).
// Writes to: site_visitors (live presence), page_views (append-only log),
//            analytics_sessions (persistent historical), visitor_events (CTA tracking).

import { NextRequest, NextResponse } from 'next/server';
import { createServiceClientSafe } from '@/lib/supabase/server';
import {
  checkRateLimit,
  createRateLimiter,
  getClientIp,
  trackRatelimit,
} from '@/lib/rate-limit';
import type { AnalyticsEventData } from '@/lib/analytics/shared';
import {
  ANALYTICS_BOT_FILTER,
  ANALYTICS_ENGAGEMENT_V2,
  ANALYTICS_FIRST_PARTY_BASIC,
} from '@/lib/analytics/flags';
import {
  LEGACY_BOT_RE,
  classifyCountry,
  classifyUserAgent,
} from '@/lib/analytics/traffic-flags';

// In-memory fallback for local dev (Upstash env vars unset). On Vercel the
// in-memory map resets per cold-start, so production MUST run on Upstash —
// trackRatelimit returns null when the env vars aren't configured, in which
// case we drop into this fallback. Keep limits identical between the two.
const fallbackTrackLimiter = createRateLimiter({ limit: 120, windowMs: 10 * 60 * 1000 });

const BOT_RE = LEGACY_BOT_RE;

function str(value: unknown, max = 255): string | null {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, max) : null;
}

export async function POST(req: NextRequest) {
  // Rate limit by IP — durable, shared across serverless instances via Upstash
  // Redis when configured. Falls back to per-instance in-memory in dev.
  const ip = getClientIp(req);
  const { allowed } = trackRatelimit
    ? await checkRateLimit(trackRatelimit, ip)
    : fallbackTrackLimiter(ip);
  if (!allowed) return new NextResponse(null, { status: 429 });

  // Parse body
  let body: unknown;
  try { body = await req.json(); }
  catch { return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 }); }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const {
    session_id,
    page,
    page_title,
    referrer,
    event_type,
    is_returning,
    // UTM params (sent on first pageview only)
    utm_source,
    utm_medium,
    utm_campaign,
    utm_term,
    utm_content,
    // Engagement data for the PREVIOUS page (sent with each pageview)
    prev_page,
    prev_time_on_page,
    prev_scroll_depth,
    // Engagement flush (event_type === 'engagement')
    time_on_page,
    scroll_depth,
    // CTA events (event_type === 'event')
    event_name,
    event_label,
    event_data,
    event_value,
    quote_id,
    order_id,
    // First-party basic (NEXT_PUBLIC_ANALYTICS_FIRST_PARTY_BASIC)
    landing_path,
    fbclid,
    tracking_mode,
    // Engagement v2 (NEXT_PUBLIC_ANALYTICS_ENGAGEMENT_V2)
    session_seconds_delta,
  } = b;

  const validEventTypes = ['pageview', 'heartbeat', 'engagement', 'event'];

  if (
    typeof session_id !== 'string' || !session_id ||
    typeof page !== 'string' || !page.startsWith('/') ||
    !validEventTypes.includes(event_type as string)
  ) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const ua = req.headers.get('user-agent') ?? '';

  // Vercel geolocation headers
  const rawCity = req.headers.get('x-vercel-ip-city');
  const city = rawCity ? decodeURIComponent(rawCity) : null;
  const country = req.headers.get('x-vercel-ip-country') ?? null;

  const uaClass = classifyUserAgent(ua);
  const countryClass = classifyCountry(country);

  if (ANALYTICS_BOT_FILTER) {
    // Bots stay out of sessions/page views (as before), but each bot pageview
    // is recorded as a labelled visitor_events row instead of vanishing.
    if (uaClass.isBot || BOT_RE.test(ua)) {
      if (event_type === 'pageview') {
        const botSupabase = createServiceClientSafe();
        if (botSupabase) {
          await (botSupabase as any).from('visitor_events').insert({
            session_id,
            event_name: 'bot_hit',
            event_label: uaClass.botName ?? 'legacy_pattern',
            page,
            source: 'server',
            event_data: {
              bot_name: uaClass.botName ?? 'legacy_pattern',
              user_agent: ua.slice(0, 200),
              country: countryClass.country,
              is_overseas: countryClass.isOverseas,
            },
            created_at: new Date().toISOString(),
          });
        }
      }
      return NextResponse.json({ ok: true });
    }
  } else if (BOT_RE.test(ua)) {
    // Legacy behaviour: drop bots
    return NextResponse.json({ ok: true });
  }

  const supabase = createServiceClientSafe();
  if (!supabase) return NextResponse.json({ ok: true });

  const now = new Date().toISOString();

  // -------------------------------------------------------------------------
  // 1. UPSERT site_visitors (live presence table — still cleaned every 10 min)
  // -------------------------------------------------------------------------
  if (event_type !== 'engagement') {
    await (supabase as any)
      .from('site_visitors')
      .upsert(
        {
          session_id,
          current_page: page,
          page_title: typeof page_title === 'string' ? page_title : null,
          referrer: event_type === 'pageview' && typeof referrer === 'string' ? referrer : undefined,
          user_agent: ua || null,
          city,
          country,
          last_seen_at: now,
        },
        { onConflict: 'session_id', ignoreDuplicates: false }
      );
  }

  const ensureSessionExists = async () => {
    const { error: insertErr } = await (supabase as any)
      .from('analytics_sessions')
      .insert({
        session_id,
        referrer: typeof referrer === 'string' ? referrer : null,
        user_agent: ua || null,
        city,
        country,
        utm_source: typeof utm_source === 'string' ? utm_source : null,
        utm_medium: typeof utm_medium === 'string' ? utm_medium : null,
        utm_campaign: typeof utm_campaign === 'string' ? utm_campaign : null,
        utm_term: typeof utm_term === 'string' ? utm_term : null,
        utm_content: typeof utm_content === 'string' ? utm_content : null,
        is_returning: Boolean(is_returning),
        pages_visited: 0,
        total_seconds: 0,
        first_seen_at: now,
        last_seen_at: now,
      });

    if (insertErr) {
      await (supabase as any)
        .from('analytics_sessions')
        .update({ last_seen_at: now })
        .eq('session_id', session_id);
    }
  };

  // -------------------------------------------------------------------------
  // 2. UPSERT analytics_sessions (persistent — never deleted)
  // -------------------------------------------------------------------------
  if (event_type === 'pageview') {
    // Try INSERT first (new session). If conflict, UPDATE last_seen + pages_visited.
    const { error: insertErr } = await (supabase as any)
      .from('analytics_sessions')
      .insert({
        session_id,
        referrer: typeof referrer === 'string' ? referrer : null,
        user_agent: ua || null,
        city,
        country,
        utm_source: typeof utm_source === 'string' ? utm_source : null,
        utm_medium: typeof utm_medium === 'string' ? utm_medium : null,
        utm_campaign: typeof utm_campaign === 'string' ? utm_campaign : null,
        utm_term: typeof utm_term === 'string' ? utm_term : null,
        utm_content: typeof utm_content === 'string' ? utm_content : null,
        is_returning: Boolean(is_returning),
        pages_visited: 1,
        total_seconds: 0,
        first_seen_at: now,
        last_seen_at: now,
      });

    if (insertErr) {
      // Session already exists — increment pages_visited and update last_seen
      await (supabase as any).rpc('increment_session_pages', { p_session_id: session_id, p_now: now });
    } else if (ANALYTICS_FIRST_PARTY_BASIC || ANALYTICS_BOT_FILTER) {
      // New session: store attribution + traffic labels that have no column
      // of their own (fbclid, landing path, overseas/in-app flags) in the
      // existing visitor_events.event_data JSONB. No schema change needed.
      const meta: AnalyticsEventData = {};
      if (ANALYTICS_FIRST_PARTY_BASIC) {
        meta.landing_path = str(landing_path, 250);
        meta.fbclid = str(fbclid, 255);
        meta.referrer = str(referrer, 250);
        meta.utm_source = str(utm_source, 120);
        meta.utm_medium = str(utm_medium, 120);
        meta.utm_campaign = str(utm_campaign, 120);
        meta.utm_term = str(utm_term, 120);
        meta.utm_content = str(utm_content, 120);
        meta.tracking_mode = str(tracking_mode, 40);
      }
      if (ANALYTICS_BOT_FILTER) {
        meta.country = countryClass.country;
        meta.is_overseas = countryClass.isOverseas;
        meta.is_bot = false;
        meta.in_app_browser = uaClass.inAppBrowser;
      }
      await (supabase as any).from('visitor_events').insert({
        session_id,
        event_name: 'session_meta',
        event_label: ANALYTICS_BOT_FILTER && countryClass.isOverseas ? 'overseas' : null,
        page,
        source: 'server',
        event_data: meta,
        created_at: now,
      });
    }
  } else {
    await ensureSessionExists();
  }

  // Engagement v2: clients send the not-yet-counted seconds explicitly, so
  // repeated flushes (pagehide + visibilitychange + heartbeat) never
  // double-count session time.
  const useDelta = ANALYTICS_ENGAGEMENT_V2 && typeof session_seconds_delta === 'number' && Number.isFinite(session_seconds_delta);
  if (useDelta && (session_seconds_delta as number) > 0) {
    await (supabase as any).rpc('increment_session_time', {
      p_session_id: session_id,
      p_seconds: Math.min(Math.round(session_seconds_delta as number), 1800),
      p_now: now,
    });
  }

  // Update total time on site when we receive engagement data
  if (!useDelta && (event_type === 'engagement' || event_type === 'pageview') && typeof time_on_page === 'number' && time_on_page > 0) {
    await (supabase as any).rpc('increment_session_time', {
      p_session_id: session_id,
      p_seconds: Math.min(time_on_page, 1800), // cap at 30 min
      p_now: now,
    });
  }

  // -------------------------------------------------------------------------
  // 3. INSERT page_views (append-only)
  // -------------------------------------------------------------------------
  if (event_type === 'pageview') {
    await (supabase as any)
      .from('page_views')
      .insert({
        session_id,
        page,
        page_title: typeof page_title === 'string' ? page_title : null,
        viewed_at: now,
        utm_source: typeof utm_source === 'string' ? utm_source : null,
        utm_medium: typeof utm_medium === 'string' ? utm_medium : null,
        utm_campaign: typeof utm_campaign === 'string' ? utm_campaign : null,
      });
  }

  // -------------------------------------------------------------------------
  // 4. UPDATE prev page's engagement data (scroll_depth + time_on_page)
  // Sent alongside a new pageview — applies to the page the visitor just left.
  // -------------------------------------------------------------------------
  if (
    event_type === 'pageview' &&
    typeof prev_page === 'string' && prev_page &&
    (typeof prev_time_on_page === 'number' || typeof prev_scroll_depth === 'number')
  ) {
    // Update the most recent page_view row for this session + page
    await (supabase as any)
      .from('page_views')
      .update({
        ...(typeof prev_time_on_page === 'number' ? { time_on_page: Math.min(prev_time_on_page, 3600) } : {}),
        ...(typeof prev_scroll_depth === 'number' ? { scroll_depth: Math.min(prev_scroll_depth, 100) } : {}),
      })
      .eq('session_id', session_id)
      .eq('page', prev_page)
      .order('viewed_at', { ascending: false })
      .limit(1);
  }

  // Handle engagement flush (beforeunload / visibilitychange). With engagement
  // v2 the 30s heartbeat also carries elapsed time + scroll depth, so Instagram
  // in-app sessions keep a real duration even if the exit beacon is lost.
  if (event_type === 'engagement' || (ANALYTICS_ENGAGEMENT_V2 && event_type === 'heartbeat')) {
    if (typeof time_on_page === 'number' || typeof scroll_depth === 'number') {
      await (supabase as any)
        .from('page_views')
        .update({
          ...(typeof time_on_page === 'number' ? { time_on_page: Math.min(time_on_page, 3600) } : {}),
          ...(typeof scroll_depth === 'number' ? { scroll_depth: Math.min(scroll_depth as number, 100) } : {}),
        })
        .eq('session_id', session_id)
        .eq('page', page)
        .order('viewed_at', { ascending: false })
        .limit(1);
    }
  }

  // -------------------------------------------------------------------------
  // 5. INSERT visitor_events (CTA clicks / custom events)
  // -------------------------------------------------------------------------
  if (event_type === 'event' && typeof event_name === 'string' && event_name) {
    const normalizedEventData =
      event_data && typeof event_data === 'object' && !Array.isArray(event_data)
        ? (event_data as AnalyticsEventData)
        : {};

    await (supabase as any)
      .from('visitor_events')
      .insert({
        session_id,
        event_name,
        event_label: typeof event_label === 'string' ? event_label : null,
        page,
        source: 'client',
        quote_id: typeof quote_id === 'string' ? quote_id : null,
        order_id: typeof order_id === 'string' ? order_id : null,
        event_value: typeof event_value === 'number' && Number.isFinite(event_value) ? event_value : null,
        event_data: normalizedEventData,
        created_at: now,
      });
  }

  // -------------------------------------------------------------------------
  // 6. CLEAN stale site_visitors (live presence only — not analytics_sessions)
  // -------------------------------------------------------------------------
  if (event_type === 'pageview' || event_type === 'heartbeat') {
    const staleThreshold = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    await (supabase as any)
      .from('site_visitors')
      .delete()
      .lt('last_seen_at', staleThreshold);
  }

  return NextResponse.json({ ok: true });
}
