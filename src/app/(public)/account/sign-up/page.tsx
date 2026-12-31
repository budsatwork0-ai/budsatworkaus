'use client';

// Customer sign-up — simple, Kalshi-style first screen.
// Step 1 ("choose"): logo, headline, Continue with Google / Continue with Email.
// Step 2 ("email"): the existing email + password form (same /api/auth/register call).
// Apple is hidden unless NEXT_PUBLIC_AUTH_APPLE_ENABLED=1 (needs Sign in with Apple set up in Supabase).

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { Spinner, AlertCircleIcon } from '../_components/AuthIcons';
import { PasswordField } from '../_components/PasswordField';
import { Turnstile } from '@marsidev/react-turnstile';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

const GREEN = '#0F3D2E';
const GOLD = '#F5B731';
const CREAM = '#FBF6EB';
const CHARCOAL = '#1F2421';

const APPLE_ENABLED = process.env.NEXT_PUBLIC_AUTH_APPLE_ENABLED === '1';

function GoogleG({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

function AppleLogo({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.78c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.39 0 1.78.74 3 .72 1.24-.02 2.02-1.12 2.78-2.23.88-1.28 1.24-2.52 1.26-2.58-.03-.01-2.41-.93-2.43-3.67zM14.1 5.98c.63-.77 1.06-1.83.94-2.9-.91.04-2.01.61-2.67 1.37-.59.68-1.1 1.76-.96 2.8 1.01.08 2.05-.51 2.69-1.27z" />
    </svg>
  );
}

function MailIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
    </svg>
  );
}

const pillBase =
  'w-full h-14 rounded-full flex items-center justify-center gap-3 px-6 text-[17px] font-semibold transition-all active:scale-[0.985] disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F5B731]/60';

