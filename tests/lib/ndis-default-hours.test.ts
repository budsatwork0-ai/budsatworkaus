import { describe, it, expect } from 'vitest';
import {
  NDIS_MIN_HOURS,
  NDIS_HOURLY_RATE,
  resolveNdisHours,
  suggestNdisCleaningHours,
  suggestNdisYardHours,
} from '@/lib/services-core/ndis-pricing';
import { getInitialState } from '@/app/(public)/services/lib/wizard-state';

// 26 Dec 2026: NDIS Cleaning / NDIS Yard Care cards start at the standard
// 2 hr minimum instead of the room/yard-size suggestion (6 hr / 2.5 hr).
describe('NDIS cards default to the standard 2 hr on initial load', () => {
  const initial = getInitialState();
  const cleaningSuggestion = suggestNdisCleaningHours({
    bedrooms: initial.ndisPropertyBedrooms,
    bathrooms: initial.ndisPropertyBathrooms,
    living: initial.ndisPropertyLiving,
    kitchens: initial.ndisPropertyKitchens,
    laundry: initial.ndisPropertyLaundry,
    storeys: initial.ndisPropertyStoreys,
    condition: initial.ndisCondition,
  });
  const yardSuggestion = suggestNdisYardHours(initial.ndisYardSize, initial.ndisCondition);

  it('fresh wizard state starts in the default origin', () => {
    expect(initial.ndisHoursOrigin).toBe('default');
  });

  it('the old suggestions were 6 hr (cleaning) and 2.5 hr (yard)', () => {
    expect(cleaningSuggestion).toBe(6);
    expect(yardSuggestion).toBe(2.5);
  });

  it('initial load shows 2 hr for both cards ($114 at $57.10/hr)', () => {
    expect(NDIS_MIN_HOURS).toBe(2);
    expect(resolveNdisHours(initial.ndisHoursOrigin, initial.ndisEstimatedHours, cleaningSuggestion)).toBe(2);
    expect(resolveNdisHours(initial.ndisHoursOrigin, initial.ndisEstimatedHours, yardSuggestion)).toBe(2);
    expect(Math.round(2 * NDIS_HOURLY_RATE)).toBe(114);
  });

  it('suggested mode follows the inputs, manual mode keeps the user value', () => {
    expect(resolveNdisHours('suggested', 0, cleaningSuggestion)).toBe(6);
    expect(resolveNdisHours('suggested', 0, yardSuggestion)).toBe(2.5);
    expect(resolveNdisHours('manual', 3.5, cleaningSuggestion)).toBe(3.5);
  });

  it('older saved quotes without an origin fall back to the 2 hr default', () => {
    expect(resolveNdisHours(undefined, 3, cleaningSuggestion)).toBe(2);
  });
});
