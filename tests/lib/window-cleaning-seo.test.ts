import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { MARKETING_SERVICES } from '@/lib/marketing-services';
import {
  WINDOW_CLEANING_TITLE,
  WINDOW_SERVICE_SUBURBS,
  windowCleaningFaqs,
} from '@/app/(public)/services/[slug]/WindowsLocalPage';

describe('window cleaning canonical SEO', () => {
  it('lists /services/windows and omits the redirected logan duplicate', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain('https://budsatwork.com/services/windows');
    expect(urls).not.toContain('https://budsatwork.com/services/window-cleaning-logan');
    expect(urls).toContain('https://budsatwork.com/services/cleaning');
    expect(urls).not.toContain('https://budsatwork.com/services/cleaning-logan');
  });

  it('keeps the published window job minimum at $150', () => {
    expect(MARKETING_SERVICES.windows.from).toBe(150);
  });

  it('names the Logan and South Brisbane suburbs on the canonical page', () => {
    expect([...WINDOW_SERVICE_SUBURBS]).toEqual([
      'Shailer Park',
      'Springwood',
      'Browns Plains',
      'Loganholme',
      'Daisy Hill',
      'Beenleigh',
      'Tanah Merah',
      'Meadowbrook',
      'Slacks Creek',
      'Marsden',
      'Rochedale South',
      'South Brisbane',
    ]);
    expect(WINDOW_CLEANING_TITLE).toBe('Window Cleaning in Logan & South Brisbane');
  });

  it('publishes four to five FAQ answers that match the visible copy source', () => {
    const faqs = windowCleaningFaqs(MARKETING_SERVICES.windows.from);
    expect(faqs.length).toBeGreaterThanOrEqual(4);
    expect(faqs.length).toBeLessThanOrEqual(5);
    for (const item of faqs) {
      expect(item.question.length).toBeGreaterThan(10);
      expect(item.answer.length).toBeGreaterThan(40);
    }
    expect(faqs.some((item) => item.answer.includes('$150'))).toBe(true);
    expect(faqs.some((item) => item.answer.includes('Shailer Park'))).toBe(true);
  });
});
