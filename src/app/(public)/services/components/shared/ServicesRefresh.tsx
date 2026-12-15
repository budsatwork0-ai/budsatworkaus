'use client';

/**
 * Services page refresh (step 1 picker) — visual-only.
 *
 * Everything in this file is only rendered when NEXT_PUBLIC_SERVICES_REFRESH=1.
 * With the env var unset the services page renders exactly as before.
 * NEXT_PUBLIC_* is inlined at build time, so a redeploy is needed after changing it.
 */

import React from 'react';
import { cls } from '../../utils/formatting';

export const SERVICES_REFRESH = process.env.NEXT_PUBLIC_SERVICES_REFRESH === '1';

/** Short non-price line used when a card has no current "From" price. */
export const REFRESH_FALLBACK_DETAIL = 'Free quote, no obligation';

// Soft brand-green tints (mixed from the brand accent with a light mint so they read green, not grey).
const MINT_CIRCLE = 'color-mix(in srgb, var(--accent) 8%, #e3f4ea)';
const MINT_CIRCLE_ACTIVE = 'color-mix(in srgb, var(--accent) 14%, #d2ecdc)';
const MINT_CARD = 'linear-gradient(180deg, #ffffff 0%, #f3faf6 100%)';
const MINT_CARD_ACTIVE = 'color-mix(in srgb, var(--accent) 5%, #eef8f2)';
const MINT_BORDER = '#d5e8dc';
const MINT_PILL = '#e6f4ec';

const CheckGlyph = ({ size = 10 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6L9 17l-5-5" />
  </svg>
);

const ChevronGlyph = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18l6-6-6-6" />
  </svg>
);

/** Refreshed service card: matching icon circle, tinted card, detail line and a consistent Select pill. */
export function RefreshServiceTile({
  active,
  onClick,
  title,
  subtitle,
  icon,
  detail,
  variant = 'default',
}: {
  active?: boolean;
  onClick?: () => void;
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  /** Either "From $X" (only for real current prices) or a short non-price line. */
  detail: string;
  variant?: 'default' | 'feature';
}) {
  const isFeature = variant === 'feature';
  return (
    <button
      type="button"
      onClick={() => onClick?.()}
      aria-label={'Select ' + title}
      aria-pressed={active ? true : false}
      title={'Select ' + title}
      data-refresh-tile=""
      className={cls(
        'group relative flex h-full w-full min-w-0 flex-col text-left outline-none',
        'transition-[transform,box-shadow,border-color,background-color] duration-200 ease-out',
        'active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2',
        isFeature ? 'rounded-[28px] px-6 pt-6 pb-5 min-h-[210px]' : 'rounded-3xl px-4 pt-4 pb-3.5 sm:px-5 sm:pt-5 min-h-[188px]',
        active
          ? 'border-2 shadow-[0_8px_24px_rgba(15,61,46,0.16)]'
          : 'border shadow-[0_2px_10px_rgba(15,61,46,0.05)] hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(15,61,46,0.12)]'
      )}
      style={{
        borderColor: active ? 'var(--accent)' : MINT_BORDER,
        background: active ? MINT_CARD_ACTIVE : MINT_CARD,
      }}
    >
      {/* Selected tick */}
      <span
        aria-hidden="true"
        className={cls(
          'absolute top-3 right-3 grid h-6 w-6 place-items-center rounded-full text-white transition-all duration-200',
          active ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        )}
        style={{ background: 'var(--accent)' }}
      >
        <CheckGlyph />
      </span>

      {/* Icon on a soft brand-green circle — identical size for every service */}
      <span
        aria-hidden="true"
        className={cls(
          'grid shrink-0 place-items-center rounded-full transition-colors duration-200',
          '[&_svg]:h-6 [&_svg]:w-6',
          isFeature ? 'h-14 w-14' : 'h-12 w-12'
        )}
        style={{
          color: 'var(--accent)',
          background: active ? MINT_CIRCLE_ACTIVE : MINT_CIRCLE,
        }}
      >
        {icon}
      </span>

      <span className={cls('mt-3 block font-semibold leading-snug text-slate-900', isFeature ? 'text-[20px]' : 'text-[15px] sm:text-[16px]')}>
        {title}
      </span>
      {subtitle && (
        <span className={cls('mt-0.5 block leading-snug text-slate-500', isFeature ? 'text-[14px]' : 'text-[12px] sm:text-[13px]')}>
          {subtitle}
        </span>
      )}

      {/* Bottom row: detail line + Select pill (always shown, including the selected state) */}
      <span className="mt-auto flex w-full flex-col gap-2 pt-3">
        <span
          className="block border-t pt-2.5 text-[12px] font-semibold leading-tight sm:text-[13px]"
          style={{ color: 'var(--accent)', borderColor: MINT_BORDER }}
          data-refresh-detail=""
        >
          {detail}
        </span>
        <span
          aria-hidden="true"
          className={cls(
            'inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200',
            active ? 'text-white' : 'group-hover:bg-[color:var(--accent)] group-hover:text-white'
          )}
          style={
            active
              ? { background: 'var(--accent)' }
              : { color: 'var(--accent)', background: MINT_PILL }
          }
        >
          {active ? (
            <>
              <CheckGlyph size={9} />
              Selected
            </>
          ) : (
            <>
              Select
              <ChevronGlyph />
            </>
          )}
        </span>
      </span>
    </button>
  );
}

