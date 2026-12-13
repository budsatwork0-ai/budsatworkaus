// Pure helpers for first-party campaign attribution (no PII).

export const CAMPAIGN_PARAM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
] as const;

export type CampaignParamKey = (typeof CAMPAIGN_PARAM_KEYS)[number];
export type CampaignParams = Partial<Record<CampaignParamKey, string>>;

const MAX_UTM_LENGTH = 120;
// Meta click IDs are long opaque tokens; keep enough to stay unique.
const MAX_FBCLID_LENGTH = 255;

function clean(value: string | null, max: number): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

/** Read utm_* and fbclid from a query string ("?a=b" or "a=b"). */
export function parseCampaignParams(search: string): CampaignParams {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const result: CampaignParams = {};
  for (const key of CAMPAIGN_PARAM_KEYS) {
    const value = clean(params.get(key), key === 'fbclid' ? MAX_FBCLID_LENGTH : MAX_UTM_LENGTH);
    if (value) result[key] = value;
  }
  return result;
}

/**
 * Landing path without the query string, so nothing a visitor typed into a
 * URL is stored. Campaign params are captured separately.
 */
export function normaliseLandingPath(pathname: string): string {
  if (!pathname || !pathname.startsWith('/')) return '/';
  return pathname.slice(0, 250);
}

/** Drop same-site referrers so internal navigation can't mask the real source. */
export function externalReferrer(referrer: string, currentHost: string): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    if (url.host === currentHost) return null;
    return referrer.slice(0, 250);
  } catch {
    return null;
  }
}
