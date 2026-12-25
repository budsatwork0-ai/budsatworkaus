import type { MarketingService } from '@/lib/marketing-services';
import {
  LOCAL_SERVICE_SUBURBS,
  ServiceLocalPage,
  type LocalFaq,
} from './ServiceLocalPage';

export const YARD_CARE_TITLE = 'Yard Care in Logan & South Brisbane';

export function yardCareDescription(fromPrice: number) {
  return `Yard care for homes in Logan and South Brisbane. Mowing, hedges, garden tidy-ups, pressure washing, and gutters. Starting from $${fromPrice}.`;
}

const INCLUDED = [
  {
    title: 'Lawn mowing and edging',
    body: 'Grass mowed to an even height, edges trimmed, and hard surfaces blown clean. Clippings are collected or mulched.',
  },
  {
    title: 'Hedge trimming',
    body: 'Hedges shaped and cuttings tidied. Height and length are checked so the work stays within safe access.',
  },
  {
    title: 'Garden tidy-ups',
    body: 'Weeding, light pruning, leaves, and green waste from the garden beds, with paths blown clean.',
  },
  {
    title: 'Pressure washing',
    body: 'Driveways, paths, and patios washed where the surface suits it. Setup and rinse-down are part of the job.',
  },
  {
    title: 'Gutter cleaning',
    body: 'Gutters cleared of leaves and debris, with downpipes checked. Roof size and access are confirmed in the quote.',
  },
  {
    title: 'NDIS-ready yard care',
    body: 'The same yard care scopes can be booked as NDIS-ready support. Choose that option in the quote if you need it.',
  },
] as const;

export function yardCareFaqs(fromPrice: number): LocalFaq[] {
  const suburbList = LOCAL_SERVICE_SUBURBS.join(', ');
  return [
    {
      question: 'Which suburbs do you do yard care in?',
      answer: `We look after yards across Logan and South Brisbane, including ${suburbList}. If you are just outside that list, add your address in the quote and we will tell you if we can get there.`,
    },
    {
      question: 'What does yard care include?',
      answer:
        'Lawn mowing and edging, hedge trimming, garden tidy-ups, pressure washing, and gutter cleaning. You choose the jobs in the quote so the scope is clear before we arrive.',
    },
    {
      question: `Why does yard care start from $${fromPrice}?`,
      answer: `$${fromPrice} is the starting price for yard care. The quote uses the jobs, yard size, and access you choose. A smaller mow often stays near $${fromPrice}. Extra hedges, garden work, washing, or gutters raise the total in the quote, before you book. Nothing is charged until you confirm.`,
    },
    {
      question: 'Is there an NDIS-ready yard care option?',
      answer:
        'Yes. Yard care can be booked as NDIS-ready support. Choose that option in the quote, add the jobs the yard needs, and we review the scope before any work starts.',
    },
    {
      question: 'How do I book yard care in Logan?',
      answer:
        'Open the yard care quote, choose mowing, hedges, garden tidy-ups, pressure washing, or gutters, then add the size. Enter the address and send the quote. We review weekday quotes within 2–4 hours and confirm the price before any work starts.',
    },
  ];
}

export function YardLocalPage({ service }: { service: MarketingService }) {
  const fromPrice = service.from;
  return (
    <ServiceLocalPage
      testId="yard-local"
      breadcrumb="Yard care"
      eyebrow="Yards across Logan"
      title={YARD_CARE_TITLE}
      intro={`We look after yards across Logan and South Brisbane. Yard care starts from $${fromPrice}. Choose mowing, hedges, garden tidy-ups, pressure washing, or gutters. You see the price before anyone visits.`}
      included={INCLUDED}
      fromPrice={fromPrice}
      priceNote={`That is the yard care starting price. The quote counts the jobs, yard size, and access. A smaller mow often stays near $${fromPrice}. Extra work raises the total in the quote, before you book. Nothing is charged until you confirm.`}
      suburbLead="We look after yards in these Logan and South Brisbane suburbs."
      quoteHeading="How yard care is quoted"
      quoteSteps={[
        'Open the yard care quote and choose mowing, hedges, garden tidy-ups, pressure washing, or gutters.',
        'Add the size or length so the scope matches the yard.',
        'Enter the address. We check that the suburb is one we cover.',
        'Review the price. Nothing is charged until you confirm, and the confirmed price is locked for 7 days.',
      ]}
      faqHeading="Yard care FAQ"
      faqs={yardCareFaqs(fromPrice)}
      quoteHref="/services?service=yard"
      quoteLabel="Get a yard care quote"
      quoteHint="The quote opens straight into yard care."
      schemaDescription={service.schemaDescription}
      currentHref="/services/yard"
    />
  );
}
