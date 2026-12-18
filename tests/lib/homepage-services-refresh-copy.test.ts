import { describe, expect, it } from 'vitest';
import {
  REFRESH_HOME_CARDS,
  REFRESH_OFFERS,
  REFRESH_ROTATING_WORDS,
  refreshPublicCopy,
} from '@/app/ui/home/services-refresh-copy';

const RETIRED = /\b(dump runs?|laundry|sneaker|sneakers|shoe cleaning|shoes|courier|ironing|junk|rubbish removal|delivery)\b/i;

describe('homepage services refresh copy', () => {
  const copy = refreshPublicCopy().join('\n');

  it('does not name retired services', () => {
    expect(copy).not.toMatch(RETIRED);
  });

  it('names the live home, business and NDIS-ready lineup', () => {
    expect(copy).toMatch(/window cleaning/i);
    expect(copy).toMatch(/house cleaning/i);
    expect(copy).toMatch(/yard care/i);
    expect(copy).toMatch(/wheelie bin/i);
    expect(copy).toMatch(/car detailing/i);
    expect(copy).toMatch(/commercial window cleaning/i);
    expect(copy).toMatch(/office & commercial cleaning/i);
    expect(copy).toMatch(/commercial yard & grounds/i);
    expect(copy).toMatch(/NDIS-ready home & yard support/i);
    expect(copy).toMatch(/community and life skills|community & life skills/i);
  });

  it('keeps public wording rules', () => {
    expect(copy).not.toMatch(/jacko/i);
    expect(copy).not.toMatch(/real pay/i);
    expect(copy).not.toMatch(/participant/i);
    expect(copy).toMatch(/NDIS-ready/);
  });

  it('drops laundry, delivery and shoes from the hero rotator', () => {
    expect(REFRESH_ROTATING_WORDS).toEqual(['home', 'windows', 'yard', 'car', 'office', 'garden']);
  });

  it('prices only the existing home services and quotes the rest', () => {
    const priced = REFRESH_HOME_CARDS.filter((card) => card.priceKey);
    const quoted = REFRESH_HOME_CARDS.filter((card) => !card.priceKey);
    expect(priced.map((card) => card.key)).toEqual(['windows', 'cleaning', 'yard', 'auto']);
    expect(quoted.every((card) => card.priceLine === 'Free quote')).toBe(true);
    expect(REFRESH_HOME_CARDS.some((card) => card.key === 'dump' || card.key === 'laundry_sneakers')).toBe(false);
  });

  it('replaces dump runs and laundry in the offer catalog', () => {
    const names = REFRESH_OFFERS.map((offer) => offer.name).join(' ');
    expect(names).not.toMatch(/dump|laundry|sneaker/i);
    expect(REFRESH_OFFERS).toHaveLength(9);
  });
});
