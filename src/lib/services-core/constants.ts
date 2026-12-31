import type {
  CoreWindowContextPrice,
  CoreSneakerTurnaroundMeta,
  CoreSneakerTurnaround,
  CoreContext,
  CoreServiceType,
  CoreLaundryPerLoadAddOn,
  CoreLaundryPerOrderAddOn,
  CoreIroningItemType,
} from './types';

export const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';
export const QLD_BOUNDS = { north: -9.1, south: -29.6, east: 153.8, west: 138.5 };

export const ROUTE_BASE_FEE = 35;
export const ROUTE_PER_KM_RATE = 2.6;
export const ROUTE_PER_MIN_RATE = 0.45;
export const ROUTE_MIN_PRICE = 55;
export const ROUTE_AVG_SPEED_KMH = 40;
export const ROUTE_SCOPES = ['dump_delivery', 'dump_transport'] as const;

export const WINDOW_PRICES: Record<'home' | 'commercial', CoreWindowContextPrice> = {
  home: { pane: 8.0, track: 4.0, screen: 4.0 },
  commercial: { pane: 14.0, track: 11.0 },
};

// Car-detailing price update (9 Dec 2026). Off unless NEXT_PUBLIC_PRICING_DEC_2026=1,
// so the old prices stay live until the flag is switched on. Turn the env var off
// (or unset it) to restore the previous prices; no code revert is needed.
// NEXT_PUBLIC_* is inlined at build time, so a redeploy is needed after changing it.
export const PRICING_DEC_2026 = process.env.NEXT_PUBLIC_PRICING_DEC_2026 === '1';

// Express / Full base prices: previous (kept in code) and Dec 2026 values.
export const AUTO_BASE_PRICES_LEGACY = { wash: 99, full: 239 } as const;
export const AUTO_BASE_PRICES_DEC_2026 = { wash: 165, full: 310 } as const;
/** Lowest car-detailing price (Express hatch) shown in "From $X" labels when the flag is on. */
export const AUTO_FROM_PRICE_DEC_2026 = 165;
/** Use for "From $X" car labels: the Dec 2026 lowest price when the flag is on, else the previous label value. */
export const autoFromPrice = (legacy: number) => (PRICING_DEC_2026 ? AUTO_FROM_PRICE_DEC_2026 : legacy);

const AUTO_BASE_PRICES = PRICING_DEC_2026 ? AUTO_BASE_PRICES_DEC_2026 : AUTO_BASE_PRICES_LEGACY;

// Final standard car-detailing prices (2 seat rows, unknown vehicle age, no add-ons).
// Updated 31 Dec 2026. Used only when NEXT_PUBLIC_PRICING_DEC_2026=1.
export const AUTO_PRICE_TABLE_DEC_2026 = {
  hatch: { 'auto.wash': 165, 'auto.interior': 175, 'auto.full': 310, 'auto.monthly': 135 },
  sedan: { 'auto.wash': 180, 'auto.interior': 185, 'auto.full': 345, 'auto.monthly': 135 },
  suv:   { 'auto.wash': 220, 'auto.interior': 215, 'auto.full': 365, 'auto.monthly': 150 },
  ute:   { 'auto.wash': 245, 'auto.interior': 240, 'auto.full': 390, 'auto.monthly': 160 },
  van:   { 'auto.wash': 270, 'auto.interior': 275, 'auto.full': 420, 'auto.monthly': 175 },
  '4wd': { 'auto.wash': 295, 'auto.interior': 285, 'auto.full': 445, 'auto.monthly': 175 },
} as const;

export const AUTO_HEAVY_SOILING_PRICE = 40;
export const AUTO_MONTHLY_DESCRIPTION =
  'For vehicles already kept in good condition. Book monthly; about 1.25 hr per visit.';
export const AUTO_MONTHLY_INCLUSIONS = [
  'Exterior hand wash',
  'Wheels and tyres',
  'Vacuum',
  'Interior wipe-down',
  'Windows inside and out',
];
export const AUTO_HEAVY_SOILING_NOTE =
  'Optional heavy soiling surcharge for heavy pet hair, mould or biohazard such as vomit: +$40 to $80, confirmed after photos.';

export const PRICE_OVERRIDE: Record<string, number> = {
  'dump.bin': 20,
  'laundry.fold': 30,
  'sneaker.basic': 40,
  'sneaker.full': 60,
  'auto.wash': AUTO_BASE_PRICES.wash,
  'auto.interior': 149,
  'auto.full': AUTO_BASE_PRICES.full,
  ...(PRICING_DEC_2026 ? { 'auto.monthly': 135, 'auto.heavy_soiling': AUTO_HEAVY_SOILING_PRICE } : {}),
};

