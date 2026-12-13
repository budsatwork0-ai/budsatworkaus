import { describe, expect, it } from 'vitest';
import { hasAnalyticsConsent } from '@/lib/analytics/consent';
import {
  externalReferrer,
  normaliseLandingPath,
  parseCampaignParams,
} from '@/lib/analytics/attribution';
import { classifyCountry, classifyUserAgent } from '@/lib/analytics/traffic-flags';
import {
  buildEngagementPayload,
  clampScrollDepth,
  takeEngagementSnapshot,
} from '@/lib/analytics/engagement';
import { isAnalyticsFlagOn } from '@/lib/analytics/flags';

describe('isAnalyticsFlagOn', () => {
  it('is only on for the exact string "true"', () => {
    expect(isAnalyticsFlagOn('true')).toBe(true);
    for (const v of [undefined, null, '', 'false', '1', 'TRUE', ' true']) {
      expect(isAnalyticsFlagOn(v as string | undefined)).toBe(false);
    }
  });
});

describe('hasAnalyticsConsent', () => {
  it('treats "accepted" as consent in both modes', () => {
    expect(hasAnalyticsConsent('accepted', { acceptPreferences: false })).toBe(true);
    expect(hasAnalyticsConsent('accepted', { acceptPreferences: true })).toBe(true);
  });

  it('keeps legacy behaviour (preferences ignored) when the fix is off', () => {
    expect(hasAnalyticsConsent('{"analytics":true}', { acceptPreferences: false })).toBe(false);
  });

  it('treats {"analytics":true} from Manage preferences as consent when the fix is on', () => {
    expect(hasAnalyticsConsent('{"analytics":true}', { acceptPreferences: true })).toBe(true);
  });

  it('rejects opt-outs, junk and empty values', () => {
    const opts = { acceptPreferences: true };
    expect(hasAnalyticsConsent('{"analytics":false}', opts)).toBe(false);
    expect(hasAnalyticsConsent('{"analytics":"true"}', opts)).toBe(false);
    expect(hasAnalyticsConsent('[true]', opts)).toBe(false);
    expect(hasAnalyticsConsent('null', opts)).toBe(false);
    expect(hasAnalyticsConsent('not json', opts)).toBe(false);
    expect(hasAnalyticsConsent('', opts)).toBe(false);
    expect(hasAnalyticsConsent(null, opts)).toBe(false);
  });
});

describe('parseCampaignParams', () => {
  it('reads all utm_* params and fbclid, trimmed', () => {
    expect(
      parseCampaignParams(
        '?utm_source=facebook&utm_medium=paid_social&utm_campaign=%20windows%20&utm_term=t&utm_content=ad_b&fbclid=IwAR123&name=Jo',
      ),
    ).toEqual({
      utm_source: 'facebook',
      utm_medium: 'paid_social',
      utm_campaign: 'windows',
      utm_term: 't',
      utm_content: 'ad_b',
      fbclid: 'IwAR123',
    });
  });

  it('ignores blanks and unrelated params, and works without "?"', () => {
    expect(parseCampaignParams('utm_source=&email=a@b.com&fbclid=%20')).toEqual({});
    expect(parseCampaignParams('')).toEqual({});
  });

  it('caps lengths', () => {
    const out = parseCampaignParams('?utm_source=' + 'a'.repeat(500) + '&fbclid=' + 'b'.repeat(500));
    expect(out.utm_source).toHaveLength(120);
    expect(out.fbclid).toHaveLength(255);
  });
});

describe('landing path + referrer helpers', () => {
  it('normalises the landing path', () => {
    expect(normaliseLandingPath('/services')).toBe('/services');
    expect(normaliseLandingPath('')).toBe('/');
    expect(normaliseLandingPath('https://evil')).toBe('/');
  });

  it('drops same-site and invalid referrers', () => {
    expect(externalReferrer('https://budsatwork.com/about', 'budsatwork.com')).toBeNull();
    expect(externalReferrer('https://l.instagram.com/', 'budsatwork.com')).toBe('https://l.instagram.com/');
    expect(externalReferrer('', 'budsatwork.com')).toBeNull();
    expect(externalReferrer('nope', 'budsatwork.com')).toBeNull();
  });
});

