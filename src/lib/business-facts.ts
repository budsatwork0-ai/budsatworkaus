import { PRICING_DEC_2026, AUTO_PRICE_TABLE_DEC_2026, AUTO_MONTHLY_DESCRIPTION, AUTO_HEAVY_SOILING_NOTE } from '@/lib/services-core/constants';

/**
 * Verified public business facts for Buds At Work.
 * Keep schema, llms.txt, contact details, and the HTML sitemap aligned here.
 */

export const BUSINESS_NAME = 'Buds At Work';
export const BUSINESS_TAGLINE = 'Good work. Genuine opportunity.';
export const BUSINESS_ABN = '56 890 024 059';
export const BUSINESS_URL = 'https://budsatwork.com';
export const BUSINESS_EMAIL = 'admin@budsatwork.com';
export const BUSINESS_PHONE_DISPLAY = '0474 766 703';
export const BUSINESS_PHONE_E164 = '+61474766703';
export const BUSINESS_PHONE_TEL = `tel:${BUSINESS_PHONE_E164}`;
export const BUSINESS_SERVICE_AREA = 'Logan & South Brisbane, Queensland, Australia';
export const BUSINESS_FOUNDER = 'Jackson';

export const BUSINESS_HOURS_SUMMARY =
  'Monday–Friday 7:00 AM–5:00 PM, Saturday 7:00 AM–3:00 PM, Sunday closed';

export const BUSINESS_SAME_AS = [
  'https://www.facebook.com/people/Buds-At-Work/61579013228527/',
  'https://www.instagram.com/budsatwork_aus',
  'https://www.tiktok.com/@buds.at.work',
] as const;

export const BUSINESS_OPENING_HOURS = [
  {
    '@type': 'OpeningHoursSpecification' as const,
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '07:00',
    closes: '17:00',
  },
  {
    '@type': 'OpeningHoursSpecification' as const,
    dayOfWeek: 'Saturday',
    opens: '07:00',
    closes: '15:00',
  },
];

export const PUBLIC_SITEMAP_SECTIONS = [
  {
    title: 'Services',
    pages: [
      { href: '/services', label: 'Book a service', description: 'Quote builder for home, business, and NDIS-ready work.' },
      { href: '/services/windows', label: 'Window cleaning', description: 'Interior and exterior window cleaning in Logan and South Brisbane.' },
      { href: '/services/cleaning', label: 'House cleaning', description: 'Regular, deep, and move-in house cleaning.' },
      { href: '/services/yard', label: 'Yard care', description: 'Mowing, tidy-ups, and optional wheelie bin cleans.' },
      { href: '/services/auto', label: 'Car detailing', description: 'Mobile car detailing at your home or workplace.' },
      { href: '/services/dump', label: 'Dump runs', description: 'Rubbish removal and dump runs quoted before booking.' },
      { href: '/services/laundry_sneakers', label: 'Laundry and sneaker care', description: 'Wash, fold, and sneaker cleaning.' },
      { href: '/services/dump-runs-logan', label: 'Dump runs Logan', description: 'Local dump run quoting for Logan.' },
      { href: '/services/ndis-cleaning-logan', label: 'NDIS-ready cleaning Logan', description: 'NDIS-ready cleaning support with clearer quoting.' },
      { href: '/pricing', label: 'Pricing', description: 'Indicative starting prices. Final price confirmed before work begins.' },
    ],
  },
  {
    title: 'Company',
    pages: [
      { href: '/', label: 'Home', description: 'Buds At Work — local home and property services.' },
      { href: '/about', label: 'About', description: 'Who we are and how we work.' },
      { href: '/get-involved', label: 'Get involved', description: 'Crew, support, and partner pathways.' },
      { href: '/faq', label: 'FAQ', description: 'Answers about bookings, pricing, and services.' },
      { href: '/contact', label: 'Contact', description: 'Phone, email, hours, and the enquiry form.' },
    ],
  },
  {
    title: 'Legal',
    pages: [
      { href: '/privacy', label: 'Privacy policy', description: 'How we collect, use, and protect personal information.' },
      { href: '/terms', label: 'Terms of service', description: 'Terms for using Buds At Work services.' },
      { href: '/site-map', label: 'Site map', description: 'This page: every public page in one list.' },
    ],
  },
] as const;

