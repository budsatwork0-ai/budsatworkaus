import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import { GET as getLlmsTxt } from '@/app/llms.txt/route';
import {
  BUSINESS_HOURS_SUMMARY,
  BUSINESS_PHONE_DISPLAY,
  BUSINESS_PHONE_E164,
  buildLlmsTxt,
} from '@/lib/business-facts';
import { LocalBusinessSchema } from '@/components/StructuredData';
import { renderToStaticMarkup } from 'react-dom/server';

const BANNED = [/jacko/i, /taylor/i, /real pay/i, /ndis participant/i];

describe('SEO and AI-search readiness', () => {
  it('keeps public marketing pages crawlable and names major AI crawlers', () => {
    const doc = robots();
    const rules = Array.isArray(doc.rules) ? doc.rules : [doc.rules];
    const agents = rules.map((rule) => rule.userAgent).flat();
    expect(agents).toEqual(expect.arrayContaining([
      '*',
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'PerplexityBot',
      'Google-Extended',
    ]));
    for (const rule of rules) {
      const allow = Array.isArray(rule.allow) ? rule.allow : [rule.allow];
      expect(allow).toContain('/');
      const disallow = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];
      expect(disallow).toEqual(expect.arrayContaining(['/dashboard', '/account', '/api/']));
      expect(disallow).not.toContain('/services');
      expect(disallow).not.toContain('/contact');
    }
    expect(doc.sitemap).toBe('https://budsatwork.com/sitemap.xml');
  });

  it('lists the HTML sitemap and core public URLs', () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain('https://budsatwork.com/site-map');
    expect(urls).toContain('https://budsatwork.com/services');
    expect(urls).toContain('https://budsatwork.com/services/windows');
    expect(urls).toContain('https://budsatwork.com/services/cleaning');
    expect(urls).toContain('https://budsatwork.com/contact');
  });

  it('publishes accurate llms.txt facts without banned public wording', async () => {
    const body = buildLlmsTxt();
    expect(body).toContain('Buds At Work');
    expect(body).toContain('Jackson');
    expect(body).toContain(BUSINESS_PHONE_DISPLAY);
    expect(body).toContain(BUSINESS_PHONE_E164);
    expect(body).toContain('56 890 024 059');
    expect(body).toContain(BUSINESS_HOURS_SUMMARY);
    expect(body).toContain('NDIS-ready');
    expect(body).toContain('https://budsatwork.com/services/windows');
    expect(body).toContain('https://budsatwork.com/contact');
    for (const pattern of BANNED) {
      expect(body).not.toMatch(pattern);
    }

    const response = getLlmsTxt();
    expect(response.headers.get('Content-Type')).toContain('text/plain');
    expect(await response.text()).toBe(body);
  });

  it('puts verified phone and hours on LocalBusiness schema', () => {
    const html = renderToStaticMarkup(LocalBusinessSchema());
    expect(html).toContain(BUSINESS_PHONE_E164);
    expect(html).toContain('"opens":"07:00"');
    expect(html).toContain('"closes":"17:00"');
    expect(html).toContain('"closes":"15:00"');
    expect(html).not.toContain('"closes":"18:00"');
    expect(html).not.toContain('"opens":"08:00"');
  });
});