describe('classifyUserAgent', () => {
  it('flags Meta link-preview crawlers and agents', () => {
    expect(classifyUserAgent('facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)')).toMatchObject({
      isBot: true,
      botName: 'meta_link_preview',
    });
    expect(classifyUserAgent('Facebot')).toMatchObject({ isBot: true, botName: 'meta_crawler' });
    expect(classifyUserAgent('meta-externalagent/1.1')).toMatchObject({ isBot: true, botName: 'meta_crawler' });
  });

  it('flags common crawlers, headless browsers and empty agents', () => {
    expect(classifyUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1)').botName).toBe('google');
    expect(classifyUserAgent('Mozilla/5.0 HeadlessChrome/120.0').botName).toBe('headless');
    expect(classifyUserAgent('curl/8.0').botName).toBe('http_client');
    expect(classifyUserAgent('').isBot).toBe(true);
  });

  it('treats Instagram and Facebook in-app browsers as real people', () => {
    const ig = classifyUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0',
    );
    expect(ig).toEqual({ isBot: false, botName: null, inAppBrowser: 'instagram' });
    const fb = classifyUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/480.0]',
    );
    expect(fb).toEqual({ isBot: false, botName: null, inAppBrowser: 'facebook' });
  });

  it('does not flag a normal Safari visit', () => {
    expect(
      classifyUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'),
    ).toEqual({ isBot: false, botName: null, inAppBrowser: null });
  });
});

describe('classifyCountry', () => {
  it('labels AU as home and everything else as overseas', () => {
    expect(classifyCountry('AU')).toEqual({ country: 'AU', isOverseas: false });
    expect(classifyCountry('au')).toEqual({ country: 'AU', isOverseas: false });
    expect(classifyCountry('US')).toEqual({ country: 'US', isOverseas: true });
  });

  it('leaves unknown countries unlabelled', () => {
    expect(classifyCountry(null)).toEqual({ country: null, isOverseas: null });
    expect(classifyCountry('')).toEqual({ country: null, isOverseas: null });
  });
});

describe('engagement helpers', () => {
  it('never double-counts seconds across repeated flushes', () => {
    const clock = { enteredAt: 0, reportedSeconds: 0 };
    expect(takeEngagementSnapshot(clock, 30_400)).toEqual({ elapsedSeconds: 30, deltaSeconds: 30 });
    expect(takeEngagementSnapshot(clock, 30_900)).toEqual({ elapsedSeconds: 30, deltaSeconds: 0 });
    expect(takeEngagementSnapshot(clock, 45_000)).toEqual({ elapsedSeconds: 45, deltaSeconds: 15 });
  });

  it('keeps short visits instead of dropping them', () => {
    const clock = { enteredAt: 1_000, reportedSeconds: 0 };
    const snapshot = takeEngagementSnapshot(clock, 1_800);
    expect(snapshot).toEqual({ elapsedSeconds: 0, deltaSeconds: 0 });
    const payload = buildEngagementPayload({
      sessionId: 's1',
      page: '/services',
      pageTitle: 'Services',
      eventType: 'engagement',
      snapshot,
      scrollDepth: 37.6,
    });
    expect(payload).toEqual({
      session_id: 's1',
      page: '/services',
      page_title: 'Services',
      event_type: 'engagement',
      time_on_page: 0,
      scroll_depth: 38,
      session_seconds_delta: 0,
      short_visit: true,
    });
  });

  it('caps elapsed time and clamps scroll depth', () => {
    const clock = { enteredAt: 0, reportedSeconds: 0 };
    expect(takeEngagementSnapshot(clock, 10_000_000).elapsedSeconds).toBe(3600);
    expect(takeEngagementSnapshot({ enteredAt: 5_000, reportedSeconds: 0 }, 0).elapsedSeconds).toBe(0);
    expect(clampScrollDepth(140)).toBe(100);
    expect(clampScrollDepth(-3)).toBe(0);
    expect(clampScrollDepth(Number.NaN)).toBe(0);
  });

  it('builds heartbeat payloads with elapsed time and scroll depth', () => {
    const payload = buildEngagementPayload({
      sessionId: 's2',
      page: '/',
      pageTitle: 'Home',
      eventType: 'heartbeat',
      snapshot: { elapsedSeconds: 30, deltaSeconds: 30 },
      scrollDepth: 62,
    });
    expect(payload).toMatchObject({ event_type: 'heartbeat', time_on_page: 30, scroll_depth: 62, session_seconds_delta: 30, short_visit: false });
  });
});
