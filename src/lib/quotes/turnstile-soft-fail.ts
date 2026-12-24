import { checkRateLimit, createRateLimiter, quoteSoftFailRatelimit } from '@/lib/rate-limit';

/**
 * Turnstile soft-fail for anonymous quote submissions.
 *
 * Off unless TURNSTILE_SOFT_FAIL=1. When on, a submission that has NO Turnstile token is
 * still accepted if the client used the fallback button (NEXT_PUBLIC_QUOTE_TURNSTILE_FALLBACK)
 * AND it passes all of: an empty honeypot field, a minimum time on the form, and a per-IP
 * rate limit. Accepted quotes are flagged for manual review (see MANUAL_REVIEW_NOTE).
 * Submissions WITH a token always go through the normal Turnstile verification.
 */

export const SOFT_FAIL_MIN_ELAPSED_MS = 4_000;
export const MANUAL_REVIEW_NOTE =
  '[MANUAL REVIEW] Sent without a completed bot check (Turnstile fallback). Check it looks genuine before replying.';

// 3 per IP per hour; Upstash when configured, otherwise in-memory per instance.
const fallbackSoftFailLimit = createRateLimiter({ limit: 3, windowMs: 60 * 60 * 1000 });

export function isTurnstileSoftFailEnabled(): boolean {
  return process.env.TURNSTILE_SOFT_FAIL === '1' && !!process.env.TURNSTILE_SECRET_KEY;
}

export type SoftFailResult = { accepted: true } | { accepted: false; reason: string };

export async function evaluateTurnstileSoftFail(
  body: Record<string, unknown>,
  ip: string
): Promise<SoftFailResult> {
  if (!isTurnstileSoftFailEnabled()) return { accepted: false, reason: 'disabled' };
  if (typeof body.turnstileToken === 'string' && body.turnstileToken.length > 0) {
    return { accepted: false, reason: 'has_token' };
  }
  if (body.turnstile_fallback !== true) return { accepted: false, reason: 'not_fallback' };

  const honeypot = typeof body.hp_company_website === 'string' ? body.hp_company_website : '';
  if (honeypot.trim().length > 0) return { accepted: false, reason: 'honeypot' };

  const elapsed = Number(body.form_elapsed_ms);
  if (!Number.isFinite(elapsed) || elapsed < SOFT_FAIL_MIN_ELAPSED_MS) {
    return { accepted: false, reason: 'too_fast' };
  }

  const key = 'soft-fail:' + ip;
  const { allowed } = quoteSoftFailRatelimit
    ? await checkRateLimit(quoteSoftFailRatelimit, key)
    : fallbackSoftFailLimit(key);
  if (!allowed) return { accepted: false, reason: 'rate_limited' };

  return { accepted: true };
}