export const SNEAKER_MULTI_PRICING: { pairs: number; price: number; popular?: boolean }[] = [
  { pairs: 1,  price: 40 },
  { pairs: 2,  price: 75 },
  { pairs: 3,  price: 95,  popular: true },
  { pairs: 5,  price: 145 },
  { pairs: 10, price: 270 },
];

export const LAUNDRY_PER_LOAD_ADDONS: Record<CoreLaundryPerLoadAddOn, { label: string; price: number }> = {
  eco_detergent:      { label: 'Sensitive / eco detergent', price: 3  },
  extra_rinse:        { label: 'Extra rinse',               price: 4  },
  whites_brightening: { label: 'Whites / brightening',      price: 10 },
};

export const LAUNDRY_PER_ORDER_ADDONS: Record<CoreLaundryPerOrderAddOn, { label: string; price: number }> = {
  hygiene_sanitise:   { label: 'Hygiene / sanitise',    price: 15 },
  express_turnaround: { label: 'Express turnaround',    price: 15 },
};

export const LAUNDRY_IRONING_PRICES: Record<CoreIroningItemType, { label: string; price: number }> = {
  standard:       { label: 'Standard item',  price: 4 },
  business_shirt: { label: 'Business shirt', price: 5 },
  complex:        { label: 'Complex item',   price: 8 },
};

export const AUTO_SIZE_CATEGORIES = ['hatch', 'sedan', 'suv', 'ute', 'van', '4wd'] as const;

export const SNEAKER_TURNAROUND: { key: CoreSneakerTurnaround; label: string; multiplier: number }[] = [
  { key: 'standard', label: 'Standard', multiplier: 1 },
  { key: 'express', label: 'Express', multiplier: 1 },
  { key: 'priority', label: 'Priority', multiplier: 1 },
];

export const SNEAKER_TURNAROUND_META: CoreSneakerTurnaroundMeta[] = [
  {
    key: 'standard',
    label: 'Standard',
    window: '3–5 business days',
    surcharge: 0,
    queuePriority: 0,
    capacity: Infinity,
  },
  { key: 'express', label: 'Express', window: '1–2 business days', surcharge: 5, queuePriority: 1, capacity: 5 },
  { key: 'priority', label: 'Priority', window: 'Same week', surcharge: 10, queuePriority: 2, capacity: 2 },
];

export const POLICY = {
  paceFactor: 1.1,
  minBlock: { home: 75, commercial: 110 } as const,
  labourRate: { home: 85, commercial: 130 } as const,
  guard: 1.25,
  roundingTo: 10,
  travelBaseKm: 25,
  travelPerKm: 1.2,
  parkingMin: 10,
  disabilityExtraMins: 0,
};

export const SERVICE_REGIONS = [
  'Brisbane',
  'Ipswich',
  'Gold Coast',
  'Sunshine Coast',
  'Flagstone',
  'Jimboomba',
  'Greenbank',
  'Scenic Rim',
] as const;

export const ALLOWED_SERVICES_BY_CONTEXT: Record<CoreContext, CoreServiceType[]> = {
  home: ['windows', 'cleaning', 'yard', 'dump', 'auto', 'laundry_sneakers'],
  commercial: ['windows', 'cleaning', 'yard'],
  ndis: ['cleaning', 'yard'],
};

export const DEFAULT_DUMP_RUN = { loadType: 'single_item', loads: 1 } as const;
export const DEFAULT_DUMP_DELIVERY = {
  itemType: null,
  distance: 'same_suburb',
  assist: 'no_help',
  extraStops: 0,
  priority: false,
  stairsAtDropoff: false,
} as const;
export const DEFAULT_DUMP_TRANSPORT = {
  moveType: 'house',
  stairs: 'none',
  loadSize: 'small_load',
  helpers: 1,
  urgent: false,
  afterHours: false,
} as const;

export const WINDOWS_BASE_PER_STOREY_MIN = 175;

export const WIN_RULES = {
  WEIGHT: { INT: 4, EXT: 5, TRACK: 5, SCREEN: 5 } as const,
  TARGETS: {
    windows_full: 265,
    windows_interior: 145,
    windows_exterior: 145,
    windows_tracks: 115,
  },
} as const;

export const yardLabourRate = (context?: CoreContext) =>
  context === 'commercial' ? POLICY.labourRate.commercial : POLICY.labourRate.home;
