'use client';

/**
 * Services refresh v3 (flag NEXT_PUBLIC_SERVICES_REFRESH):
 * puts a vertical stack of cards into one horizontal swipe row
 * (scroll-snap, peek of the next card, dots, arrow keys and arrow buttons).
 * Only rendered when the flag is on.
 *
 * Swipes are native overflow + scroll-snap. scrollTo runs only for taps,
 * dots, arrows, and an external align — never to "correct" a swipe the
 * browser just snapped, which is what makes iOS Safari jump.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { attachVerticalWheelPassthrough, endSnapPad, readSnapPad, shouldAlignTrack, snapScrollLeft } from './carousel-scroll';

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
  onSettle?: (key: string, index: number, trigger: 'swipe' | 'tap') => void;
  /** Scroll so the start of this slide lines up (used to re-show the card row after a service switch). */
  alignKey?: string;
  /** Bumps when a jump pill asks to re-align even if alignKey did not change. */
  alignNonce?: number;
  /** Negative horizontal margin classes so the row can bleed to the screen edge. */
  trackClassName?: string;
  dotsLabel?: string;
  /** v4: let each slide keep its own height instead of stretching to the tallest card. */
  naturalHeight?: boolean;
  /** Optional controls on the same row as the desktop arrows (e.g. service jump pills). */
  toolbarStart?: React.ReactNode;
};

const COARSE_PRESS_CSS = `
@media (hover: none) and (pointer: coarse) {
  [data-card-carousel] [data-scope-card]:active,
  [data-card-carousel] [data-refresh-tile]:active {
    transform: none;
    scale: none;
  }
}
`;

/**
 * Tap and keyboard focus select a slide. A swipe (finger movement) does not:
 * selection then comes from the row settling, so the track is not restolen
 * mid-gesture.
 */