/** Trust strip shown under the subheading. Only claims that are true today — no ratings, no insurance, no pay claims. */
export function ServicesTrustStrip({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-1.5 sm:gap-2" aria-label="Why book with us">
      {items.map((text) => (
        <li
          key={text}
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium text-slate-700 sm:px-3 sm:py-1.5 sm:text-[12.5px]"
          style={{
            borderColor: MINT_BORDER,
            background: '#f1f9f4',
          }}
        >
          <span
            aria-hidden="true"
            className="grid h-4 w-4 place-items-center rounded-full text-white"
            style={{ background: 'var(--accent)' }}
          >
            <CheckGlyph size={8} />
          </span>
          {text}
        </li>
      ))}
    </ul>
  );
}

/** Clearer stepper: darker connecting line, bigger numbers and labels. */
export function RefreshStepper({ step }: { step: number }) {
  const steps = [
    { n: 1, label: 'Choose' },
    { n: 2, label: 'Job details' },
    { n: 3, label: 'Your details' },
  ] as const;
  return (
    <ol className="mt-6 flex select-none items-center gap-1.5 sm:gap-3" aria-label="Quote progress">
      {steps.map(({ n, label }, i) => {
        const done = step > n;
        const active = step === n;
        return (
          <React.Fragment key={n}>
            {i > 0 && (
              <li
                aria-hidden="true"
                className="h-[2px] min-w-2 flex-1 rounded-full transition-colors duration-300"
                style={{ background: done || active ? 'var(--accent)' : '#cbd5e1' }}
              />
            )}
            <li className="flex shrink-0 items-center gap-1 sm:gap-2" aria-current={active ? 'step' : undefined}>
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-bold transition-all duration-200 sm:h-7 sm:w-7 sm:text-[13px]"
                style={{
                  background: active || done ? 'var(--accent)' : '#fff',
                  color: active || done ? '#fff' : '#475569',
                  border: active || done ? '2px solid var(--accent)' : '2px solid #94a3b8',
                  boxShadow: active ? '0 2px 10px rgba(15,61,46,0.28)' : 'none',
                }}
              >
                {done ? <CheckGlyph size={11} /> : n}
              </span>
              <span
                className="whitespace-nowrap text-[12px] sm:text-[14px]"
                style={{ fontWeight: active ? 700 : 500, color: active ? 'var(--accent)' : done ? '#334155' : '#64748b' }}
              >
                {label}
              </span>
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  );
}
