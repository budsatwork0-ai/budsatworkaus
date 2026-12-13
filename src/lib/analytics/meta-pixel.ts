// Consent-gated Meta (Facebook / Instagram) Pixel helpers.
//
// OFF by default: nothing loads unless NEXT_PUBLIC_META_PIXEL_ID is set to a
// numeric pixel ID. When it is set, the pixel loads by default (opt-out model)
// unless the visitor has explicitly turned analytics cookies off in the cookie
// banner preferences. Unset the env var (and redeploy) to revert to the previous
// behaviour.
//
// NEXT_PUBLIC_* values must be read with a literal `process.env.NAME` access so
// Next.js can inline them into the client bundle at build time.

import { COOKIE_CONSENT_STORAGE_KEY } from './consent';

export const META_PIXEL_SCRIPT_URL = 'https://connect.facebook.net/en_US/fbevents.js';

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

type PixelWindow = Window & {
  fbq?: FbqFn;
  _fbq?: FbqFn;
  __budsMetaPixelId?: string;
};

/** Returns the trimmed pixel ID when it is purely numeric, otherwise null. */
export function normalizeMetaPixelId(value: string | undefined | null): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return /^\d+$/.test(trimmed) ? trimmed : null;
}

/** Build-time pixel ID. Null (feature off) when unset or invalid. */
export const META_PIXEL_ID = normalizeMetaPixelId(process.env.NEXT_PUBLIC_META_PIXEL_ID);

/**
 * Opt-out model: the pixel is allowed unless the visitor explicitly declined.
 * Declines recognised (CookieBanner stores "accepted" or {"analytics":bool}):
 *   - the string "declined"
 *   - JSON with "analytics": false
 *   - JSON with "marketing": false
 * No stored choice (banner not answered yet) is NOT an opt-out.
 */
export function isMetaPixelOptedOut(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.toLowerCase() === 'declined') return true;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return false;
    const prefs = parsed as { analytics?: unknown; marketing?: unknown };
    return prefs.analytics === false || prefs.marketing === false;
  } catch {
    return false;
  }
}

/** True unless the stored cookie choice is an explicit opt-out. */
export function isMetaPixelAllowed(raw: string | null | undefined): boolean {
  return !isMetaPixelOptedOut(raw);
}

function readStoredConsent(win: Window): boolean {
  try {
    return isMetaPixelAllowed(win.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return true; // storage unavailable: treat as no explicit opt-out
  }
}

/**
 * Loads fbevents.js and calls fbq('init', pixelId) at most once per page load.
 * Returns true when this call performed the init, false when it was a no-op
 * (invalid ID, no window, or already initialised).
 */
export function initMetaPixel(pixelId: string | null, win: Window | undefined = typeof window === 'undefined' ? undefined : window): boolean {
  const id = normalizeMetaPixelId(pixelId);
  if (!id || !win) return false;
  const w = win as PixelWindow;
  if (w.__budsMetaPixelId) return false;

  if (!w.fbq) {
    const doc = win.document;
    const fbq: FbqFn = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue?.push(args);
    } as FbqFn;
    w.fbq = fbq;
    if (!w._fbq) w._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    const script = doc.createElement('script');
    script.async = true;
    script.src = META_PIXEL_SCRIPT_URL;
    doc.head.appendChild(script);
  }

  w.__budsMetaPixelId = id;
  w.fbq?.('init', id);
  return true;
}

/** True once the pixel has been initialised on this page. */
export function isMetaPixelLoaded(win: Window | undefined = typeof window === 'undefined' ? undefined : window): boolean {
  if (!win) return false;
  const w = win as PixelWindow;
  return Boolean(w.__budsMetaPixelId) && typeof w.fbq === 'function';
}

/**
 * Tells Meta's library to stop sending (including its own automatic events) when
 * a visitor opts out mid-session. No-op if the pixel was never loaded.
 */
export function revokeMetaPixelConsent(win: Window | undefined = typeof window === 'undefined' ? undefined : window): void {
  if (!isMetaPixelLoaded(win)) return;
  try { (win as PixelWindow).fbq?.('consent', 'revoke'); } catch { /* ignore */ }
}

/** Re-allows sending after a visitor who opted out turns analytics back on. */
export function grantMetaPixelConsent(win: Window | undefined = typeof window === 'undefined' ? undefined : window): void {
  if (!isMetaPixelLoaded(win)) return;
  try { (win as PixelWindow).fbq?.('consent', 'grant'); } catch { /* ignore */ }
}

/**
 * Safe wrapper around fbq('track', ...). No-ops unless the pixel was loaded AND
 * the visitor has not opted out (so opting out stops further events).
 */
export function trackMetaPixelEvent(
  eventName: string,
  params?: Record<string, unknown>,
  win: Window | undefined = typeof window === 'undefined' ? undefined : window,
): boolean {
  if (!win || !eventName || !isMetaPixelLoaded(win) || !readStoredConsent(win)) return false;
  const w = win as PixelWindow;
  try {
    if (params && Object.keys(params).length > 0) w.fbq?.('track', eventName, params);
    else w.fbq?.('track', eventName);
    return true;
  } catch {
    return false;
  }
}

/** Params for the standard Meta Lead event. No PII; value only when numeric. */
export function buildLeadParams(
  serviceType: string | null | undefined,
  value?: number | null,
): Record<string, unknown> {
  const params: Record<string, unknown> = { currency: 'AUD' };
  const name = typeof serviceType === 'string' ? serviceType.trim() : '';
  if (name) params.content_name = name;
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) params.value = value;
  return params;
}

/** Fires fbq('track', 'Lead', ...) after a quote is successfully submitted. */
export function trackMetaLead(serviceType: string | null | undefined, value?: number | null): boolean {
  return trackMetaPixelEvent('Lead', buildLeadParams(serviceType, value));
}
