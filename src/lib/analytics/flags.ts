// Analytics feature flags. Every flag is OFF unless its env var is exactly
// "true", so leaving a variable unset (or removing it in Vercel) reverts the
// behaviour to what shipped before.
//
// NEXT_PUBLIC_* values must be read with a literal `process.env.NAME` access
// so Next.js can inline them into the client bundle at build time.

export function isAnalyticsFlagOn(value: string | undefined | null): boolean {
  return value === 'true';
}

/** Cookieless first-party pageviews, landing path, referrer, UTMs and fbclid. */
export const ANALYTICS_FIRST_PARTY_BASIC = isAnalyticsFlagOn(
  process.env.NEXT_PUBLIC_ANALYTICS_FIRST_PARTY_BASIC,
);

/** Exit flush on pagehide/visibilitychange via JSON Blob beacon + richer heartbeat. */
export const ANALYTICS_ENGAGEMENT_V2 = isAnalyticsFlagOn(
  process.env.NEXT_PUBLIC_ANALYTICS_ENGAGEMENT_V2,
);

/** services_landed quote-funnel event + "Manage preferences" consent fix. */
export const ANALYTICS_FUNNEL_LANDING = isAnalyticsFlagOn(
  process.env.NEXT_PUBLIC_ANALYTICS_FUNNEL_LANDING,
);

/** Flag (not drop) bot / link-preview and overseas traffic for clean reports. */
export const ANALYTICS_BOT_FILTER = isAnalyticsFlagOn(
  process.env.NEXT_PUBLIC_ANALYTICS_BOT_FILTER,
);
