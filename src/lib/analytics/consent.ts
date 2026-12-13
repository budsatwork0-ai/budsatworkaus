// Cookie-consent parsing shared by the analytics layer.
//
// The cookie banner stores either the string "accepted" ("Accept all") or a
// JSON object such as {"analytics":true} ("Manage preferences" -> "Save").

export const COOKIE_CONSENT_STORAGE_KEY = 'cookie-consent';

export type ConsentParseOptions = {
  /**
   * When true, {"analytics":true} saved via "Manage preferences" counts as
   * consent, the same as "accepted". When false, only "accepted" counts
   * (the legacy VisitorTracker behaviour).
   */
  acceptPreferences: boolean;
};

export function hasAnalyticsConsent(
  raw: string | null | undefined,
  { acceptPreferences }: ConsentParseOptions,
): boolean {
  if (!raw) return false;
  if (raw === 'accepted') return true;
  if (!acceptPreferences) return false;
  try {
    const parsed: unknown = JSON.parse(raw);
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      !Array.isArray(parsed) &&
      (parsed as { analytics?: unknown }).analytics === true
    );
  } catch {
    return false;
  }
}
