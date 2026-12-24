import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const createServiceClientSafe = vi.fn();
const recordAnalyticsEvent = vi.fn();
const getResendClient = vi.fn();
const checkRateLimit = vi.fn();

vi.mock('@/lib/supabase/server', () => ({ createServiceClientSafe }));
vi.mock('@/lib/analytics/server', () => ({ recordAnalyticsEvent }));
vi.mock('@/lib/email/resend', () => ({
  getResendClient,
  FROM_ADDRESS: 'Buds At Work <admin@budsatwork.com>',
}));
vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: (...args: unknown[]) => checkRateLimit(...args),
  getClientIp: () => '127.0.0.1',
  getInvolvedEnquiryRatelimit: null,
}));

function post(body: unknown) {
  return new NextRequest('https://app.test/api/leads/get-involved', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function makeClient() {
  const inserts: { table: string; row: Record<string, unknown> }[] = [];
  return {
    inserts,
    from(table: string) {
      return {
        insert(row: Record<string, unknown>) {
          inserts.push({ table, row });
          const result = Promise.resolve({ data: { id: 'lead-1' }, error: null });
          return {
            select: () => ({
              single: async () => ({ data: { id: 'lead-1' }, error: null }),
            }),
            then: result.then.bind(result),
          };
        },
      };
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.NEXT_PUBLIC_SERVICES_REFRESH = '1';
  checkRateLimit.mockResolvedValue({ allowed: true });
  getResendClient.mockReturnValue(null);
  recordAnalyticsEvent.mockResolvedValue(undefined);
});

describe('POST /api/leads/get-involved', () => {
  it('stays closed when the services refresh flag is off', async () => {
    process.env.NEXT_PUBLIC_SERVICES_REFRESH = '';
    const client = makeClient();
    createServiceClientSafe.mockReturnValue(client);
    const { POST } = await import('@/app/api/leads/get-involved/route');

    const res = await POST(post({ name: 'Sam', phone: '0412345678', role: 'participant' }));

    expect(res.status).toBe(404);
    expect(client.inserts).toHaveLength(0);
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });

  it('stores a phone lead, a conversation, and a conversion event', async () => {
    const client = makeClient();
    createServiceClientSafe.mockReturnValue(client);
    const send = vi.fn(async () => ({ data: { id: 'email-1' }, error: null }));
    getResendClient.mockReturnValue({ emails: { send } });
    const { POST } = await import('@/app/api/leads/get-involved/route');

    const res = await POST(post({
      name: 'Sam Nguyen',
      phone: '0412 345 678',
      role: 'support_coordinator',
      session_id: 'baw_session_1',
    }));
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body.success).toBe(true);
    expect(client.inserts[0]).toMatchObject({
      table: 'leads',
      row: {
        customer_name: 'Sam Nguyen',
        customer_phone: '0412 345 678',
        customer_email: null,
        service_type: 'Get involved · Support coordinator',
        source: 'website',
        response_status: 'awaiting_response',
        reply_channel: 'phone',
      },
    });
    expect(client.inserts[1]).toMatchObject({
      table: 'lead_conversations',
      row: {
        lead_id: 'lead-1',
        direction: 'inbound',
        channel: 'website',
        body: 'Interested in working with Buds At Work. Role: Support coordinator.',
        metadata: {
          source: 'get_involved_enquiry',
          role: 'support_coordinator',
          page: '/get-involved',
        },
      },
    });
    expect(recordAnalyticsEvent).toHaveBeenCalledWith(expect.objectContaining({
      sessionId: 'baw_session_1',
      eventName: 'get_involved_enquiry_submitted',
      eventLabel: 'Support coordinator',
      page: '/get-involved',
      source: 'server',
      eventData: { role: 'support_coordinator', lead_id: 'lead-1' },
    }));
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][0].to).toBe('admin@budsatwork.com');
  });

  it('rejects an incomplete enquiry and ignores honeypot hits', async () => {
    const client = makeClient();
    createServiceClientSafe.mockReturnValue(client);
    const { POST } = await import('@/app/api/leads/get-involved/route');

    const invalid = await POST(post({ name: 'Sam', phone: '12', role: 'participant' }));
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).field).toBe('phone');

    const honeypot = await POST(post({
      name: 'Sam',
      phone: '0412345678',
      role: 'participant',
      _honey: 'bot',
    }));
    expect(honeypot.status).toBe(200);
    expect(client.inserts).toHaveLength(0);
    expect(recordAnalyticsEvent).not.toHaveBeenCalled();
  });
});
