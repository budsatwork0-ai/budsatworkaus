/**
 * Homepage wording for the current live service lineup.
 *
 * Callers render these strings only when NEXT_PUBLIC_SERVICES_REFRESH=1.
 * The previous copy stays in the false branch of each caller.
 * Nothing here removes a service, route, component, or image.
 */

export const SERVICES_REFRESH = process.env.NEXT_PUBLIC_SERVICES_REFRESH === '1';

/** Hero rotator. Retired words (laundry, bins, delivery, shoes) stay in the legacy array. */
export const REFRESH_ROTATING_WORDS = ['home', 'windows', 'yard', 'car', 'office', 'garden'] as const;

export const REFRESH_HERO_SUB =
  'Window cleaning, house cleaning, yard care and car detailing for homes and businesses across Logan & South Brisbane.';

export const REFRESH_HERO_SUB_WITH_PROMISE =
  'Window cleaning, house cleaning, yard care and car detailing. Get a real price in minutes — not a callback next week.';

export const REFRESH_SERVICES_INTRO =
  'Home, business and NDIS-ready services across Logan & South Brisbane.';

export const REFRESH_STEP_PICK =
  'Choose a home, business or NDIS-ready service. Your price builds as you go — no hidden multipliers, no callbacks.';

/** Shared meta / JSON-LD description for the homepage document. */
export const REFRESH_META_DESCRIPTION =
  'Quote-first local services in Logan & South Brisbane: window cleaning, house cleaning, yard care, car detailing, commercial cleaning and grounds, and NDIS-ready home and yard support.';

export const REFRESH_HOME_OG =
  'Window cleaning, house cleaning, yard care, car detailing, commercial cleaning and NDIS-ready support. Logan & South Brisbane.';

export const REFRESH_ROOT_OG =
  'Quote-first local services: window cleaning, house cleaning, yard care, car detailing, commercial cleaning. NDIS-ready. Logan & South Brisbane.';

export const REFRESH_ROOT_TWITTER =
  'Quote-first local services: window cleaning, house cleaning, yard care, car detailing, commercial cleaning. Logan & South Brisbane.';

export const REFRESH_VIDEO_DESCRIPTION =
  'Buds At Work is a local crew in Logan & South Brisbane handling window cleaning, house cleaning, yard care, car detailing, commercial cleaning and grounds, and NDIS-ready home and yard support.';

export const REFRESH_HOME_KEYWORDS = [
  'window cleaning',
  'house cleaning',
  'yard care',
  'car detailing',
  'commercial cleaning',
  'Logan',
  'South Brisbane',
  'NDIS-ready services',
  'local services',
] as const;

export type RefreshOffer = { name: string; description: string };

export const REFRESH_OFFERS: RefreshOffer[] = [
  { name: 'Window Cleaning', description: 'Interior and exterior window cleaning for homes.' },
  { name: 'House Cleaning', description: 'Regular, deep and move-in house cleaning.' },
  { name: 'Yard Care', description: 'Mowing, garden tidy-ups and optional wheelie bin cleans.' },
  { name: 'Car Detailing', description: 'Mobile car detailing at your home or workplace.' },
  { name: 'Commercial Window Cleaning', description: 'Window cleaning for offices, shopfronts and commercial sites.' },
  { name: 'Office & Commercial Cleaning', description: 'Office and commercial cleaning for local businesses.' },
  { name: 'Commercial Yard & Grounds', description: 'Yard and grounds care for commercial properties.' },
  { name: 'NDIS-ready Home & Yard Support', description: 'NDIS-ready home and yard support.' },
  { name: 'NDIS-ready Community & Life Skills', description: 'NDIS-ready community and life skills support.' },
];

export type RefreshPriceKey = 'windows' | 'cleaning' | 'yard' | 'auto';

export type RefreshHomeCard = {
  key: string;
  label: string;
  line: string;
  img: string;
  href: string;
  /** Existing marketing from-price. Null cards show priceLine and do not invent a number. */
  priceKey: RefreshPriceKey | null;
  priceLine?: string;
};

export const REFRESH_HOME_CARDS: RefreshHomeCard[] = [
  {
    key: 'windows',
    label: 'Window cleaning',
    line: 'Clear View package: 12 windows, inside and out, for $180.',
    img: '/images/window-clean-after-hd.webp',
    href: '/services?service=windows&offer=clear-view',
    priceKey: 'windows',
  },
  {
    key: 'cleaning',
    label: 'House cleaning',
    line: 'Regular, deep and move-in cleans.',
    img: '/images/services/home-cleaning.webp',
    href: '/services?service=cleaning',
    priceKey: 'cleaning',
  },
  {
    key: 'yard',
    label: 'Yard care',
    line: 'Mowing and tidy-ups, with an optional wheelie bin clean.',
    img: '/images/services/yard-garden.webp',
    href: '/services?service=yard',
    priceKey: 'yard',
  },
  {
    key: 'auto',
    label: 'Car detailing',
    line: 'Express, interior or a full detail at your place.',
    img: '/images/services/car-detailing.webp',
    href: '/services?service=auto',
    priceKey: 'auto',
  },
  {
    key: 'commercial',
    label: 'Commercial cleaning',
    line: 'Windows, offices and grounds.',
    img: '/images/services/commercial-cleaning.webp',
    href: '/services?context=commercial',
    priceKey: null,
    priceLine: 'Free quote',
  },
  {
    key: 'ndis',
    label: 'NDIS-ready support',
    line: 'Home and yard support, plus community and life skills.',
    img: '/images/services/home-cleaning.webp',
    href: '/services?context=ndis',
    priceKey: null,
    priceLine: 'Free quote',
  },
];

export function refreshCardCopy(key: string): { img: string; line: string } | null {
  const card = REFRESH_HOME_CARDS.find((c) => c.key === key);
  return card ? { img: card.img, line: card.line } : null;
}

/** Every public refresh string, so tests can scan the lineup in one place. */
export function refreshPublicCopy(): string[] {
  return [
    ...REFRESH_ROTATING_WORDS,
    REFRESH_HERO_SUB,
    REFRESH_HERO_SUB_WITH_PROMISE,
    REFRESH_SERVICES_INTRO,
    REFRESH_STEP_PICK,
    REFRESH_META_DESCRIPTION,
    REFRESH_HOME_OG,
    REFRESH_ROOT_OG,
    REFRESH_ROOT_TWITTER,
    REFRESH_VIDEO_DESCRIPTION,
    ...REFRESH_HOME_KEYWORDS,
    ...REFRESH_OFFERS.flatMap((offer) => [offer.name, offer.description]),
    ...REFRESH_HOME_CARDS.flatMap((card) => [card.label, card.line, card.priceLine ?? '']),
  ];
}
