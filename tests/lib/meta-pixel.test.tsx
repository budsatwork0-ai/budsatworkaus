// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildLeadParams,
  hasMetaPixelConsent,
  initMetaPixel,
  normalizeMetaPixelId,
  trackMetaLead,
  trackMetaPixelEvent,
} from '@/lib/analytics/meta-pixel';

let mockPathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

type TestWindow = Window & { fbq?: unknown; _fbq?: unknown; __budsMetaPixelId?: string };

function resetPixelGlobals() {
  const w = window as TestWindow;
  delete w.fbq;
  delete w._fbq;
  delete w.__budsMetaPixelId;
  document.head.querySelectorAll('script[src*="fbevents.js"]').forEach((el) => el.remove());
  localStorage.clear();
}

function fbqCalls(): unknown[][] {
  return ((window as TestWindow).fbq as { queue: unknown[] } | undefined)?.queue?.map((a) => Array.from(a as ArrayLike<unknown>)) ?? [];
}

beforeEach(() => {
  resetPixelGlobals();
  mockPathname = '/';
  vi.unstubAllEnvs();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('normalizeMetaPixelId', () => {
  it('accepts trimmed numeric IDs only', () => {
    expect(normalizeMetaPixelId('1981268819522230')).toBe('1981268819522230');
    expect(normalizeMetaPixelId('  123  ')).toBe('123');
    for (const bad of [undefined, null, '', '   ', 'abc', '12a', '1 2', '-1', '1.5', '<script>']) {
      expect(normalizeMetaPixelId(bad as string | undefined)).toBeNull();
    }
  });
});

describe('hasMetaPixelConsent', () => {
  it('follows the cookie banner storage format', () => {
    expect(hasMetaPixelConsent('accepted')).toBe(true);
    expect(hasMetaPixelConsent('{"analytics":true}')).toBe(true);
    expect(hasMetaPixelConsent('{"analytics":false}')).toBe(false);
    expect(hasMetaPixelConsent(null)).toBe(false);
    expect(hasMetaPixelConsent('junk')).toBe(false);
  });
});

describe('initMetaPixel', () => {
  it('does nothing for an invalid ID', () => {
    expect(initMetaPixel(null)).toBe(false);
    expect(initMetaPixel('nope')).toBe(false);
    expect((window as TestWindow).fbq).toBeUndefined();
    expect(document.head.querySelector('script[src*="fbevents.js"]')).toBeNull();
  });

  it('loads fbevents.js and inits exactly once', () => {
    expect(initMetaPixel('111')).toBe(true);
    expect(initMetaPixel('111')).toBe(false);
    expect(document.head.querySelectorAll('script[src*="fbevents.js"]')).toHaveLength(1);
    expect(fbqCalls().filter((c) => c[0] === 'init')).toEqual([['init', '111']]);
  });
});

describe('trackMetaPixelEvent', () => {
  it('no-ops when the pixel is not loaded', () => {
    localStorage.setItem('cookie-consent', 'accepted');
    expect(trackMetaPixelEvent('Lead', { currency: 'AUD' })).toBe(false);
  });

  it('no-ops without consent, fires with consent, stops after consent is revoked', () => {
    initMetaPixel('111');
    expect(trackMetaPixelEvent('Lead')).toBe(false);
    localStorage.setItem('cookie-consent', 'accepted');
    expect(trackMetaPixelEvent('Lead', { currency: 'AUD' })).toBe(true);
    expect(fbqCalls()).toContainEqual(['track', 'Lead', { currency: 'AUD' }]);
    localStorage.setItem('cookie-consent', '{"analytics":false}');
    expect(trackMetaPixelEvent('Lead')).toBe(false);
  });
});

describe('Lead helper', () => {
  it('builds params with service, AUD and numeric value only', () => {
    expect(buildLeadParams('windows', 180)).toEqual({ content_name: 'windows', currency: 'AUD', value: 180 });
    expect(buildLeadParams('windows')).toEqual({ content_name: 'windows', currency: 'AUD' });
    expect(buildLeadParams(null, Number.NaN)).toEqual({ currency: 'AUD' });
    expect(buildLeadParams('yard', 0)).toEqual({ content_name: 'yard', currency: 'AUD' });
  });

  it('sends Lead only when the pixel is loaded and consent is granted', () => {
    expect(trackMetaLead('windows', 180)).toBe(false);
    initMetaPixel('111');
    localStorage.setItem('cookie-consent', 'accepted');
    expect(trackMetaLead('windows', 180)).toBe(true);
    expect(fbqCalls()).toContainEqual(['track', 'Lead', { content_name: 'windows', currency: 'AUD', value: 180 }]);
  });
});

describe('MetaPixel component', () => {
  async function loadComponent(envId: string | undefined) {
    vi.resetModules();
    if (envId !== undefined) vi.stubEnv('NEXT_PUBLIC_META_PIXEL_ID', envId);
    vi.doMock('next/navigation', () => ({ usePathname: () => mockPathname }));
    return (await import('@/components/MetaPixel')).MetaPixel;
  }

  it('stays off when NEXT_PUBLIC_META_PIXEL_ID is unset, even with consent', async () => {
    localStorage.setItem('cookie-consent', 'accepted');
    const MetaPixel = await loadComponent(undefined);
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
  });

  it('stays off when the env ID is invalid', async () => {
    localStorage.setItem('cookie-consent', 'accepted');
    const MetaPixel = await loadComponent('not-a-number');
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
  });

  it('stays off without consent', async () => {
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
    expect(document.head.querySelector('script[src*="fbevents.js"]')).toBeNull();
  });

  it('initialises with consent and fires PageView once on mount', async () => {
    localStorage.setItem('cookie-consent', 'accepted');
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    const calls = fbqCalls();
    expect(calls.filter((c) => c[0] === 'init')).toEqual([['init', '1981268819522230']]);
    expect(calls.filter((c) => c[0] === 'track' && c[1] === 'PageView')).toHaveLength(1);
  });

  it('initialises cleanly when consent is granted mid-session, without duplicate init', async () => {
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
    act(() => {
      localStorage.setItem('cookie-consent', 'accepted');
      window.dispatchEvent(new Event('cookie-consent-change'));
    });
    act(() => {
      window.dispatchEvent(new Event('cookie-consent-change'));
    });
    const calls = fbqCalls();
    expect(calls.filter((c) => c[0] === 'init')).toHaveLength(1);
    expect(calls.filter((c) => c[0] === 'track' && c[1] === 'PageView')).toHaveLength(1);
  });

  it('fires PageView on route changes and ViewContent on /services', async () => {
    localStorage.setItem('cookie-consent', '{"analytics":true}');
    mockPathname = '/';
    const MetaPixel = await loadComponent('1981268819522230');
    const { rerender } = render(<MetaPixel />);
    mockPathname = '/services';
    rerender(<MetaPixel />);
    rerender(<MetaPixel />);
    const calls = fbqCalls();
    expect(calls.filter((c) => c[0] === 'init')).toHaveLength(1);
    expect(calls.filter((c) => c[0] === 'track' && c[1] === 'PageView')).toHaveLength(2);
    expect(calls.filter((c) => c[1] === 'ViewContent')).toEqual([['track', 'ViewContent', { content_name: 'Services' }]]);
  });
});
