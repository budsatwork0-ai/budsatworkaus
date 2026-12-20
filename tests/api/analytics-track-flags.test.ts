import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const createServiceClientSafe = vi.fn();

vi.mock('@/lib/supabase/server', () => ({ createServiceClientSafe }));
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(async () => ({ allowed: true })),
  createRateLimiter: () => () => ({ allowed: true }),
  getClientIp: () => '127.0.0.1',
  trackRatelimit: null,
}));

type Call = { table: string; op: string; payload?: unknown };

function fakeSupabase(opts: { sessionExists?: boolean } = {}) {
  const calls: Call[] = [];
  const rpc = vi.fn(async (name: string, args: unknown) => {
    calls.push({ table: 'rpc', op: name, payload: args });
    return { error: null };
  });
  const from = (table: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chain: any = {};
    const result = { error: null as unknown };
    chain.insert = (payload: unknown) => {
      calls.push({ table, op: 'insert', payload });
      if (table === 'analytics_sessions' && opts.sessionExists) result.error = { code: '23505' };
      return chain;
    };
    chain.upsert = (payload: unknown) => { calls.push({ table, op: 'upsert', payload }); return chain; };
    chain.update = (payload: unknown) => { calls.push({ table, op: 'update', payload }); return chain; };
    chain.delete = () => { calls.push({ table, op: 'delete' }); return chain; };
    for (const m of ['eq', 'lt', 'order', 'limit', 'select', 'gte']) chain[m] = () => chain;
    chain.then = (resolve: (v: unknown) => unknown) => resolve(result);
    return chain;
  };
  return { client: { from, rpc }, calls };
}

const IPHONE_IG =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0';

function req(body: Record<string, unknown>, headers: Record<string, string> = {}) {
  return new Request('https://budsatwork.com/api/track', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': IPHONE_IG, 'x-vercel-ip-country': 'AU', ...headers },
    body: JSON.stringify(body),
  });
}

async function loadRoute(flags: Record<string, string>) {
  vi.resetModules();
  for (const name of [
    'NEXT_PUBLIC_ANALYTICS_FIRST_PARTY_BASIC',
    'NEXT_PUBLIC_ANALYTICS_ENGAGEMENT_V2',
    'NEXT_PUBLIC_ANALYTICS_FUNNEL_LANDING',
    'NEXT_PUBLIC_ANALYTICS_BOT_FILTER',
  ]) vi.stubEnv(name, flags[name] ?? '');
  const mod = await import('@/app/api/track/route');
  return mod.POST;
}

const pageview = {
  session_id: 'tab-1',
  page: '/services',
  page_title: 'Services',
  event_type: 'pageview',
  referrer: 'https://l.instagram.com/',
  utm_source: 'facebook',
  utm_campaign: 'windows',
  fbclid: 'IwAR123',
  landing_path: '/services',
  tracking_mode: 'cookieless',
};

