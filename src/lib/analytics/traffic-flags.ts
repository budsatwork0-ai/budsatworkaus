// Server-side traffic classification for analytics reports. Nothing here
// deletes data: it labels traffic so reports can exclude bots and overseas
// visits.

// Legacy pattern used by /api/track before the bot-filter flag existed.
export const LEGACY_BOT_RE =
  /bot|crawler|spider|googlebot|bingbot|slurp|duckduckbot|facebookexternalhit|LinkedInBot|Twitterbot|Slackbot|WhatsApp|Discordbot|Applebot|AhrefsBot|SemrushBot|MJ12bot|DotBot/i;

// Named crawlers and link-preview fetchers, checked in order.
const NAMED_BOTS: Array<[name: string, re: RegExp]> = [
  ['meta_link_preview', /facebookexternalhit|facebookcatalog/i],
  ['meta_crawler', /Facebot|meta-externalagent|meta-externalfetcher/i],
  ['google', /Googlebot|AdsBot-Google|Google-InspectionTool|Mediapartners-Google|Storebot-Google/i],
  ['bing', /bingbot|BingPreview|msnbot/i],
  ['apple', /Applebot/i],
  ['linkedin', /LinkedInBot/i],
  ['twitter', /Twitterbot/i],
  ['slack', /Slackbot|Slack-ImgProxy/i],
  ['whatsapp', /WhatsApp/i],
  ['discord', /Discordbot/i],
  ['telegram', /TelegramBot/i],
  ['seo_tool', /AhrefsBot|SemrushBot|MJ12bot|DotBot|PetalBot|YandexBot|Baiduspider|DuckDuckBot|Slurp/i],
  ['headless', /HeadlessChrome|PhantomJS|Puppeteer|Playwright|Lighthouse/i],
  ['http_client', /curl\/|Wget\/|python-requests|axios\/|node-fetch|Go-http-client|okhttp/i],
  ['generic', /bot\b|bot\/|crawler|spider|scraper/i],
];

export type UserAgentClass = {
  isBot: boolean;
  botName: string | null;
  /** In-app browser hosting the visit (real people, not bots). */
  inAppBrowser: 'instagram' | 'facebook' | null;
};

export function classifyUserAgent(ua: string | null | undefined): UserAgentClass {
  const value = (ua ?? '').trim();
  const inAppBrowser = /Instagram/i.test(value)
    ? 'instagram'
    : /FBAN|FBAV|FB_IAB|FBIOS/i.test(value)
      ? 'facebook'
      : null;

  if (!value) return { isBot: true, botName: 'empty_user_agent', inAppBrowser: null };

  for (const [name, re] of NAMED_BOTS) {
    if (re.test(value)) return { isBot: true, botName: name, inAppBrowser };
  }
  return { isBot: false, botName: null, inAppBrowser };
}

export const HOME_COUNTRY = 'AU';

export type CountryClass = {
  country: string | null;
  /** null when the country is unknown (e.g. local dev without geo headers). */
  isOverseas: boolean | null;
};

export function classifyCountry(rawCountry: string | null | undefined): CountryClass {
  const country = rawCountry ? rawCountry.trim().toUpperCase().slice(0, 2) : '';
  if (!country) return { country: null, isOverseas: null };
  return { country, isOverseas: country !== HOME_COUNTRY };
}
