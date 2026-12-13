'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { COOKIE_CONSENT_STORAGE_KEY } from '@/lib/analytics/consent';
import {
  META_PIXEL_ID,
  hasMetaPixelConsent,
  initMetaPixel,
  trackMetaPixelEvent,
} from '@/lib/analytics/meta-pixel';

function readConsent(): boolean {
  try {
    return hasMetaPixelConsent(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
  } catch {
    return false;
  }
}

/**
 * Renders nothing. Loads the Meta Pixel only when NEXT_PUBLIC_META_PIXEL_ID is a
 * valid numeric ID and the visitor has accepted analytics cookies, then fires
 * PageView on each App Router path change (once per path, never twice on mount).
 */
export function MetaPixel({ pixelId = META_PIXEL_ID }: { pixelId?: string | null }) {
  const pathname = usePathname();
  const [consented, setConsented] = useState(false);
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pixelId) return;
    const sync = () => setConsented(readConsent());
    sync();
    window.addEventListener('cookie-consent-change', sync);
    return () => window.removeEventListener('cookie-consent-change', sync);
  }, [pixelId]);

  useEffect(() => {
    if (!pixelId || !consented || !pathname) return;
    initMetaPixel(pixelId); // idempotent: only the first call inits
    if (lastTrackedPath.current === pathname) return;
    lastTrackedPath.current = pathname;
    trackMetaPixelEvent('PageView');
    if (pathname === '/services') {
      trackMetaPixelEvent('ViewContent', { content_name: 'Services' });
    }
  }, [pixelId, consented, pathname]);

  return null;
}
