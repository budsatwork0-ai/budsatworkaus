import { describe, expect, it } from 'vitest';
import {
  priceGutters,
  priceHedges,
  priceLawn,
  pricePressure,
  priceGarden,
  YARD_MOW_MIN,
  YARD_WASH_MIN,
} from '@/lib/services-core/yard-pricing';
import { computeYardQuote } from '@/app/(public)/services/lib/pricing/engine';
import { MARKETING_SERVICES } from '@/lib/marketing-services';
import { SERVICES } from '@/app/(public)/services/lib/service-data';
import { getServicePickQuestion } from '@/app/(public)/services/assistant/flow';

const roundTo10 = (n: number) => Math.round(n / 10) * 10;

describe('yard care pricing fixes', () => {
  it('prices hedge and gutter from traced metres, not enclosed area', () => {
    const hedgeFromLength = computeYardQuote(
      { hedge_m: 87, yard_area: 473, yard_perimeter: 87 },
      { scope: 'yard_hedge' },
    ).cost;
    const hedgeIfAreaWereUsed = priceHedges(473).finalPrice;
    expect(hedgeFromLength).toBe(priceHedges(87).finalPrice);
    expect(hedgeFromLength).toBeLessThan(hedgeIfAreaWereUsed);
    expect(roundTo10(hedgeFromLength)).toBe(530);

    const gutterFromLength = computeYardQuote(
      { gutter_m: 87, yard_area: 473, yard_perimeter: 87 },
      { scope: 'gutter_clean' },
    ).cost;
    const gutterIfAreaWereUsed = priceGutters(473).finalPrice;
    expect(gutterFromLength).toBe(priceGutters(87).finalPrice);
    expect(gutterFromLength).toBeLessThan(gutterIfAreaWereUsed);
    expect(roundTo10(gutterFromLength)).toBe(440);
  });

  it('does not treat yard_area as hedge or gutter length', () => {
    expect(computeYardQuote({ yard_area: 473, hedge_m: 0 }, { scope: 'yard_hedge' }).cost)
      .not.toBe(priceHedges(473).finalPrice);
    expect(computeYardQuote({ yard_area: 473, gutter_m: 0 }, { scope: 'gutter_clean' }).cost)
      .not.toBe(priceGutters(473).finalPrice);
    expect(computeYardQuote({ yard_area: 473, yard_perimeter: 87 }, { scope: 'yard_hedge' }).cost)
      .toBe(priceHedges(87).finalPrice);
  });

  it('hits the approved mow price points and $90 minimum', () => {
    expect(priceLawn(150).finalPrice).toBe(YARD_MOW_MIN);
    expect(priceLawn(200).finalPrice).toBe(90);
    expect(roundTo10(priceLawn(350).finalPrice)).toBe(110);
    expect(roundTo10(priceLawn(600).finalPrice)).toBe(140);
    expect(roundTo10(priceLawn(1000).finalPrice)).toBe(190);
  });

  it('enforces a $150 wash minimum while keeping driveway prices on market', () => {
    expect(pricePressure(20).finalPrice).toBe(YARD_WASH_MIN);
    expect(roundTo10(pricePressure(49).finalPrice)).toBe(240);
    expect(roundTo10(pricePressure(60).finalPrice)).toBe(290);
  });

  it('keeps garden sample prices unchanged', () => {
    expect(roundTo10(priceGarden(142).finalPrice)).toBe(130);
    expect(roundTo10(priceGarden(348).finalPrice)).toBe(270);
  });

  it('applies the 1.6 two-storey gutter multiplier', () => {
    const one = priceGutters(87).finalPrice;
    const two = priceGutters(87, { twoStorey: true }).finalPrice;
    expect(two).toBe(Math.round(one * 1.6));
    expect(
      computeYardQuote({ gutter_m: 87 }, { scope: 'gutter_clean', isTwoStoreyGutter: true }).cost,
    ).toBe(two);
  });

  it('advertises Yard Care from $90 everywhere the starting price is published', () => {
    expect(MARKETING_SERVICES.yard.from).toBe(90);
    expect(SERVICES.find((s) => s.key === 'yard')?.from).toBe('$90');
    const yardOption = getServicePickQuestion('home').options?.find((o) => o.value === 'yard');
    expect(yardOption?.sublabel).toBe('From $90');
  });
});