export const RELATED_CORE_SERVICES = [
  { href: '/services/windows', label: 'Window cleaning' },
  { href: '/services/cleaning', label: 'House cleaning' },
  { href: '/services/yard', label: 'Yard care' },
  { href: '/services/auto', label: 'Car detailing' },
] as const;

export function buildLlmsTxt(): string {
  const llmsCarDetails =
    ' Express Detail from $' + AUTO_PRICE_TABLE_DEC_2026.hatch['auto.wash'] +
    ', Interior Reset Detail from $' + AUTO_PRICE_TABLE_DEC_2026.hatch['auto.interior'] +
    ', and Signature Full Detail from $' + AUTO_PRICE_TABLE_DEC_2026.hatch['auto.full'] +
    '. Monthly Maintenance from $' + AUTO_PRICE_TABLE_DEC_2026.hatch['auto.monthly'] +
    ' per visit: exterior hand wash, wheels and tyres, vacuum, interior wipe-down, and windows inside and out. ' +
    AUTO_MONTHLY_DESCRIPTION + ' ' + AUTO_HEAVY_SOILING_NOTE;
  return `# ${BUSINESS_NAME}

> ${BUSINESS_TAGLINE} Quote-first local home and property services in Logan and South Brisbane, Queensland, Australia.

${BUSINESS_NAME} is a local services business founded by ${BUSINESS_FOUNDER}. We quote work before it starts, confirm the scope, and serve homes and businesses across Logan and South Brisbane.

## Business facts

- Name: ${BUSINESS_NAME}
- ABN: ${BUSINESS_ABN}
- Website: ${BUSINESS_URL}
- Phone: ${BUSINESS_PHONE_DISPLAY} (${BUSINESS_PHONE_E164})
- Email: ${BUSINESS_EMAIL}
- Service area: ${BUSINESS_SERVICE_AREA}
- Opening hours: ${BUSINESS_HOURS_SUMMARY}
- Positioning: NDIS-ready home, yard, and community support is available. NDIS-ready describes the services.

## Services

- [Window cleaning](${BUSINESS_URL}/services/windows): Interior and exterior window cleaning for homes and small shopfronts.
- [House cleaning](${BUSINESS_URL}/services/cleaning): Regular, deep, and move-in house cleaning.
- [Yard care](${BUSINESS_URL}/services/yard): Mowing, garden tidy-ups, and optional wheelie bin cleans.
- [Car detailing](${BUSINESS_URL}/services/auto): Mobile car detailing at home or work.${PRICING_DEC_2026 ? llmsCarDetails : ''}
- [Dump runs](${BUSINESS_URL}/services/dump): Rubbish removal and dump runs.
- [Laundry and sneaker care](${BUSINESS_URL}/services/laundry_sneakers): Wash, fold, and sneaker cleaning.
- [Book a service](${BUSINESS_URL}/services): Instant quote builder.
- [Pricing](${BUSINESS_URL}/pricing): Indicative starting prices.

## Key pages

- [Home](${BUSINESS_URL}/)
- [About](${BUSINESS_URL}/about)
- [Contact](${BUSINESS_URL}/contact)
- [FAQ](${BUSINESS_URL}/faq)
- [Get involved](${BUSINESS_URL}/get-involved)
- [Site map](${BUSINESS_URL}/site-map)
- [XML sitemap](${BUSINESS_URL}/sitemap.xml)

## Contact

Call ${BUSINESS_PHONE_DISPLAY} or email ${BUSINESS_EMAIL}. ${BUSINESS_HOURS_SUMMARY}.
`;
}
