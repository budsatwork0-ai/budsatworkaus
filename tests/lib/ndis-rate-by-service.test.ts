import { describe, it, expect } from 'vitest';
import { ndisRateFor } from '@/lib/services-core/ndis-pricing';

// 9 Dec 2026: weekend / public-holiday NDIS cap split by service
// (cleaning $64.59/h, yard $63.42/h). Weekday unchanged at $57.10/h.
describe('NDIS rate by service', () => {
  const weekend = ['saturday', 'sunday', 'public_holiday'] as const;

  it('cleaning is $64.59/h on Saturday, Sunday and public holidays', () => {
    for (const slot of weekend) expect(ndisRateFor(slot, 'metro', 'cleaning')).toBe(64.59);
  });

  it('yard is $63.42/h on Saturday, Sunday and public holidays', () => {
    for (const slot of weekend) expect(ndisRateFor(slot, 'metro', 'yard')).toBe(63.42);
  });

  it('callers that do not name a service keep $63.42/h (lower cap)', () => {
    for (const slot of weekend) expect(ndisRateFor(slot, 'metro')).toBe(63.42);
  });

  it('weekday daytime stays $57.10/h for cleaning and yard', () => {
    expect(ndisRateFor('weekday_day', 'metro', 'cleaning')).toBe(57.10);
    expect(ndisRateFor('weekday_day', 'metro', 'yard')).toBe(57.10);
    expect(ndisRateFor()).toBe(57.10);
  });
});
