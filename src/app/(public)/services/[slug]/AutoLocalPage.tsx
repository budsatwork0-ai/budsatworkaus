import type { MarketingService } from '@/lib/marketing-services';
import { CarDetailingPrices } from '@/components/CarDetailingPrices';
import {
  PRICING_DEC_2026,
  AUTO_PRICE_TABLE_DEC_2026,
  AUTO_MONTHLY_DESCRIPTION,
  AUTO_MONTHLY_INCLUSIONS,
  AUTO_HEAVY_SOILING_NOTE,
} from '@/lib/services-core/constants';
import {
  LOCAL_SERVICE_SUBURBS,
  ServiceLocalPage,
  type LocalFaq,
} from './ServiceLocalPage';

export const CAR_DETAILING_TITLE = 'Car Detailing in Logan & South Brisbane';

const HATCH = AUTO_PRICE_TABLE_DEC_2026.hatch;
const MONTHLY_DETAILS = AUTO_MONTHLY_INCLUSIONS.join(', ') + '. ' + AUTO_MONTHLY_DESCRIPTION;

export function carDetailingDescription(fromPrice: number) {
  return `Mobile car detailing in Logan and South Brisbane. Express, interior, and full details at your home or workplace. Starting from $${fromPrice}.`;
}

const INCLUDED = [
  {
    title: 'Express detail',
    body: 'Exterior hand wash, tyre shine, spray wax, vacuum, interior wipe, and windows inside and out.',
  },
  {
    title: 'Interior detail',
    body: PRICING_DEC_2026
      ? 'A deeper interior reset: full vacuum, plastics, dashboard, spot stain work, and deodorising. From $' + HATCH['auto.interior'] + '.'
      : 'A deeper interior reset: full vacuum, plastics, dashboard, spot stain work, and deodorising.',
  },
  {
    title: 'Full detail',
    body: 'Inside and out, including clay bar, hand polish, vacuum, interior clean, and windows.',
  },
  ...(PRICING_DEC_2026 ? [{
    title: 'Monthly Maintenance',
    body: MONTHLY_DETAILS + " From $" + HATCH['auto.monthly'] + " per visit.",
  }] : []),
  {
    title: 'Mobile at your place',
    body: 'We come to your home or workplace in Logan and South Brisbane. Choose the package and vehicle size in the quote.',
  },
  {
    title: 'Vehicle size in the quote',
    body: 'Hatch, sedan, SUV, ute, van, and 4WD are priced from the vehicle size, so the quote matches the car.',
  },
] as const;

export function carDetailingFaqs(fromPrice: number): LocalFaq[] {
  const suburbList = LOCAL_SERVICE_SUBURBS.join(', ');
  return [
    {
      question: 'Which suburbs do you detail cars in?',
      answer: 'We detail cars across Logan and South Brisbane, including ' + suburbList + '. If you are just outside that list, add your address in the quote and we will tell you if we can get there.',
    },
    {
      question: 'What does a car detail include?',
      answer:
        'Express, interior, and full detail packages. Express covers a wash, vacuum, and windows. Interior is a deeper cabin reset. Full detail covers inside and out, including clay and polish. You choose the package in the quote.' +
        (PRICING_DEC_2026 ? ' Regular customers can also choose Monthly Maintenance.' : ''),
    },
    {
      question: 'Why does car detailing start from $' + fromPrice + '?',
      answer: '$' + fromPrice + ' is the starting price for car detailing. The quote uses the package and vehicle size. A smaller express detail often stays near $' + fromPrice + '. A larger vehicle or a full detail raises the total in the quote, before you book. Nothing is charged until you confirm.',
    },
    ...(PRICING_DEC_2026 ? [
      {
        question: 'Do you offer monthly car cleaning?',
        answer: "Yes. Monthly Maintenance starts from $" + HATCH['auto.monthly'] + " per visit. " + MONTHLY_DETAILS,
      },
      {
        question: 'What if my car has heavy pet hair, mould or a spill?',
        answer: AUTO_HEAVY_SOILING_NOTE,
      },
    ] : []),
    {
      question: 'Is there an NDIS-ready option with car detailing?',
      answer:
        'NDIS-ready support is available for home and yard services. Car detailing is quoted the same way for every customer. If you also need NDIS-ready house cleaning or yard care, choose that option in the quote.',
    },
    {
      question: 'How do I book car detailing in Logan?',
      answer:
        'Open the car detailing quote, choose express, interior, or full, then add the vehicle size. Enter the address and send the quote. We review weekday quotes within 2–4 hours and confirm the price before any work starts.',
    },
  ];
}

export function AutoLocalPage({ service }: { service: MarketingService }) {
  const fromPrice = service.from;
  return (
    <ServiceLocalPage
      testId="auto-local"
      breadcrumb="Car detailing"
      eyebrow="Mobile detailing"
      title={CAR_DETAILING_TITLE}
      intro={'We detail cars at homes and workplaces across Logan and South Brisbane. Car detailing starts from $' + fromPrice + '. Choose express, interior, or a full detail, then add the vehicle size. You see the price before anyone visits.'}
      included={INCLUDED}
      fromPrice={fromPrice}
      priceNote={'That is the car detailing starting price. The quote counts the package and vehicle size. A smaller express detail often stays near $' + fromPrice + '. A larger vehicle or a full detail raises the total in the quote, before you book. Nothing is charged until you confirm.' +
        (PRICING_DEC_2026 ? ' Monthly Maintenance for regular customers starts from $' + HATCH['auto.monthly'] + ' per visit.' : '')}
      pricingDetails={PRICING_DEC_2026 ? <CarDetailingPrices /> : undefined}
      packageOffers={PRICING_DEC_2026 ? [
        { name: 'Express Detail', fromPrice: HATCH['auto.wash'], description: 'Starting price per visit.' },
        { name: 'Interior Reset Detail', fromPrice: HATCH['auto.interior'], description: 'Starting price per visit.' },
        { name: 'Signature Full Detail', fromPrice: HATCH['auto.full'], description: 'Starting price per visit.' },
        { name: 'Monthly Maintenance', fromPrice: HATCH['auto.monthly'], description: AUTO_MONTHLY_DESCRIPTION },
      ] : undefined}
      suburbLead="We detail cars in these Logan and South Brisbane suburbs."
      quoteHeading="How a car detail is quoted"
      quoteSteps={[
        PRICING_DEC_2026
          ? 'Open the car detailing quote and choose express, interior, full, or monthly maintenance.'
          : 'Open the car detailing quote and choose express, interior, or full.',
        'Add the vehicle size so the price matches the car.',
        'Enter the address. We check that the suburb is one we cover.',
        'Review the price. Nothing is charged until you confirm, and the confirmed price is locked for 7 days.',
      ]}
      faqHeading="Car detailing FAQ"
      faqs={carDetailingFaqs(fromPrice)}
      quoteHref="/services?service=auto"
      quoteLabel="Get a car detailing quote"
      quoteHint="The quote opens straight into car detailing."
      schemaDescription={service.schemaDescription}
      currentHref="/services/auto"
    />
  );
}