export default function SignUpPage() {
  const nameRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<'choose' | 'email'>('choose');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'apple' | null>(null);
  const [registered, setRegistered] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');

  useEffect(() => {
    if (step === 'email') nameRef.current?.focus();
  }, [step]);

  // Existing Google sign-up path (unchanged): Supabase OAuth -> /auth/callback.
  async function handleOAuth(provider: 'google' | 'apple') {
    setOauthLoading(provider);
    setError('');
    const supabase = getSupabaseBrowserClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oauthError) {
      setOauthLoading(null);
      setError('Could not start sign-up. Please try again or continue with email.');
    }
    // Otherwise the browser is redirected — keep the loading state.
  }

  async function handleSignUp(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: fullName, email, password, role: 'customer', turnstileToken }),
    });
    const data = await res.json();

    setLoading(false);

    if (!res.ok) {
      const msg = (data as { error?: string }).error;
      if (msg?.toLowerCase().includes('already registered') || msg?.toLowerCase().includes('already exists')) {
        setError('An account with this email already exists. Try signing in instead.');
      } else {
        setError(msg || 'Could not create account. Please try again.');
      }
      return;
    }

    setRegistered(true);
  }

  const inputClass =
    'w-full rounded-2xl border border-[#0F3D2E]/15 bg-white px-4 py-3.5 text-base text-[#1F2421] placeholder:text-[#1F2421]/40 transition-all focus:outline-none focus:border-[#0F3D2E]/50 focus:ring-4 focus:ring-[#0F3D2E]/10';

  return (
    // Full-screen layer so the site header/footer don't clutter the sign-up screen.
    <div
      className="fixed inset-0 z-[60] overflow-y-auto"
      style={{ background: CREAM, color: CHARCOAL }}
    >
      <div
        className="mx-auto flex min-h-full w-full max-w-[420px] flex-col px-6"
        style={{
          paddingTop: 'calc(env(safe-area-inset-top) + 20px)',
          paddingBottom: 'calc(env(safe-area-inset-bottom) + 20px)',
        }}
      >
        {/* Top bar: back / close */}
        <div className="flex h-10 items-center justify-between">
          {step === 'email' && !registered ? (
            <button
              type="button"
              onClick={() => {
                setStep('choose');
                setError('');
              }}
              className="-ml-2 flex h-10 items-center gap-1 rounded-full px-2 text-[15px] font-medium"
              style={{ color: GREEN }}
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              Back
            </button>
          ) : (
            <span />
          )}
          <Link
            href="/"
            aria-label="Close and go back to the home page"
            className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full"
            style={{ color: GREEN }}
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Link>
        </div>

        {registered ? (
          <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full" style={{ background: '#DDF3E4' }}>
              <svg className="h-8 w-8" style={{ color: GREEN }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
              </svg>
            </div>
            <h1 className="mb-2 text-3xl font-bold tracking-tight" style={{ color: GREEN }}>Check your inbox</h1>
            <p className="text-[15px] text-[#1F2421]/70">We sent a verification link to</p>
            <p className="mb-4 text-[15px] font-semibold" style={{ color: GREEN }}>{email}</p>
            <p className="text-sm text-[#1F2421]/60">Tap the link in the email to activate your account, then log in.</p>
            <Link href="/account" className={`${pillBase} mt-8 text-white`} style={{ background: GREEN }}>
              Go to log in
            </Link>
          </div>
        ) : step === 'choose' ? (
          <>
            {/* Logo + headline */}
            <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
              <Link href="/" aria-label="Buds At Work home" className="flex flex-col items-center">
                <Image src="/icon.png" alt="" priority width={112} height={112} className="h-28 w-28" />
                <span className="mt-2 text-[26px] font-bold tracking-tight" style={{ color: GREEN }}>
                  Buds At Work
                </span>
              </Link>
              <h1 className="mt-8 text-[34px] font-bold leading-[1.1] tracking-tight" style={{ color: GREEN }}>
                Book local help
                <br />
                in minutes
              </h1>
              <p className="mt-3 text-[16px] font-medium" style={{ color: CHARCOAL, opacity: 0.7 }}>
                Good work. Genuine opportunity.
              </p>
            </div>

            {/* Method buttons */}
            <div className="flex flex-col gap-3">
              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleOAuth('google')}
                disabled={oauthLoading !== null}
                className={`${pillBase} bg-white shadow-sm ring-1 ring-black/5 hover:bg-white/80`}
                style={{ color: CHARCOAL }}
              >
                {oauthLoading === 'google' ? <Spinner className="h-5 w-5" /> : <GoogleG />}
                {oauthLoading === 'google' ? 'Redirecting…' : 'Continue with Google'}
              </button>

              {APPLE_ENABLED && (
                <button
                  type="button"
                  onClick={() => handleOAuth('apple')}
                  disabled={oauthLoading !== null}
                  className={`${pillBase} bg-[#111111] text-white hover:bg-black`}
                >
                  {oauthLoading === 'apple' ? <Spinner className="h-5 w-5" /> : <AppleLogo />}
                  {oauthLoading === 'apple' ? 'Redirecting…' : 'Continue with Apple'}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('email');
                }}
                disabled={oauthLoading !== null}
                className={`${pillBase} border-2 bg-transparent hover:bg-[#0F3D2E]/5`}
                style={{ borderColor: GREEN, color: GREEN }}
              >
                <MailIcon />
                Continue with Email
              </button>

              <p className="mt-4 text-center text-[15px] text-[#1F2421]/70">
                Already have an account?{' '}
                <Link href="/account" className="font-semibold underline underline-offset-2" style={{ color: GREEN }}>
                  Log in
                </Link>
              </p>

              <p className="mt-2 text-center text-[12.5px] leading-relaxed text-[#1F2421]/70">
                By continuing, you agree to our{' '}
                <Link href="/terms" className="underline underline-offset-2">Terms</Link>
                {' '}and{' '}
                <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
              </p>
              <span aria-hidden="true" className="mx-auto mt-1 h-1 w-10 rounded-full" style={{ background: GOLD }} />
            </div>
          </>
        ) : (
          <>
            <div className="pt-4 pb-6 text-center">
              <Image src="/icon.png" alt="" width={64} height={64} className="mx-auto h-16 w-16" />
              <h1 className="mt-3 text-[28px] font-bold tracking-tight" style={{ color: GREEN }}>
                Sign up with email
              </h1>
              <p className="mt-2 text-[15px] text-[#1F2421]/65">Just a few details to get you started.</p>
            </div>

            <form onSubmit={handleSignUp} className="flex flex-col gap-4">
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium" style={{ color: GREEN }}>
                  Full name
                </label>
                <input
                  ref={nameRef}
                  id="fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputClass}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>

              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium" style={{ color: GREEN }}>
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>

              <PasswordField
                id="password"
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete="new-password"
                showStrength
              />

              {error && (
                <div role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
                <Turnstile
                  siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
                  onSuccess={setTurnstileToken}
                  options={{ theme: 'light' }}
                />
              )}

              <button
                type="submit"
                disabled={loading || (!!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && !turnstileToken)}
                className={`${pillBase} text-white shadow-md hover:opacity-90`}
                style={{ background: GREEN }}
              >
                {loading && <Spinner />}
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-[15px] text-[#1F2421]/70">
              Already have an account?{' '}
              <Link href="/account" className="font-semibold underline underline-offset-2" style={{ color: GREEN }}>
                Log in
              </Link>
            </p>
            <p className="mt-3 pb-2 text-center text-[12.5px] leading-relaxed text-[#1F2421]/70">
              By continuing, you agree to our{' '}
              <Link href="/terms" className="underline underline-offset-2">Terms</Link>
              {' '}and{' '}
              <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
