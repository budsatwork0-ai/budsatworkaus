import { describe, it, expect, vi, afterEach } from 'vitest';

// service-data.tsx contains JSX (icon components) which rolldown can't parse
// in a node test environment, so stub just the car-detailing tasks.
vi.mock('@/app/(public)/services/lib/service-data', () => ({
  TASK_MAP: new Map([
    ['auto.wash', { code: 'auto.wash', service: 'auto', name: 'Express Detail', unit: 'vehicle', minutes: 120, p10: 99, median: 99, p90: 99 }],
    ['auto.interior', { code: 'auto.interior', service: 'auto', name: 'Interior Reset Detail', unit: 'vehicle', minutes: 120, p10: 149, median: 149, p90: 149 }],
    ['auto.full', { code: 'auto.full', service: 'auto', name: 'Signature Full Detail', unit: 'vehicle', minutes: 240, p10: 239, median: 239, p90: 239 }],
    ['auto.monthly', { code: 'auto.monthly', service: 'auto', name: 'Monthly Maintenance', unit: 'vehicle', minutes: 75, p10: 135, median: 135, p90: 135 }],
    ['auto.heavy_soiling', { code: 'auto.heavy_soiling', service: 'auto', name: 'Heavy soiling', unit: 'vehicle', minutes: 0, p10: 40, median: 40, p90: 80 }],
  ]),
}));

const SIZES = ['hatch', 'sedan', 'suv', 'ute', 'van', '4wd'] as const;
type AutoScope = 'auto_express' | 'auto_interior' | 'auto_full' | 'auto_monthly';

type Options = {
  rows?: number;
  childSeats?: number;
  heavySoiling?: boolean;
  year?: number | null;
  distanceKm?: number;
};

async function fullQuote(
  flagOn: boolean,
  scope: AutoScope,
  sizeIdx: number,
  category: string = SIZES[sizeIdx],
  opts: Options = {},
) {
  vi.resetModules();
  if (flagOn) vi.stubEnv('NEXT_PUBLIC_PRICING_DEC_2026', '1');
  else vi.stubEnv('NEXT_PUBLIC_PRICING_DEC_2026', '');
  const { priceQuote, selectedFromParams } = await import('@/app/(public)/services/lib/pricing/engine');
  const autoParams = {
    vehicle_size: sizeIdx + 1,
    rows: opts.rows ?? 2,
    child_seats: opts.childSeats ?? 0,
    heavy_soiling: opts.heavySoiling ? 1 : 0,
  };
  const selected = selectedFromParams('auto', scope, autoParams, { secondStorey: false });
  return priceQuote({
    context: 'home',
    currentService: 'auto',
    currentScope: scope,
    selected,
    distanceKm: opts.distanceKm ?? 0,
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
    autoYear: opts.year ?? null,
    autoParams,
  } as never);
}

async function quote(flagOn: boolean, scope: AutoScope, sizeIdx: number, category?: string, opts?: Options) {
  return (await fullQuote(flagOn, scope, sizeIdx, category, opts)).total;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

const EXPECTED: Record<AutoScope, number[]> = {
  auto_express:  [165, 180, 220, 245, 270, 295],
  auto_interior: [175, 185, 215, 240, 275, 285],
  auto_full:     [310, 345, 365, 390, 420, 445],
  auto_monthly:  [135, 135, 150, 160, 175, 175],
};

describe('car detailing prices (NEXT_PUBLIC_PRICING_DEC_2026)', () => {
  for (const scope of Object.keys(EXPECTED) as AutoScope[]) {
    SIZES.forEach((size, i) => {
      it('flag on: ' + scope + ' for ' + size + ' is $' + EXPECTED[scope][i], async () => {
        expect(await quote(true, scope, i)).toBe(EXPECTED[scope][i]);
      });
    });
  }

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

  it('flag off: Interior keeps its previous prices', async () => {
    const off = [];
    for (let i = 0; i < 6; i++) off.push(await quote(false, 'auto_interior', i));
    expect(off).toEqual([150, 165, 205, 230, 265, 270]);
  });

  it('flag off: the new package and add-on are not offered', async () => {
    expect(await quote(false, 'auto_monthly', 0)).toBe(0);
    expect(await quote(false, 'auto_express', 0, 'hatch', { heavySoiling: true })).toBe(100);
  });

  it('flag on: charges for extra seat rows and child seats as before', async () => {
    expect(await quote(true, 'auto_interior', 0, 'hatch', { rows: 3 })).toBe(200);
    expect(await quote(true, 'auto_interior', 0, 'hatch', { childSeats: 2 })).toBe(215);
    expect(await quote(true, 'auto_full', 0, 'hatch', { rows: 3, childSeats: 2 })).toBe(335);
    expect(await quote(true, 'auto_monthly', 0, 'hatch', { rows: 3, childSeats: 1 })).toBe(180);
    expect(await quote(true, 'auto_express', 0, 'hatch', { rows: 3, childSeats: 2 })).toBe(165);
  });

  it('flag on: applies luxury, muscle and older-car adjustments', async () => {
    const oldYear = new Date().getFullYear() - 30;
    expect(await quote(true, 'auto_express', 1, 'luxury')).toBe(205);
    expect(await quote(true, 'auto_express', 1, 'muscle')).toBe(215);
    expect(await quote(true, 'auto_interior', 0, 'hatch', { year: oldYear })).toBe(140);
    expect(await quote(true, 'auto_monthly', 0, 'hatch', { year: oldYear })).toBe(110);
  });

  it('flag on: adds travel beyond 25 km', async () => {
    expect(await quote(true, 'auto_express', 0, 'hatch', { distanceKm: 25 })).toBe(165);
    // 50 km beyond 25 km = 25 km x $1.20 = $30
    expect(await quote(true, 'auto_express', 0, 'hatch', { distanceKm: 50 })).toBe(195);
    expect(await quote(true, 'auto_monthly', 0, 'hatch', { distanceKm: 50 })).toBe(165);
  });

  it('flag on: adds a flat $40 for optional heavy soiling to every package', async () => {
    for (const scope of Object.keys(EXPECTED) as AutoScope[]) {
      expect(await quote(true, scope, 1, 'luxury', { heavySoiling: true }))
        .toBe((await quote(true, scope, 1, 'luxury')) + 40);
    }
  });

  it('flag on: Monthly Maintenance takes about 75 minutes', async () => {
    const q = await fullQuote(true, 'auto_monthly', 0, 'hatch', { heavySoiling: true });
    expect(q.minutes).toBe(75);
  });
});
