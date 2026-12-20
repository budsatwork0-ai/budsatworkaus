'use client';

import { ANALYTICS_FUNNEL_LANDING } from '@/lib/analytics/flags';
import { getActivePublicAnalyticsSessionId } from '@/lib/analytics/public';

// Separate session key for funnel tracking — uses sessionStorage so it resets
// on each new tab/browser session, giving true per-session funnel data.
// The persistent visitor ID (_baw_sid in localStorage) is intentionally kept
// separate; add a visitor_id column later if cross-session attribution is needed.
const FUNNEL_SESSION_KEY = '_baw_fsid';

function getOrCreateFunnelSessionId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const existing = window.sessionStorage.getItem(FUNNEL_SESSION_KEY);
    if (existing) return existing;
    const id =
      typeof window.crypto?.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `baw_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    window.sessionStorage.setItem(FUNNEL_SESSION_KEY, id);
    return id;
  } catch {
    return null;
  }
}

export type FunnelEventName =
  | 'services_landed'
  | 'service_selected'
  | 'card_expanded'
  | 'config_started'
  | 'add_to_quote'
  | 'quote_submitted';

export type FunnelEventPayload = {
  service?: string | null;
  scope?: string | null;
  context?: string | null;
  time_spent_seconds?: number | null;
  config_changes?: number | null;
  quote_submitted?: boolean | null;
  /** Distinguishes a deliberate tap from a carousel swipe settle. */
  trigger?: 'swipe' | 'tap' | null;
};

export function trackFunnelEvent(
  eventName: FunnelEventName,
  payload: FunnelEventPayload = {},
): void {
  if (typeof window === 'undefined') return;

  const sessionId = getOrCreateFunnelSessionId();
  if (!sessionId) return;

  // Keep the per-tab funnel id, and also send the main analytics_sessions id
  // so quote_funnel_events can be joined to visitor sessions.
  const analyticsSessionId = getActivePublicAnalyticsSessionId();

  const body = JSON.stringify({
    session_id: sessionId,
    event_name: eventName,
    ...payload,
    ...(analyticsSessionId ? { analytics_session_id: analyticsSessionId } : {}),
  });

  try {
    void fetch('/api/analytics/quote-funnel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    });
  } catch {
    // Tracking must never affect the user flow.
  }
}

const SERVICES_LANDED_KEY = '_baw_fl_landed';

/**
 * Log one services_landed funnel event per tab session when /services loads
 * (NEXT_PUBLIC_ANALYTICS_FUNNEL_LANDING). Captures visitors who leave before
 * picking a service. No-op when the flag is off.
 */
export function trackServicesLandingOnce(pathname: string | null | undefined): boolean {
  if (!ANALYTICS_FUNNEL_LANDING) return false;
  if (typeof window === 'undefined') return false;
  if (pathname !== '/services') return false;
  try {
    if (window.sessionStorage.getItem(SERVICES_LANDED_KEY) === '1') return false;
    window.sessionStorage.setItem(SERVICES_LANDED_KEY, '1');
  } catch {
    return false;
  }
  trackFunnelEvent('services_landed');
  return true;
}