describe('/api/track analytics flags', () => {
  beforeEach(() => createServiceClientSafe.mockReset());
  afterEach(() => vi.unstubAllEnvs());

  it('flags off: behaves as before (no extra visitor_events rows, bots dropped)', async () => {
    const { client, calls } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({});
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req(pageview) as any);
    expect(calls.some((c) => c.table === 'visitor_events')).toBe(false);
    const session = calls.find((c) => c.table === 'analytics_sessions' && c.op === 'insert');
    expect(session?.payload).not.toHaveProperty('fbclid');

    calls.length = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req(pageview, { 'user-agent': 'facebookexternalhit/1.1' }) as any);
    expect(calls).toEqual([]);
  });

  it('first-party basic: stores fbclid + landing path in a session_meta event (existing columns only)', async () => {
    const { client, calls } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({ NEXT_PUBLIC_ANALYTICS_FIRST_PARTY_BASIC: 'true' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await POST(req(pageview) as any);
    expect(res.status).toBe(200);
    const meta = calls.find((c) => c.table === 'visitor_events');
    expect(meta?.payload).toMatchObject({
      session_id: 'tab-1',
      event_name: 'session_meta',
      source: 'server',
      event_data: { fbclid: 'IwAR123', landing_path: '/services', utm_source: 'facebook', utm_campaign: 'windows', tracking_mode: 'cookieless' },
    });
    const session = calls.find((c) => c.table === 'analytics_sessions' && c.op === 'insert');
    expect(Object.keys(session?.payload as object).sort()).toEqual([
      'city', 'country', 'first_seen_at', 'is_returning', 'last_seen_at', 'pages_visited', 'referrer',
      'session_id', 'total_seconds', 'user_agent', 'utm_campaign', 'utm_content', 'utm_medium', 'utm_source', 'utm_term',
    ]);
  });

  it('first-party basic: no duplicate session_meta for an existing session', async () => {
    const { client, calls } = fakeSupabase({ sessionExists: true });
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({ NEXT_PUBLIC_ANALYTICS_FIRST_PARTY_BASIC: 'true' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req(pageview) as any);
    expect(calls.some((c) => c.table === 'visitor_events')).toBe(false);
  });

  it('bot filter: records bot pageviews as bot_hit without creating a session', async () => {
    const { client, calls } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({ NEXT_PUBLIC_ANALYTICS_BOT_FILTER: 'true' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req(pageview, { 'user-agent': 'meta-externalagent/1.1', 'x-vercel-ip-country': 'US' }) as any);
    expect(calls.some((c) => c.table === 'analytics_sessions' || c.table === 'page_views')).toBe(false);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      table: 'visitor_events',
      op: 'insert',
      payload: { event_name: 'bot_hit', event_data: { bot_name: 'meta_crawler', country: 'US', is_overseas: true } },
    });
  });

  it('bot filter: labels overseas humans and in-app browsers on session_meta', async () => {
    const { client, calls } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({ NEXT_PUBLIC_ANALYTICS_BOT_FILTER: 'true' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req(pageview, { 'x-vercel-ip-country': 'SG' }) as any);
    const meta = calls.find((c) => c.table === 'visitor_events');
    expect(meta?.payload).toMatchObject({
      event_name: 'session_meta',
      event_label: 'overseas',
      event_data: { country: 'SG', is_overseas: true, is_bot: false, in_app_browser: 'instagram' },
    });
    // Bot-filter alone must not store attribution fields.
    expect((meta?.payload as { event_data: object }).event_data).not.toHaveProperty('fbclid');
  });

  it('engagement v2: heartbeat updates page_views and adds only the delta to session time', async () => {
    const { client, calls } = fakeSupabase({ sessionExists: true });
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({ NEXT_PUBLIC_ANALYTICS_ENGAGEMENT_V2: 'true' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req({ session_id: 'tab-1', page: '/services', event_type: 'heartbeat', time_on_page: 30, scroll_depth: 55, session_seconds_delta: 30 }) as any);
    expect(calls.find((c) => c.table === 'rpc' && c.op === 'increment_session_time')?.payload).toMatchObject({ p_seconds: 30 });
    expect(calls.find((c) => c.table === 'page_views' && c.op === 'update')?.payload).toEqual({ time_on_page: 30, scroll_depth: 55 });
  });

  it('engagement v2: a zero-delta repeat flush does not add session time', async () => {
    const { client, calls } = fakeSupabase({ sessionExists: true });
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({ NEXT_PUBLIC_ANALYTICS_ENGAGEMENT_V2: 'true' });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req({ session_id: 'tab-1', page: '/services', event_type: 'engagement', time_on_page: 30, scroll_depth: 55, session_seconds_delta: 0 }) as any);
    expect(calls.some((c) => c.op === 'increment_session_time')).toBe(false);
    expect(calls.find((c) => c.table === 'page_views' && c.op === 'update')?.payload).toEqual({ time_on_page: 30, scroll_depth: 55 });
  });

  it('engagement v2 off: heartbeat does not touch page_views', async () => {
    const { client, calls } = fakeSupabase({ sessionExists: true });
    createServiceClientSafe.mockReturnValue(client);
    const POST = await loadRoute({});
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await POST(req({ session_id: 'tab-1', page: '/services', event_type: 'heartbeat', time_on_page: 30, session_seconds_delta: 30 }) as any);
    expect(calls.some((c) => c.table === 'page_views')).toBe(false);
    expect(calls.some((c) => c.op === 'increment_session_time')).toBe(false);
  });
});

describe('/api/analytics/quote-funnel services_landed', () => {
  afterEach(() => vi.unstubAllEnvs());

  async function loadFunnel(on: boolean) {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_ANALYTICS_FUNNEL_LANDING', on ? 'true' : '');
    return import('@/app/api/analytics/quote-funnel/route');
  }

  function funnelReq(event_name: string) {
    return new Request('https://budsatwork.com/api/analytics/quote-funnel', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'user-agent': IPHONE_IG },
      body: JSON.stringify({ session_id: 'f1', event_name }),
    });
  }

  it('rejects services_landed while the flag is off', async () => {
    const { client } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const { POST } = await loadFunnel(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((await POST(funnelReq('services_landed') as any)).status).toBe(400);
  });

  it('accepts services_landed into quote_funnel_events when the flag is on', async () => {
    const { client, calls } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const { POST } = await loadFunnel(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((await POST(funnelReq('services_landed') as any)).status).toBe(200);
    expect(calls[0]).toMatchObject({ table: 'quote_funnel_events', op: 'insert', payload: { session_id: 'f1', event_name: 'services_landed' } });
  });

  it('stores analytics_session_id and swipe/tap trigger when the columns exist', async () => {
    const { client, calls } = fakeSupabase();
    createServiceClientSafe.mockReturnValue(client);
    const { POST } = await loadFunnel(false);
    const req = new Request('https://budsatwork.com/api/analytics/quote-funnel', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'user-agent': IPHONE_IG },
      body: JSON.stringify({
        session_id: 'funnel-1',
        event_name: 'service_selected',
        service: 'windows',
        analytics_session_id: 'analytics-1',
        trigger: 'swipe',
      }),
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((await POST(req as any)).status).toBe(200);
    expect(calls[0]).toMatchObject({
      table: 'quote_funnel_events',
      op: 'insert',
      payload: {
        session_id: 'funnel-1',
        event_name: 'service_selected',
        analytics_session_id: 'analytics-1',
        trigger: 'swipe',
      },
    });
  });
});
