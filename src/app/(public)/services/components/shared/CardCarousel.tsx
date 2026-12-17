'use client';

/**
 * Services refresh v3 (flag NEXT_PUBLIC_SERVICES_REFRESH):
 * puts a vertical stack of cards into one horizontal swipe row
 * (scroll-snap, peek of the next card, dots, arrow keys and arrow buttons).
 * Only rendered when the flag is on.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === 'left' ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
  </svg>
);

export type CardSlide = { key: string; label: string; node: React.ReactNode };

type Props = {
  slides: CardSlide[];
  ariaLabel: string;
  /** Slide the row should start on / follow (e.g. the selected card). */
  focusKey?: string;
  /** Slide width classes. */
  slideClassName?: string;
  className?: string;
  /** Show round arrow buttons above the row on md+ screens. */
  showArrows?: boolean;
  /** Called when the row settles on a slide (used to switch service from a preview slide). */
  onSettle?: (key: string, index: number) => void;
  /** Scroll so the start of this slide lines up (used to re-show the card row after a service switch). */
  alignKey?: string;
  /** Negative horizontal margin classes so the row can bleed to the screen edge. */
  trackClassName?: string;
  dotsLabel?: string;
  /** v4: let each slide keep its own height instead of stretching to the tallest card. */
  naturalHeight?: boolean;
};

export function CardCarousel({
  slides,
  ariaLabel,
  focusKey,
  slideClassName = 'w-[86%] sm:w-[60%] md:w-[46%] lg:w-[44%]',
  className = '',
  showArrows = true,
  onSettle,
  alignKey,
  trackClassName = '-mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0',
  dotsLabel,
  naturalHeight = false,
}: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visible, setVisible] = useState(0);
  const count = slides.length;

  const slideLeft = (track: HTMLDivElement, idx: number) => {
    const slide = track.children[idx] as HTMLElement | undefined;
    if (!slide) return 0;
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    return Math.max(0, slide.offsetLeft - pad);
  };

  const scrollToIndex = useCallback((idx: number, smooth = true) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: slideLeft(track, idx), behavior: smooth ? 'smooth' : 'auto' });
  }, []);

  const nearestIndex = () => {
    const track = trackRef.current;
    if (!track) return 0;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i++) {
      const d = Math.abs(slideLeft(track, i) - track.scrollLeft);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  };

  const focusIndex = focusKey ? slides.findIndex((s) => s.key === focusKey) : -1;
  const alignIndex = alignKey ? slides.findIndex((s) => s.key === alignKey) : -1;
  useEffect(() => {
    const idx = alignIndex >= 0 ? alignIndex : focusIndex;
    if (idx < 0) return;
    setVisible(idx);
    scrollToIndex(idx, false);
    const t = window.setTimeout(() => scrollToIndex(idx, false), 120);
    return () => window.clearTimeout(t);
  }, [focusIndex, alignIndex, scrollToIndex]);

  const onScroll = () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const idx = nearestIndex();
      setVisible(idx);
      if (onSettle && slides[idx]) onSettle(slides[idx].key, idx);
    }, 140);
  };

  const go = (idx: number) => {
    const clamped = Math.max(0, Math.min(count - 1, idx));
    setVisible(clamped);
    scrollToIndex(clamped);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(nearestIndex() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(nearestIndex() - 1); }
  };

  if (count <= 1 && !onSettle) return <div className={className}>{slides.map((s) => <React.Fragment key={s.key}>{s.node}</React.Fragment>)}</div>;

  return (
    <div className={className} role="region" aria-roledescription="carousel" aria-label={ariaLabel} data-card-carousel="">
      {showArrows && (
        <div className="mb-2 hidden justify-end gap-2 md:flex">
          <button
            type="button"
            onClick={() => go(visible - 1)}
            disabled={visible === 0}
            aria-label="Previous card"
            className="grid h-9 w-9 place-items-center rounded-full border border-black/[0.08] bg-white text-slate-700 disabled:opacity-30"
          >
            <Arrow dir="left" />
          </button>
          <button
            type="button"
            onClick={() => go(visible + 1)}
            disabled={visible === count - 1}
            aria-label="Next card"
            className="grid h-9 w-9 place-items-center rounded-full border border-black/[0.08] bg-white text-slate-700 disabled:opacity-30"
          >
            <Arrow dir="right" />
          </button>
        </div>
      )}
      <div
        ref={trackRef}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        tabIndex={0}
        className={[trackClassName, 'relative flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain [overflow-anchor:none] pb-2 outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:snap-start', naturalHeight ? 'items-start' : ''].join(' ')}
        style={{ scrollPaddingInline: '16px', WebkitOverflowScrolling: 'touch' }}
      >
        {slides.map((s, i) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={s.label + ' (' + (i + 1) + ' of ' + count + ')'}
            data-card-slide={s.key}
            className={'flex min-w-0 shrink-0 flex-col ' + slideClassName + (naturalHeight ? '' : ' [&>*]:h-full')}
          >
            {s.node}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-center gap-1.5" role="tablist" aria-label={dotsLabel ?? ariaLabel}>
        {slides.map((s, i) => {
          const on = i === visible;
          return (
            <button
              key={s.key}
              type="button"
              role="tab"
              aria-selected={on}
              aria-label={s.label}
              onClick={() => go(i)}
              className="grid h-6 place-items-center px-0.5"
            >
              <span
                className="block h-2 rounded-full transition-all duration-200"
                style={{ width: on ? 20 : 8, background: on ? 'var(--accent)' : '#cbd5e1' }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
