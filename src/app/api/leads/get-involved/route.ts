// -----------------------------------------------------------------------------
// POST /api/leads/get-involved — "Interested in working with us?"
// -----------------------------------------------------------------------------
// Name, phone, and role (participant / family / support coordinator).
// Writes a leads row plus an inbound conversation so it shows in Bud OS Leads.
// Records a server-side visitor_events conversion. UI is also gated by
// NEXT_PUBLIC_SERVICES_REFRESH; this route refuses the write when that flag is off.
// -----------------------------------------------------------------------------

import { NextRequest, NextResponse } from 'next/server';
import { createServiceClientSafe } from '@/lib/supabase/server';
import { getResendClient, FROM_ADDRESS } from '@/lib/email/resend';
import { recordAnalyticsEvent } from '@/lib/analytics/server';
import {
  checkRateLimit,
  getClientIp,
  getInvolvedEnquiryRatelimit,
} from '@/lib/rate-limit';
import {
  enquiryMessage,
  isHoneypotFilled,
  parseGetInvolvedEnquiry,
  sanitizeSessionId,
  type EnquiryField,
} from '@/lib/leads/get-involved-enquiry';

export const dynamic = 'force-dynamic';

const FIELD_ORDER: EnquiryField[] = ['name', 'phone', 'role'];

export async function POST(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_SERVICES_REFRESH !== '1') {
    return NextResponse.json({ error: 'Not available' }, { status: 404 });
  }

  const ip = getClientIp(req);
  const rl = await checkRateLimit(getInvolvedEnquiryRatelimit, `get-involved:${ip}`);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many enquiries. Please wait a few minutes and try again.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Enter your name.', field: 'name' }, { status: 400 });
  }

  if (isHoneypotFilled(body)) {
    return NextResponse.json({ success: true });
  }

  const record = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const parsed = parseGetInvolvedEnquiry({
    name: record.name,
    phone: record.phone,
    role: record.role,
  });
  if (!parsed.ok) {
    const field = FIELD_ORDER.find((key) => parsed.errors[key]);
    return NextResponse.json(
      { error: field ? parsed.errors[field] : 'Check the form and try again.', field: field ?? 'name' },
      { status: 400 },
    );
  }

  const client = createServiceClientSafe();
  if (!client) {
    return NextResponse.json(
      { error: 'We could not send that just now. Please try again.' },
      { status: 503 },
    );
  }

  const { name, phone, role, roleLabel, serviceType } = parsed.value;
  const message = enquiryMessage(roleLabel);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: lead, error: leadErr } = await (client as any)
    .from('leads')
    .insert({
      customer_name: name,
      customer_phone: phone,
      customer_email: null,
      service_type: serviceType,
      source: 'website',
      response_status: 'awaiting_response',
      reply_channel: 'phone',
    })
    .select('id')
    .single();

  if (leadErr || !lead?.id) {
    console.error('[api/leads/get-involved] insert failed:', leadErr?.message);
    return NextResponse.json(
      { error: 'We could not send that just now. Please try again.' },
      { status: 500 },
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error: convoErr } = await (client as any).from('lead_conversations').insert({
    lead_id: lead.id,
    direction: 'inbound',
    channel: 'website',
    body: message,
    author_label: name,
    metadata: {
      source: 'get_involved_enquiry',
      role,
      page: '/get-involved',
    },
  });
  if (convoErr) {
    console.error('[api/leads/get-involved] conversation insert failed:', convoErr.message);
  }

  void recordAnalyticsEvent({
    sessionId: sanitizeSessionId(record.session_id),
    eventName: 'get_involved_enquiry_submitted',
    eventLabel: roleLabel,
    page: '/get-involved',
    source: 'server',
    eventData: { role, lead_id: String(lead.id) },
  });

  void notifyAdmin({ name, phone, roleLabel });

  return NextResponse.json({ success: true });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function notifyAdmin(input: { name: string; phone: string; roleLabel: string }) {
  const resend = getResendClient();
  if (!resend) return;

  const name = escapeHtml(input.name);
  const phone = escapeHtml(input.phone);
  const roleLabel = escapeHtml(input.roleLabel);

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: 'admin@budsatwork.com',
    subject: `Get involved enquiry — ${input.name}`,
    html: `
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Phone:</strong> ${phone}</p>
      <p><strong>I am a…</strong> ${roleLabel}</p>
      <hr />
      <p style="color:#666;font-size:12px;">
        This enquiry is in
        <a href="https://budsatwork.com/dashboard/leads">Bud OS Leads</a>.
        Call them back. No email was collected.
      </p>
    `.trim(),
  }).catch((err: unknown) => {
    console.error('[api/leads/get-involved] notification email failed:', err);
  });
}
