'use client';

import { useEffect, useRef, useState } from 'react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import type { GuestSubmitMeta } from '@/components/QuoteAuthGate';

interface Props {
  /** Live formatted total, e.g. "$140". */
  priceLabel: string;
  /** Signed-in customers skip the bot check (same as before). */
  authed: boolean;
  loading: boolean;
  onGuestSubmit: (token: string, meta?: GuestSubmitMeta) => void;
  onAuthedSubmit: () => void;
  onBack: () => void;
  /** v12: required-field check run synchronously on tap, before any Turnstile wait. */
  validate?: () => boolean;
  /** Lets the mobile sticky CTA mirror the in-flow Sending… state. */
  onBusyChange?: (busy: boolean) => void;
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '';
// Same optional backup as QuoteAuthGate (off unless NEXT_PUBLIC_QUOTE_TURNSTILE_FALLBACK=1).
const TURNSTILE_FALLBACK = process.env.NEXT_PUBLIC_QUOTE_TURNSTILE_FALLBACK === '1';
const FALLBACK_AFTER_MS = 10_000;
/** How long a tap waits for the quiet bot check before falling back / asking to retry. */
const WAIT_FOR_TOKEN_MS = 12_000;

/**
 * SERVICES_REFRESH Step 3 (v11): one green submit button, no account clutter.
 * Turnstile runs quietly with appearance "interaction-only", so the widget is only
 * shown if Cloudflare actually needs the visitor to interact. The button is never
 * disabled with "Verifying…" on load: a tap before the token is ready simply waits
 * for it (brief "Sending…") and then submits with the token, so the server check
 * in /api/quotes is unchanged.
 */
export function SimpleQuoteSubmit({ priceLabel, authed, loading, onGuestSubmit, onAuthedSubmit, onBack, validate, onBusyChange }: Props) {
  const [token, setToken] = useState('');
  const [pending, setPending] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [widgetFailed, setWidgetFailed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const widgetRef = useRef<TurnstileInstance | null>(null);
  const mountedAtRef = useRef<number>(0);
  const tokenRef = useRef('');
  tokenRef.current = token;

  useEffect(() => {
    mountedAtRef.current = Date.now();
  }, []);

  const needsToken = !authed && !!SITE_KEY;

  const submitFallback = () => {
    setPending(false);
    onGuestSubmit('', {
      turnstileFallback: true,
      honeypot,
      formElapsedMs: mountedAtRef.current ? Date.now() - mountedAtRef.current : 0,
    });
  };

  // A tap is waiting for the token: submit as soon as it arrives.
  useEffect(() => {
    if (!pending || !token) return;
    setPending(false);
    setMessage(null);
    onGuestSubmit(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, token]);

  // A tap is waiting but the token never arrives.
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      if (tokenRef.current) return;
      if (TURNSTILE_FALLBACK) {
        submitFallback();
        return;
      }
      setPending(false);
      setMessage(
        needsInteraction
          ? 'Please complete the quick security check above, then tap Request quote again.'
          : 'The security check is taking longer than usual. Please tap Request quote again.'
      );
    }, WAIT_FOR_TOKEN_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const handleClick = () => {
    if (loading || pending) return;
    setMessage(null);
    // Check the form first: an invalid form never shows "Sending…" or waits on Turnstile.
    if (validate && !validate()) return;
    if (authed) {
      onAuthedSubmit();
      return;
    }
    if (!needsToken || token) {
      onGuestSubmit(token);
      return;
    }
    if (widgetFailed && TURNSTILE_FALLBACK) {
      const elapsed = mountedAtRef.current ? Date.now() - mountedAtRef.current : 0;
      if (elapsed >= FALLBACK_AFTER_MS) {
        submitFallback();
        return;
      }
    }
    setPending(true);
  };

  const busy = loading || pending;
  const label = priceLabel && priceLabel !== 'Custom quote' ? `Request quote — ${priceLabel}` : 'Request quote';

  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  return (
    <div className="space-y-2.5" data-testid="simple-step3-submit">
      {/* Turnstile — interaction-only: invisible unless Cloudflare asks the visitor to interact. */}
      {needsToken && (
        <div className={needsInteraction ? 'flex justify-center' : 'flex justify-center empty:hidden'}>
          <Turnstile
            ref={widgetRef}
            siteKey={SITE_KEY}
            onSuccess={(t) => {
              setToken(t);
              setWidgetFailed(false);
            }}
            onExpire={() => {
              setToken('');
              try { widgetRef.current?.reset(); } catch { /* widget already gone */ }
            }}
            onError={() => {
              setToken('');
              setWidgetFailed(true);
            }}
            onTimeout={() => setToken('')}
            onBeforeInteractive={() => setNeedsInteraction(true)}
            onAfterInteractive={() => setNeedsInteraction(false)}
            options={{ theme: 'light', size: 'flexible', appearance: 'interaction-only', execution: 'render' }}
          />
        </div>
      )}

      {TURNSTILE_FALLBACK && needsToken && (
        <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', top: 'auto', width: 1, height: 1, overflow: 'hidden' }}>
          <label>
            Leave this field empty
            <input
              type="text"
              name="company_website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </label>
        </div>
      )}

      <button
        type="button"
        id="step3-submit-btn"
        onClick={handleClick}
        disabled={loading}
        aria-busy={busy}
        className="hidden w-full h-[52px] rounded-2xl text-[16px] font-semibold text-white md:flex items-center justify-center gap-2 shadow-[0_8px_22px_rgba(20,83,45,0.22)] transition-all hover:opacity-95 active:scale-[0.99] disabled:opacity-60 bg-emerald-700"
        style={{ background: 'var(--accent, #047857)' }}
      >
        {busy ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" fill="none" strokeDasharray="31.4 31.4" />
            </svg>
            Sending…
          </>
        ) : (
          label
        )}
      </button>

      {message && (
        <p role="alert" className="text-center text-[12px] text-amber-700">{message}</p>
      )}

      <p className="hidden text-center text-[12px] text-slate-500 md:block">
        Local Logan &amp; South Brisbane crew • No payment now • We&apos;ll text you to confirm
      </p>
      <p className="text-center text-[10.5px] leading-relaxed text-slate-400">
        By requesting a quote you agree to our{' '}
        <a href="/terms" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-slate-600">Terms</a>
        {' '}and{' '}
        <a href="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-slate-600">Privacy Policy</a>.
      </p>
      <button
        type="button"
        className="block mx-auto pt-1 text-center text-[12px] text-slate-400 hover:text-slate-600 transition-colors"
        onClick={onBack}
      >
        ← Back to scope
      </button>
    </div>
  );
}
