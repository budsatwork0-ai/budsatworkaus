import { REFRESH_META_DESCRIPTION, REFRESH_OFFERS, SERVICES_REFRESH } from '@/app/ui/home/services-refresh-copy';
import { PRICING_DEC_2026 } from '@/lib/services-core/constants';
import {
  BUSINESS_ABN,
  BUSINESS_EMAIL,
  BUSINESS_NAME,
  BUSINESS_OPENING_HOURS,
  BUSINESS_PHONE_E164,
  BUSINESS_SAME_AS,
  BUSINESS_URL,
} from '@/lib/business-facts';

const LEGACY_OFFERS = [
  {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: 'Home Cleaning',
      description: 'Professional home and end-of-lease cleaning services',
    },
  },
  {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: 'Window Cleaning',
      description: 'Single and multi-storey window cleaning',
    },
  },
  {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: 'Yard Care',
      description: 'Mowing, edging, garden care, and light maintenance',
    },
  },
  {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: 'Dump Runs',
      description: 'Rubbish removal and item disposal services',
    },
  },
  {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: 'Car Detailing',
      description: PRICING_DEC_2026 ? 'Car cleaning and detailing packages, including monthly maintenance from $135 per visit' : 'Car cleaning and detailing packages',
    },
  },
  {
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: 'Laundry & Sneaker Care',
      description: 'Wash, fold, and sneaker cleaning services',
    },
  },
];

const REFRESH_OFFER_CATALOG = REFRESH_OFFERS.map((offer) => ({
  '@type': 'Offer',
  itemOffered: {
    '@type': 'Service',
    name: offer.name,
    description: PRICING_DEC_2026 && offer.name === 'Car Detailing'
        ? 'Mobile car detailing at your home or workplace, including monthly maintenance from $135 per visit.'
        : offer.description,
  },
}));

export function LocalBusinessSchema() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': 'https://budsatwork.com/#organization',
    name: BUSINESS_NAME,
    description: SERVICES_REFRESH
      ? REFRESH_META_DESCRIPTION
      : 'Quote-first local services in Logan & South Brisbane: home cleaning, window cleaning, yard care, dump runs, car detailing, and NDIS-friendly support.',
    url: BUSINESS_URL,
    image: 'https://budsatwork.com/og-image.svg',
    email: BUSINESS_EMAIL,
    telephone: BUSINESS_PHONE_E164,
    identifier: {
      '@type': 'PropertyValue',
      name: 'ABN',
      value: BUSINESS_ABN,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: BUSINESS_PHONE_E164,
      email: BUSINESS_EMAIL,
      contactType: 'customer service',
      areaServed: 'AU',
      availableLanguage: 'English',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Logan',
      addressRegion: 'QLD',
      addressCountry: 'AU',
    },
    areaServed: [
      'Logan', 'South Brisbane', 'Springwood', 'Beenleigh', 'Browns Plains',
      'Loganholme', 'Daisy Hill', 'Slacks Creek',
    ].map((name) => ({ '@type': 'City', name, containedInPlace: { '@type': 'State', name: 'Queensland' } })),
    priceRange: '$$',
    openingHoursSpecification: BUSINESS_OPENING_HOURS,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Home & Property Services',
      itemListElement: SERVICES_REFRESH ? REFRESH_OFFER_CATALOG : LEGACY_OFFERS,
    },
    sameAs: [...BUSINESS_SAME_AS],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}

export function WebsiteSchema() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Buds At Work',
    url: 'https://budsatwork.com',
    description: 'Quote-first local services in Logan & South Brisbane',
    publisher: {
      '@id': 'https://budsatwork.com/#organization',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  );
}
