import { describe, it, expect, afterEach, vi } from 'vitest';
import { ndisRateFor } from '@/lib/services-core/ndis-pricing';

// 9 Dec 2026: optional clamp so remote / very-remote NDIS quotes cannot go
// above the cap defined in code for that slot + service.
// Flag: NEXT_PUBLIC_NDIS_REMOTE_CAP=1 turns it on; default (unset) = off.

const SLOTS = ['weekday_day', 'saturday', 'sunday', 'public_holiday'] as const;
const SERVICES = ['cleaning', 'yard', undefined] as const;
const REMOTE_REGIONS = ['remote', 'very_remote'] as const;

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('NDIS remote / very-remote cap clamp (flag off, default)', () => {
  it('keeps the existing 1.4 / 1.5 loadings', () => {
    vi.stubEnv('NEXT_PUBLIC_NDIS_REMOTE_CAP', '');
    expect(ndisRateFor('weekday_day', 'remote', 'cleaning')).toBe(79.94);
    expect(ndisRateFor('weekday_day', 'very_remote', 'cleaning')).toBe(85.65);
    expect(ndisRateFor('saturday', 'remote', 'cleaning')).toBe(90.43);
    expect(ndisRateFor('saturday', 'very_remote', 'cleaning')).toBe(96.89);
    expect(ndisRateFor('saturday', 'remote', 'yard')).toBe(88.79);
    expect(ndisRateFor('saturday', 'very_remote', 'yard')).toBe(95.13);
  });
});

describe('NDIS remote / very-remote cap clamp (flag on)', () => {
  it('remote and very-remote rates stay at or under the metro cap for every slot and service', () => {
    vi.stubEnv('NEXT_PUBLIC_NDIS_REMOTE_CAP', '1');
    for (const slot of SLOTS) {
      for (const service of SERVICES) {
        const cap = ndisRateFor(slot, 'metro', service);
        for (const region of REMOTE_REGIONS) {
          expect(ndisRateFor(slot, region, service)).toBeLessThanOrEqual(cap);
        }
      }
    }
  });

  it('remote and very-remote rates equal the metro rate for that slot and service', () => {
    vi.stubEnv('NEXT_PUBLIC_NDIS_REMOTE_CAP', '1');
    expect(ndisRateFor('weekday_day', 'remote', 'cleaning')).toBe(57.10);
    expect(ndisRateFor('weekday_day', 'very_remote', 'yard')).toBe(57.10);
    expect(ndisRateFor('sunday', 'remote', 'cleaning')).toBe(64.59);
    expect(ndisRateFor('public_holiday', 'very_remote', 'cleaning')).toBe(64.59);
    expect(ndisRateFor('saturday', 'remote', 'yard')).toBe(63.42);
    expect(ndisRateFor('saturday', 'very_remote', 'yard')).toBe(63.42);
  });

  it('does not change metro or regional rates', () => {
    vi.stubEnv('NEXT_PUBLIC_NDIS_REMOTE_CAP', '1');
    for (const slot of SLOTS) {
      for (const service of SERVICES) {
        const metro = ndisRateFor(slot, 'metro', service);
        expect(ndisRateFor(slot, 'regional', service)).toBe(metro);
      }
    }
    expect(ndisRateFor('weekday_day', 'metro', 'cleaning')).toBe(57.10);
    expect(ndisRateFor('saturday', 'metro', 'cleaning')).toBe(64.59);
    expect(ndisRateFor('saturday', 'metro', 'yard')).toBe(63.42);
  });
});