export function CarouselTapTarget({
  enabled,
  onTap,
  className,
  children,
}: {
  enabled: boolean;
  onTap: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const fromPointer = useRef(false);

  return (
    <div
      className={className}
      onPointerDown={(e) => {
        if (!enabled) return;
        fromPointer.current = true;
        start.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={(e) => {
        if (!enabled) return;
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        if (Math.abs(e.clientX - origin.x) <= 10 && Math.abs(e.clientY - origin.y) <= 10) onTap();
      }}
      onPointerCancel={() => { start.current = null; }}
      onFocusCapture={() => {
        if (!enabled) return;
        if (fromPointer.current) {
          fromPointer.current = false;
          return;
        }
        onTap();
      }}
    >
      {children}
    </div>
  );
}

export function CardCarousel({
  slides,
  ariaLabel,
  focusKey,
  slideClassName = 'w-[86%] sm:w-[60%] md:w-[46%] lg:w-[44%]',
  className = '',
  showArrows = true,
  onSettle,
  alignKey,
  alignNonce = 0,
  trackClassName = '-mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0',
  dotsLabel,
  naturalHeight = false,
  toolbarStart,
}: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerDown = useRef(false);
  /** True when the next settle comes from a tap, dot, arrow, or programmatic align. */
  const programmaticNav = useRef(false);
  /** Slide the user just snapped to. The align effect must not scrollTo it. */
  const settledKey = useRef<string | null>(null);
  const slidesRef = useRef(slides);
  slidesRef.current = slides;
  const onSettleRef = useRef(onSettle);
  onSettleRef.current = onSettle;
  const [visible, setVisible] = useState(0);
  const [trailPad, setTrailPad] = useState(0);
  const count = slides.length;

  const scrollToIndex = (idx: number, smooth = true) => {
    const track = trackRef.current;
    const slide = track?.querySelectorAll<HTMLElement>('[data-card-slide]')[idx];
    if (!track || !slide) return;
    const targetKey = slidesRef.current[idx]?.key ?? null;
    const left = snapScrollLeft(track, slide);
    const distancePx = Math.abs(track.scrollLeft - left);
    if (!shouldAlignTrack({
      targetKey,
      userSettledKey: settledKey.current,
      pointerDown: pointerDown.current,
      distancePx,
    })) {
      if (settledKey.current && settledKey.current === targetKey) settledKey.current = null;
      return;
    }
    settledKey.current = null;
    programmaticNav.current = true;
    track.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  };
  const scrollToIndexRef = useRef(scrollToIndex);
  scrollToIndexRef.current = scrollToIndex;

  const nearestIndex = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const pad = readSnapPad(track);
    let best = 0;
    let bestDist = Infinity;
    const slideEls = track.querySelectorAll<HTMLElement>('[data-card-slide]');
    for (let i = 0; i < slideEls.length; i++) {
      const slide = slideEls[i];
      const d = Math.abs(snapScrollLeft(track, slide, pad) - track.scrollLeft);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  };

  const commitSettle = () => {
    settleTimer.current = null;
    if (pointerDown.current) return;
    const idx = nearestIndex();
    setVisible((v) => (v === idx ? v : idx));
    const key = slidesRef.current[idx]?.key;
    if (!key) return;
    settledKey.current = key;
    const trigger = programmaticNav.current ? 'tap' : 'swipe';
    programmaticNav.current = false;
    onSettleRef.current?.(key, idx, trigger);
  };

  const scheduleSettle = () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(commitSettle, 160);
  };
  const scheduleSettleRef = useRef(scheduleSettle);
  scheduleSettleRef.current = scheduleSettle;

  const focusIndex = focusKey ? slides.findIndex((s) => s.key === focusKey) : -1;
  const alignIndex = alignKey ? slides.findIndex((s) => s.key === alignKey) : -1;
  const alignNonceRef = useRef(alignNonce);
  useEffect(() => {
    const idx = alignIndex >= 0 ? alignIndex : focusIndex;
    if (idx < 0) return;
    setVisible(idx);
    const nonceChanged = alignNonceRef.current !== alignNonce;
    alignNonceRef.current = alignNonce;
    if (nonceChanged) settledKey.current = null;
    const landedByUser = !nonceChanged && settledKey.current != null && settledKey.current === slidesRef.current[idx]?.key;
    scrollToIndexRef.current(idx, false);
    // Layout can be one frame late on mount. Never schedule that follow-up for a
    // slide the user just snapped to — a late scrollTo is the iOS snap jump.
    if (landedByUser) return;
    const raf = requestAnimationFrame(() => scrollToIndexRef.current(idx, false));
    return () => cancelAnimationFrame(raf);
  }, [focusIndex, alignIndex, alignNonce]);

  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const slideEls = track.querySelectorAll<HTMLElement>('[data-card-slide]');
      const last = slideEls[slideEls.length - 1];
      if (!last) return;
      const next = endSnapPad(track, last);
      setTrailPad((prev) => (Math.abs(prev - next) > 1 ? next : prev));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [count]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    return attachVerticalWheelPassthrough(track);
  }, []);

  useEffect(() => {
    const endGesture = () => {
      if (!pointerDown.current) return;
      pointerDown.current = false;
      scheduleSettleRef.current();
    };
    window.addEventListener('pointerup', endGesture, true);
    window.addEventListener('pointercancel', endGesture, true);
    return () => {
      window.removeEventListener('pointerup', endGesture, true);
      window.removeEventListener('pointercancel', endGesture, true);
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, []);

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
    <div
      className={className + ' outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40'}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      data-card-carousel=""
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <style>{COARSE_PRESS_CSS}</style>
      {(toolbarStart || showArrows) && (
        <div className={toolbarStart ? 'mb-2 flex items-center gap-2' : 'mb-2 hidden items-center justify-end gap-2 md:flex'}>
          {toolbarStart ? <div className="min-w-0 flex-1">{toolbarStart}</div> : <div className="min-w-0 flex-1" />}
          {showArrows && (
            <div className="hidden shrink-0 gap-2 md:flex">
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
        </div>
      )}
      <div
        ref={trackRef}
        data-carousel-track=""
        onScroll={scheduleSettle}
        onPointerDownCapture={() => { pointerDown.current = true; }}
        className={[trackClassName, 'relative flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain overscroll-y-auto [overflow-anchor:none] pb-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>[data-card-slide]]:snap-start', naturalHeight ? 'items-start' : ''].join(' ')}
        style={{ scrollPaddingInline: '16px', WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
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
        {trailPad > 0 && (
          <div aria-hidden="true" data-carousel-trail="" className="shrink-0 snap-none" style={{ width: trailPad }} />
        )}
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
