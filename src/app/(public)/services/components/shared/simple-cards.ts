import { autoFromPrice, PRICING_DEC_2026 } from '@/lib/services-core/constants';

/** Simple step 2 service cards (approved 31 Oct 2026). Set false to restore the old detailed cards. */
export const SIMPLE_SERVICE_CARDS = true;

/**
 * Menu-style cards (31 Oct 2026): photo on top, bold name, one-line
 * description, "From $X · ~time", small + in the corner.
 * Set false to go back to the plain simple cards from PR #267.
 */
export const MENU_SERVICE_CARDS = true;

/** Real photos in /public for each card. Cards without one get a soft green tile with an icon. */
export const CARD_PHOTOS: Record<string, string> = {
  windows_full: '/images/window-clean-after.webp',
  windows_interior: '/images/window-clean-after.webp',
  windows_exterior: '/images/window-clean-after.webp',
  windows_tracks: '/images/window-clean-before.webp',
};

/** One short line per card. Falls back to the card's own description. */
export const CARD_LINES: Record<string, string> = {
  windows_full: 'Inside and out, tracks and screens',
  windows_interior: 'Inside panes, frames and sills',
  windows_exterior: 'Outside panes and screens',
  windows_tracks: 'Tracks vacuumed and wiped',
  clean_std: 'Kitchen, bathrooms, floors and dusting',
  clean_deep: 'Top-to-bottom clean, inside the details',
  clean_move: 'Move in or move out, bond-ready',
  yard_mow: 'Mow, edge and tidy',
  yard_hedge: 'Hedges shaped and cleaned up',
  yard_leaves: 'Weeding, leaves and garden tidy',
  blast_and_shine: 'Driveways, paths and patios',
  gutter_clean: 'Gutters cleared and checked',
  dump_runs: 'We load it and take it to the tip',
  bin_cleans: 'Bins washed and deodorised',
  dump_delivery: 'Pick up and drop off',
  dump_transport: 'Move items between places',
  auto_express: 'Wash, vacuum and windows',
  auto_interior: 'Deep interior clean and deodorise',
  auto_full: 'Inside and out, clay bar and polish',
  auto_monthly: 'Regular clean for cars in good condition',
  laundry: 'Washed, dried and folded',
  sneaker_care: 'Sneakers cleaned like new',
};

/**
 * One card per service (1 Nov 2026). Variant cards are folded into a single
 * card with a toggle inside it. Set false to show every variant as its own card.
 */
export const ONE_CARD_PER_SERVICE = true;

export type CardGroup = {
  label: string;
  line: string;
  /** Fixed starting price from existing code (not computed). */
  from: number;
  photo?: string;
  /** Variant scope keys, first is the default. */
  variants: { key: string; label: string }[];
  /** Hide the toggle when the card's own panel already has one (windows calculator). */
  hideToggle?: boolean;
};

/** Keyed by service; cleaning applies to non-commercial only. */
export const CARD_GROUPS: Record<string, CardGroup> = {
  windows: {
    label: 'Window Cleaning',
    line: 'Inside, outside, tracks and screens',
    from: 150, // job minimum from the window price list
    photo: '/images/window-clean-after.webp',
    variants: [
      { key: 'windows_full', label: 'Both sides' },
      { key: 'windows_interior', label: 'Inside only' },
      { key: 'windows_exterior', label: 'Outside only' },
      { key: 'windows_tracks', label: 'Tracks only' },
    ],
    hideToggle: true,
  },
  cleaning: {
    label: 'House Cleaning',
    line: 'Regular, deep or move in / out',
    from: 110, // starting price on the Cleaning service tile (lowest engine price)
    variants: [
      { key: 'general', label: 'Standard' },
      { key: 'weekly', label: 'Weekly' },
      { key: 'deep', label: 'Deep' },
      { key: 'endoflease', label: 'Move in / out' },
    ],
  },
  auto: {
    label: 'Car Detailing',
    line: 'Express, interior or full detail',
    from: autoFromPrice(99), // starting price on the Car Detailing service tile ($165 when NEXT_PUBLIC_PRICING_DEC_2026=1)
    variants: [
      { key: 'auto_express', label: 'Express' },
      { key: 'auto_interior', label: 'Interior' },
      { key: 'auto_full', label: 'Full' },
      ...(PRICING_DEC_2026 ? [{ key: 'auto_monthly', label: 'Monthly' }] : []),
    ],
  },
};

/** Premium look for step 2 (1 Nov 2026): white cards, hairlines, soft shadows, pill buttons. Set false for the previous look. */
export const PREMIUM_UI = true;
export const PREMIUM_FONT = 'var(--font-inter), -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", Inter, system-ui, sans-serif';

/** Simple yard step (1 Nov 2026): one card, job chips, size chips first, map optional. Set false for the old map-first yard step. */
export const SIMPLE_YARD = true;

/** Mobile yard map opens as a full-screen drawing sheet (1 Nov 2026). Set false for the small inline map. */
export const YARD_FULLSCREEN_DRAW = true;

/**
 * House Cleaning card shell for every service on every tab (1 Nov 2026):
 * icon on a soft tint where there's no photo, commercial cleaning as one card
 * with wrapping chips, NDIS cards in the same shell. Set false to go back.
 */
export const ALL_CARDS_SHELL = true;

/** Commercial cleaning folded into one card. Price still comes from the pricing code per type. */
export const COMMERCIAL_GROUP = {
  label: 'Commercial Cleaning',
  line: 'Offices, clinics, gyms, venues and more',
  variants: [
    { key: 'office', label: 'Office' },
    { key: 'medical', label: 'Medical' },
    { key: 'fitness', label: 'Fitness' },
    { key: 'hospitality', label: 'Hospitality' },
    { key: 'education', label: 'Education' },
    { key: 'event', label: 'Events' },
    { key: 'accommodation', label: 'Accommodation' },
  ],
};

/** Icon per card key (or service) for cards without a photo. */
export const CARD_ICONS: Record<string, string> = {
  clean_std: 'home', clean_deep: 'home', clean_move: 'box', general: 'home', weekly: 'home', deep: 'home', endoflease: 'box',
  office: 'building', medical: 'building', fitness: 'building', hospitality: 'building', education: 'building', event: 'building', accommodation: 'building',
  yard_mow: 'leaf', yard_hedge: 'leaf', yard_leaves: 'leaf', blast_and_shine: 'drop', gutter_clean: 'home',
  dump_runs: 'truck', dump_delivery: 'truck', dump_transport: 'truck', bin_cleans: 'bin',
  auto_express: 'car', auto_interior: 'car', auto_full: 'car', auto_monthly: 'car',
  laundry: 'shirt', sneaker_care: 'shoe',
};
