import { describe, expect, it } from 'vitest';
import {
  collectEnquiryErrors,
  enquiryMessage,
  isHoneypotFilled,
  parseGetInvolvedEnquiry,
  sanitizeSessionId,
} from '@/lib/leads/get-involved-enquiry';

const valid = {
  name: 'Sam Nguyen',
  phone: '0412 345 678',
  role: 'family',
};

describe('get-involved enquiry', () => {
  it('accepts the three required fields and labels the lead for the inbox', () => {
    const parsed = parseGetInvolvedEnquiry(valid);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value).toMatchObject({
      name: 'Sam Nguyen',
      phone: '0412 345 678',
      role: 'family',
      roleLabel: 'Family member',
      serviceType: 'Get involved · Family member',
    });
    expect(enquiryMessage(parsed.value.roleLabel)).toBe(
      'Interested in working with Buds At Work. Role: Family member.',
    );
  });

  it('reports every missing field', () => {
    expect(collectEnquiryErrors({ name: ' ', phone: '12', role: 'crew' })).toEqual({
      name: 'Enter your name.',
      phone: 'Enter a phone number we can call.',
      role: 'Choose who you are.',
    });
  });

  it('accepts an international number and a support coordinator', () => {
    const parsed = parseGetInvolvedEnquiry({
      name: '  Alex   Okonkwo ',
      phone: '+61 412 345 678',
      role: 'support_coordinator',
    });
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.value.name).toBe('Alex Okonkwo');
    expect(parsed.value.roleLabel).toBe('Support coordinator');
  });

  it('treats a filled honeypot as spam and keeps session ids to the tracker shape', () => {
    expect(isHoneypotFilled({ _honey: 'bot' })).toBe(true);
    expect(isHoneypotFilled({ _honey: '  ' })).toBe(false);
    expect(sanitizeSessionId('baw_123_abc')).toBe('baw_123_abc');
    expect(sanitizeSessionId('not an id')).toBeNull();
    expect(sanitizeSessionId('x'.repeat(81))).toBeNull();
  });
});
