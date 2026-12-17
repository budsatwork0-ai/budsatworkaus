/**
 * Clear View Launch Package — approved customer offer (Dec 2026).
 *
 * This is a fixed package price for one scope. It does not change the
 * per-pane window price list. clearViewQuoteTotal() returns $180 only when
 * the customer has explicitly chosen this package and the counts still match.
 * Any other window quote keeps using windowQuoteTotal().
 */

export const CLEAR_VIEW_LAUNCH = {
  id: 'clear-view-launch',
  query: 'clear-view',
  name: 'Clear View Launch Package',
  price: 180,
  quarterlyPrice: 170,
  windows: 12,
  href: '/services?service=windows&offer=clear-view',
  audience: 'Logan & South Brisbane homeowners',
  summary:
    'We clean 12 windows inside and out, plus the tracks, so the home gets its light back. Screens are cleaned too, and you get before-and-after photos when the job is done.',
  guarantee: 'Streak-free, or we come back free. Tell us within 7 days and we re-clean that window at no charge.',
  scarcity: '2 launch bookings a week, for the first 10 customers.',
  quarterly:
    'After this clean, a quarterly plan is $170 a visit, with priority rebooking and a photo report each time.',
  crew:
    'Cleaned by our trained crew — supervised NDIS participants who take real pride in a job done properly.',
  inclusions: [
    '12 windows, inside and out',
    'Tracks included',
    'Free screen clean',
    'Before/after photo report',
    'Priority rebooking',
    'Meet the crew card',
  ],
} as const;

export const CLEAR_VIEW_QUOTE_NOTE =
  'Clear View Launch Package ($180): 12 windows inside and out, tracks included, free screen clean, before/after photo report, priority rebooking, and a Meet the crew card. Streak-free or we come back free within 7 days. 2 launch bookings a week for the first 10 customers in Logan and South Brisbane.';

export const CLEAR_VIEW_QUARTERLY_NOTE =
  'Customer asked about the $170 quarterly plan (a clean every 3 months, with priority rebooking and a photo report each visit). This quote is the $180 launch clean only.';

export const CLEAR_VIEW_ROWS = [
  { label: 'Home', int: CLEAR_VIEW_LAUNCH.windows, ext: CLEAR_VIEW_LAUNCH.windows, tracks: CLEAR_VIEW_LAUNCH.windows, screens: CLEAR_VIEW_LAUNCH.windows },
] as const;

type WindowRow = { int?: number; ext?: number; tracks?: number; screens?: number };

export function clearViewWindowCounts(rows: WindowRow[] | null | undefined) {
  const totals = { int: 0, ext: 0, tracks: 0, screens: 0 };
  for (const row of rows ?? []) {
    totals.int += row.int || 0;
    totals.ext += row.ext || 0;
    totals.tracks += row.tracks || 0;
    totals.screens += row.screens || 0;
  }
  return totals;
}

export function isClearViewScope(rows: WindowRow[] | null | undefined) {
  const counts = clearViewWindowCounts(rows);
  const n = CLEAR_VIEW_LAUNCH.windows;
  return counts.int === n && counts.ext === n && counts.tracks === n && counts.screens === n;
}

/** $180 when this package is selected and the scope still matches. Otherwise null — use the price list. */
export function clearViewQuoteTotal(state: {
  offerId?: string | null;
  context?: string | null;
  service?: string | null;
  winRows?: WindowRow[] | null;
}): number | null {
  if (state.offerId !== CLEAR_VIEW_LAUNCH.id) return null;
  if (state.service !== 'windows') return null;
  if (state.context !== 'home') return null;
  if (!isClearViewScope(state.winRows)) return null;
  return CLEAR_VIEW_LAUNCH.price;
}

export function clearViewWizardPatch() {
  return {
    offerId: CLEAR_VIEW_LAUNCH.id,
    quarterlyPlan: false as boolean,
    context: 'home' as const,
    service: 'windows' as const,
    scope: 'windows_full' as const,
    step: 2 as const,
    winStoreys: 1,
    winRows: CLEAR_VIEW_ROWS.map((row) => ({ ...row })),
  };
}
