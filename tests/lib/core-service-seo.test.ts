import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { MARKETING_SERVICES } from '@/lib/marketing-services';
import {
  HOUSE_CLEANING_TITLE,
  houseCleaningDescription,
  houseCleaningFaqs,
} from '@/app/(public)/services/[slug]/CleaningLocalPage';
import {
  YARD_CARE_TITLE,
  yardCareDescription,
  yardCareFaqs,
} from '@/app/(public)/services/[slug]/YardLocalPage';
import {
  CAR_DETAILING_TITLE,
  carDetailingDescription,
  carDetailingFaqs,
} from '@/app/(public)/services/[slug]/AutoLocalPage';
import { LOCAL_SERVICE_SUBURBS } from '@/app/(public)/services/[slug]/ServiceLocalPage';

const REMOVED_SERVICE_WORDS = [
  'dump run',
  'dump runs',
  'laundry',
  'sneaker',
  'rubbish',
  'junk',
  'Jacko',
  'Taylor',
];

function visibleCopy(parts: string[]) {
  return parts.join('\n').toLowerCase();
}

describe('core service canonical SEO', () => {
  it('lists the canonical service URLs and omits redirected Logan duplicates', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain('https://budsatwork.com/services/cleaning');
    expect(urls).toContain('https://budsatwork.com/services/yard');
    expect(urls).toContain('https://budsatwork.com/services/auto');
    expect(urls).not.toContain('https://budsatwork.com/services/cleaning-logan');
    expect(urls).not.toContain('https://budsatwork.com/services/yard-care-logan');
    expect(urls).not.toContain('https://budsatwork.com/services/car-detailing-logan');
    expect(urls).toContain('https://budsatwork.com/services/ndis-cleaning-logan');
  });

  it('keeps the published starting prices used on the homepage cards', () => {
    expect(MARKETING_SERVICES.cleaning.from).toBe(110);
    expect(MARKETING_SERVICES.yard.from).toBe(90);
    expect(MARKETING_SERVICES.auto.from).toBeGreaterThanOrEqual(160);
  });

  it('names Logan and South Brisbane suburbs on the canonical pages', () => {
    expect([...LOCAL_SERVICE_SUBURBS]).toEqual([
      'Shailer Park',
      'Daisy Hill',
      'Springwood',
      'Tanah Merah',
      'Cornubia',
      'Loganholme',
      'Rochedale South',
      'Browns Plains',
      'Slacks Creek',
      'Marsden',
      'Meadowbrook',
      'Beenleigh',
      'Forest Lake',
      'Mount Gravatt',
      'South Brisbane',
    ]);
    expect(HOUSE_CLEANING_TITLE).toBe('House Cleaning in Logan & South Brisbane');
    expect(YARD_CARE_TITLE).toBe('Yard Care in Logan & South Brisbane');
    expect(CAR_DETAILING_TITLE).toBe('Car Detailing in Logan & South Brisbane');
  });

  it('publishes five FAQ answers for each core service', () => {
    const pages = [
      {
        faqs: houseCleaningFaqs(MARKETING_SERVICES.cleaning.from),
        from: MARKETING_SERVICES.cleaning.from,
        description: houseCleaningDescription(MARKETING_SERVICES.cleaning.from),
      },
      {
        faqs: yardCareFaqs(MARKETING_SERVICES.yard.from),
        from: MARKETING_SERVICES.yard.from,
        description: yardCareDescription(MARKETING_SERVICES.yard.from),
      },
      {
        faqs: carDetailingFaqs(MARKETING_SERVICES.auto.from),
        from: MARKETING_SERVICES.auto.from,
        description: carDetailingDescription(MARKETING_SERVICES.auto.from),
      },
    ];

    for (const page of pages) {
      const carFaqCount = process.env.NEXT_PUBLIC_PRICING_DEC_2026 === '1' ? 7 : 5;
      expect(page.faqs).toHaveLength(page.description === carDetailingDescription(MARKETING_SERVICES.auto.from) ? carFaqCount : 5);
      for (const item of page.faqs) {
        expect(item.question.length).toBeGreaterThan(10);
        expect(item.answer.length).toBeGreaterThan(40);
      }
      expect(page.faqs.some((item) => item.answer.includes(`$${page.from}`))).toBe(true);
      expect(page.faqs.some((item) => item.answer.includes('Shailer Park'))).toBe(true);
      expect(page.faqs.some((item) => /NDIS-ready/i.test(item.question + item.answer))).toBe(true);
      expect(page.description).toContain(`$${page.from}`);
      const copy = visibleCopy([
        page.description,
        ...page.faqs.flatMap((item) => [item.question, item.answer]),
      ]);
      for (const word of REMOVED_SERVICE_WORDS) {
        expect(copy).not.toContain(word.toLowerCase());
      }
    }
  });
});
