/**
 * Public /get-involved "Interested in working with us?" enquiry.
 * Three required fields only: name, phone, and who the person is.
 * Stored on the existing `leads` row (email stays null; reply channel is phone).
 */

export const GET_INVOLVED_ROLES = [
  { value: 'participant', label: 'Participant' },
  { value: 'family', label: 'Family member' },
  { value: 'support_coordinator', label: 'Support coordinator' },
] as const;

export type GetInvolvedRole = (typeof GET_INVOLVED_ROLES)[number]['value'];
export type EnquiryField = 'name' | 'phone' | 'role';

const ROLE_LABELS = new Map<string, string>(GET_INVOLVED_ROLES.map((role) => [role.value, role.label]));

export type GetInvolvedEnquiry = {
  name: string;
  phone: string;
  role: GetInvolvedRole;
  roleLabel: string;
  serviceType: string;
};

export function serviceTypeForRole(roleLabel: string): string {
  return `Get involved · ${roleLabel}`;
}

export function enquiryMessage(roleLabel: string): string {
  return `Interested in working with Buds At Work. Role: ${roleLabel}.`;
}

export function collectEnquiryErrors(input: {
  name?: unknown;
  phone?: unknown;
  role?: unknown;
}): Partial<Record<EnquiryField, string>> {
  const errors: Partial<Record<EnquiryField, string>> = {};

  const name = typeof input.name === 'string' ? input.name.trim().replace(/\s+/g, ' ') : '';
  if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name)) {
    errors.name = 'Enter your name.';
  }

  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const digits = phone.replace(/\D/g, '');
  if (!phone || phone.length > 32 || digits.length < 8 || digits.length > 15 || !/^[\d\s()+.-]+$/.test(phone)) {
    errors.phone = 'Enter a phone number we can call.';
  }

  const role = typeof input.role === 'string' ? input.role.trim() : '';
  if (!ROLE_LABELS.has(role)) {
    errors.role = 'Choose who you are.';
  }

  return errors;
}

export function parseGetInvolvedEnquiry(input: {
  name?: unknown;
  phone?: unknown;
  role?: unknown;
}): { ok: true; value: GetInvolvedEnquiry } | { ok: false; errors: Partial<Record<EnquiryField, string>> } {
  const errors = collectEnquiryErrors(input);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  const name = (input.name as string).trim().replace(/\s+/g, ' ');
  const phone = (input.phone as string).trim();
  const role = (input.role as string).trim() as GetInvolvedRole;
  const roleLabel = ROLE_LABELS.get(role) as string;

  return {
    ok: true,
    value: {
      name,
      phone,
      role,
      roleLabel,
      serviceType: serviceTypeForRole(roleLabel),
    },
  };
}

export function isHoneypotFilled(body: unknown): boolean {
  if (!body || typeof body !== 'object') return false;
  const honey = (body as { _honey?: unknown })._honey;
  return typeof honey === 'string' && honey.trim().length > 0;
}

/** Keep visitor_events.session_id to the id shape the public tracker already writes. */
export function sanitizeSessionId(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 80) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}
