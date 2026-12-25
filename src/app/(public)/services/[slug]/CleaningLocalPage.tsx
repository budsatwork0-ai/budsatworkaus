import type { MarketingService } from '@/lib/marketing-services';
import {
  LOCAL_SERVICE_SUBURBS,
  ServiceLocalPage,
  type LocalFaq,
} from './ServiceLocalPage';

export const HOUSE_CLEANING_TITLE = 'House Cleaning in Logan & South Brisbane';

export function houseCleaningDescription(fromPrice: number) {
  return `House cleaning for homes in Logan and South Brisbane. Regular, deep, and move-in cleans. Starting from $${fromPrice}.`;
}

const INCLUDED = [
  {
    title: 'Regular clean',
    body: 'Kitchens, bathrooms, bedrooms, and living areas. Dusting, vacuuming, mopping, and the surfaces you use every day.',
  },
  {
    title: 'Weekly clean',
    body: 'A regular visit on a weekly rhythm, quoted from the same house cleaning options so the scope stays clear.',
  },
  {
    title: 'Deep clean',
    body: 'A top-to-bottom reset with more detail in kitchens and bathrooms. Inside oven and fridge can be added in the quote if you want them.',
  },
  {
    title: 'Move in / out',
    body: 'A bond-ready clean for moving in or moving out, with inside appliances included. Choose this in the quote when the house needs to be ready for the next person.',
  },
  {
    title: 'NDIS-ready house cleaning',
    body: 'The same house cleaning scopes can be booked as NDIS-ready support. Choose that option in the quote if you need it.',
  },
] as const;

export function houseCleaningFaqs(fromPrice: number): LocalFaq[] {
  const suburbList = LOCAL_SERVICE_SUBURBS.join(', ');
  return [
    {
      question: 'Which suburbs do you clean houses in?',
      answer: `We clean houses across Logan and South Brisbane, including ${suburbList}. If you are just outside that list, add your address in the quote and we will tell you if we can get there.`,
    },
    {
      question: 'What does a house clean include?',
      answer:
        'Regular, weekly, deep, and move-in or move-out cleans. A regular clean covers kitchens, bathrooms, bedrooms, and living areas. You choose the clean type and rooms in the quote so the scope is clear before we arrive.',
    },
    {
      question: `Why does house cleaning start from $${fromPrice}?`,
      answer: `$${fromPrice} is the starting price for house cleaning. The quote uses the rooms, clean type, and extras you choose. A smaller weekly clean often stays near $${fromPrice}. A larger home or a deep clean raises the total in the quote, before you book. Nothing is charged until you confirm.`,
    },
    {
      question: 'Is there an NDIS-ready house cleaning option?',
      answer:
        'Yes. House cleaning can be booked as NDIS-ready support. Choose that option in the quote, add the rooms and clean type, and we review the scope before any work starts.',
    },
    {
      question: 'How do I book house cleaning in Logan?',
      answer:
        'Open the house cleaning quote, choose regular, weekly, deep, or move in / out, then add the rooms. Enter the address and send the quote. We review weekday quotes within 2–4 hours and confirm the price before any work starts.',
    },
  ];
}

export function CleaningLocalPage({ service }: { service: MarketingService }) {
  const fromPrice = service.from;
  return (
    <ServiceLocalPage
      testId="cleaning-local"
      breadcrumb="House cleaning"
      eyebrow="Homes across Logan"
      title={HOUSE_CLEANING_TITLE}
      intro={`We clean houses across Logan and South Brisbane. House cleaning starts from $${fromPrice}. Choose a regular, weekly, deep, or move-in clean, then add the rooms. You see the price before anyone visits.`}
      included={INCLUDED}
      fromPrice={fromPrice}
      priceNote={`That is the house cleaning starting price. The quote counts the rooms, clean type, and extras. A smaller weekly clean often stays near $${fromPrice}. More rooms or a deep clean raise the total in the quote, before you book. Nothing is charged until you confirm.`}
      suburbLead="We clean houses in these Logan and South Brisbane suburbs."
      quoteHeading="How a house clean is quoted"
      quoteSteps={[
        'Open the house cleaning quote and choose regular, weekly, deep, or move in / out.',
        'Add the rooms and any extras the clean needs.',
        'Enter the address. We check that the suburb is one we cover.',
        'Review the price. Nothing is charged until you confirm, and the confirmed price is locked for 7 days.',
      ]}
      faqHeading="House cleaning FAQ"
      faqs={houseCleaningFaqs(fromPrice)}
      quoteHref="/services?service=cleaning"
      quoteLabel="Get a house cleaning quote"
      quoteHint="The quote opens straight into house cleaning."
      schemaDescription={service.schemaDescription}
      currentHref="/services/cleaning"
    />
  );
}
