// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildLeadParams,
  initMetaPixel,
  isMetaPixelOptedOut,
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

function optOut(value: string) {
  act(() => {
    localStorage.setItem('cookie-consent', value);
    window.dispatchEvent(new Event('cookie-consent-change'));
  });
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

describe('isMetaPixelOptedOut', () => {
  it('treats no stored choice, "accepted" and analytics on as allowed', () => {
    for (const ok of [null, undefined, '', 'accepted', '{"analytics":true}']) {
      expect(isMetaPixelOptedOut(ok)).toBe(false);
    }
  });

  it('recognises every explicit decline', () => {
    for (const no of ['declined', 'Declined', ' declined ', '{"analytics":false}', '{"marketing":false}', '{"analytics":true,"marketing":false}']) {
      expect(isMetaPixelOptedOut(no)).toBe(true);
    }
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
    expect(trackMetaPixelEvent('Lead', { currency: 'AUD' })).toBe(false);
  });

  it('fires by default with no stored choice, and stops after an explicit opt-out', () => {
    initMetaPixel('111');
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

  it('sends Lead once the pixel is loaded, unless the visitor opted out', () => {
    expect(trackMetaLead('windows', 180)).toBe(false);
    initMetaPixel('111');
    expect(trackMetaLead('windows', 180)).toBe(true);
    expect(fbqCalls()).toContainEqual(['track', 'Lead', { content_name: 'windows', currency: 'AUD', value: 180 }]);
    localStorage.setItem('cookie-consent', 'declined');
    expect(trackMetaLead('windows', 180)).toBe(false);
  });
});

describe('MetaPixel component (opt-out model)', () => {
  async function loadComponent(envId: string | undefined) {
    vi.resetModules();
    if (envId !== undefined) vi.stubEnv('NEXT_PUBLIC_META_PIXEL_ID', envId);
    vi.doMock('next/navigation', () => ({ usePathname: () => mockPathname }));
    return (await import('@/components/MetaPixel')).MetaPixel;
  }

  it('stays off when NEXT_PUBLIC_META_PIXEL_ID is unset', async () => {
    const MetaPixel = await loadComponent(undefined);
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
  });

  it('stays off when the env ID is invalid', async () => {
    const MetaPixel = await loadComponent('not-a-number');
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
  });

  it('loads by default when no cookie choice is stored, and tracks PageView and Lead', async () => {
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    const calls = fbqCalls();
    expect(calls.filter((c) => c[0] === 'init')).toEqual([['init', '1981268819522230']]);
    expect(calls.filter((c) => c[0] === 'track' && c[1] === 'PageView')).toHaveLength(1);
    const { trackMetaLead: lead } = await import('@/lib/analytics/meta-pixel');
    expect(lead('windows', 150)).toBe(true);
  });

  it('loads by default on /services and tracks ViewContent', async () => {
    mockPathname = '/services';
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    expect(fbqCalls()).toContainEqual(['track', 'ViewContent', { content_name: 'Services' }]);
  });

  it('does not load or fire Lead when the visitor explicitly declined ("declined")', async () => {
    localStorage.setItem('cookie-consent', 'declined');
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
    expect(document.head.querySelector('script[src*="fbevents.js"]')).toBeNull();
    const { trackMetaLead: lead } = await import('@/lib/analytics/meta-pixel');
    expect(lead('windows', 150)).toBe(false);
  });

  it('does not load or fire Lead when analytics was turned off ({"analytics":false})', async () => {
    localStorage.setItem('cookie-consent', '{"analytics":false}');
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    expect((window as TestWindow).fbq).toBeUndefined();
    const { trackMetaLead: lead } = await import('@/lib/analytics/meta-pixel');
    expect(lead('windows', 150)).toBe(false);
  });

  it('blocks further events when the visitor opts out mid-session', async () => {
    const MetaPixel = await loadComponent('1981268819522230');
    const { rerender } = render(<MetaPixel />);
    expect(fbqCalls().filter((c) => c[1] === 'PageView')).toHaveLength(1);
    optOut('{"analytics":false}');
    expect(fbqCalls()).toContainEqual(['consent', 'revoke']);
    const { trackMetaLead: lead } = await import('@/lib/analytics/meta-pixel');
    expect(lead('windows', 150)).toBe(false);
    mockPathname = '/about';
    rerender(<MetaPixel />);
    expect(fbqCalls().filter((c) => c[1] === 'PageView')).toHaveLength(1);
  });

  it('resumes if the visitor turns analytics back on after opting out', async () => {
    const MetaPixel = await loadComponent('1981268819522230');
    render(<MetaPixel />);
    optOut('{"analytics":false}');
    optOut('{"analytics":true}');
    const { trackMetaLead: lead } = await import('@/lib/analytics/meta-pixel');
    expect(lead('windows', 150)).toBe(true);
    expect(fbqCalls().filter((c) => c[0] === 'init')).toHaveLength(1);
  });

  it('fires PageView on route changes once per path without duplicate init', async () => {
    localStorage.setItem('cookie-consent', 'accepted');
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
