import { describe, it, expect, vi, afterEach } from 'vitest';

// service-data.tsx contains JSX (icon components) which rolldown can't parse
// in a node test environment, so stub just the three car-detailing tasks.
vi.mock('@/app/(public)/services/lib/service-data', () => ({
  TASK_MAP: new Map([
    ['auto.wash', { code: 'auto.wash', service: 'auto', name: 'Express Detail', unit: 'vehicle', minutes: 120, p10: 99, median: 99, p90: 99 }],
    ['auto.interior', { code: 'auto.interior', service: 'auto', name: 'Interior Reset Detail', unit: 'vehicle', minutes: 120, p10: 149, median: 149, p90: 149 }],
    ['auto.full', { code: 'auto.full', service: 'auto', name: 'Signature Full Detail', unit: 'vehicle', minutes: 240, p10: 239, median: 239, p90: 239 }],
  ]),
}));

const SIZES = ['hatch', 'sedan', 'suv', 'ute', 'van', '4wd'] as const;

async function quote(
  flagOn: boolean,
  scope: 'auto_express' | 'auto_interior' | 'auto_full',
  sizeIdx: number,
  category: string = SIZES[sizeIdx],
) {
  vi.resetModules();
  if (flagOn) vi.stubEnv('NEXT_PUBLIC_PRICING_DEC_2026', '1');
  else vi.stubEnv('NEXT_PUBLIC_PRICING_DEC_2026', '');
  const { priceQuote, selectedFromParams } = await import('@/app/(public)/services/lib/pricing/engine');
  const selected = selectedFromParams(
    'auto',
    scope,
    { vehicle_size: sizeIdx + 1, rows: 2, child_seats: 0 } as never,
    { secondStorey: false },
  );
  return priceQuote({
    context: 'home',
    currentService: 'auto',
    currentScope: scope,
    selected,
    distanceKm: 0,
    paidParking: false,
    tipFee: 0,
    conditionMult: 1,
    conditionLevel: 'standard',
    flags: { petHair: false, greaseSoap: false, clutterAccess: false, secondStorey: false },
    commercialUplift: 0,
    sizeAdjust: 'standard',
    conditionFlat: 0,
    contractDiscount: 0,
    commercialType: null,
    afterHours: false,
    autoCategory: category as never,
    autoSizeCategory: SIZES[sizeIdx],
    autoYear: null,
  } as never).total;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('car detailing prices (NEXT_PUBLIC_PRICING_DEC_2026)', () => {
  it('flag on: Express table is $165/$200/$220/$245/$270/$295', async () => {
    const out = [];
    for (let i = 0; i < 6; i++) out.push(await quote(true, 'auto_express', i));
    expect(out).toEqual([165, 200, 220, 245, 270, 295]);
  });

  it('flag on: Full table is $310/$345/$365/$390/$420/$445', async () => {
    const out = [];
    for (let i = 0; i < 6; i++) out.push(await quote(true, 'auto_full', i));
    expect(out).toEqual([310, 345, 365, 390, 420, 445]);
  });

  it('flag off: Express and Full keep the previous prices', async () => {
    const express = [];
    const full = [];
    for (let i = 0; i < 6; i++) {
      express.push(await quote(false, 'auto_express', i));
      full.push(await quote(false, 'auto_full', i));
    }
    expect(express).toEqual([100, 120, 170, 200, 250, 260]);
    expect(full).toEqual([240, 265, 310, 345, 390, 405]);
  });

  it('Interior is unchanged with the flag on or off', async () => {
    const on = [];
    const off = [];
    for (let i = 0; i < 6; i++) {
      on.push(await quote(true, 'auto_interior', i));
      off.push(await quote(false, 'auto_interior', i));
    }
    expect(on).toEqual([150, 165, 205, 230, 265, 270]);
    expect(off).toEqual(on);
  });
});
