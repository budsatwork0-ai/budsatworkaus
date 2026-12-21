'use client';

/**
 * Services refresh v2 (flag NEXT_PUBLIC_SERVICES_REFRESH):
 * swipeable carousel for service cards, used on step 1 (service picker) and
 * step 2 (swipe across services). Only rendered when the flag is on.
 */

import React, { useEffect, useRef, useState } from 'react';
import { SERVICES_REFRESH } from './ServicesRefresh';
import { attachVerticalWheelPassthrough, readSnapPad, shouldAlignTrack, snapScrollLeft } from './carousel-scroll';

export { SERVICES_REFRESH };

export type CarouselItem = {
  key: string;
  label: string;
  icon: React.ReactNode;
  /** Existing "From $X" label from the service list (unchanged prices). */
  from?: string;
};

type Props = {
  items: CarouselItem[];
  activeKey: string;
  onChange: (key: string) => void;
  /** Render the full card(s) for a service (active slide gets the real step content). */
  renderSlide: (key: string, isActive: boolean) => React.ReactNode;
  ariaLabel: string;
  /** Show the compact service tabs + arrows above the slides (step 2). */
  showTabs?: boolean;
  className?: string;
  /**
   * 'change' (step 2): settling on a slide switches to that service.
   * 'browse' (step 1): swiping only moves the view; tapping a card selects it.
   */
  mode?: 'change' | 'browse';
  /** Slide width classes for browse mode (step 1 tiles are narrower). */
  slideClassName?: string;
  /** Step 2: the step heading is rendered above the carousel, so hide the copy inside each slide. */
  hideSlideHeadings?: boolean;
  /** v3: render only the tab row + arrows; the slides are rendered by the caller. */
  tabsOnly?: boolean;
};

const Arrow = ({ dir }: { dir: 'left' | 'right' }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === 'left' ? <path d="M15 18l-6-6 6-6" /> : <path d="M9 18l6-6-6-6" />}
  </svg>
);

export function ServiceCarousel({ items, activeKey, onChange, renderSlide, ariaLabel, showTabs = false, className = '', mode = 'change', slideClassName, hideSlideHeadings = false, tabsOnly = false }: Props) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pointerDown = useRef(false);
  const settledKey = useRef<string | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const activeKeyRef = useRef(activeKey);
  activeKeyRef.current = activeKey;
  const activeIndex = Math.max(0, items.findIndex((i) => i.key === activeKey));
  const [visibleIndex, setVisibleIndex] = useState(activeIndex);
  const browse = mode === 'browse';
  const browseRef = useRef(browse);
  browseRef.current = browse;

  const slideLeft = (track: HTMLDivElement, idx: number) => {
    const slide = track.children[idx] as HTMLElement | undefined;
    if (!slide) return 0;
    const pad = readSnapPad(track);
    if (browseRef.current) return snapScrollLeft(track, slide, pad);
    const padEndRaw = parseFloat(getComputedStyle(track).scrollPaddingRight);
    const padEnd = Number.isFinite(padEndRaw) ? padEndRaw : pad;
    const snapport = track.clientWidth - pad - padEnd;
    return Math.max(0, slide.offsetLeft - pad - (snapport - slide.clientWidth) / 2);
  };

  const scrollToIndex = (idx: number, smooth = true) => {
    const track = trackRef.current;
    if (!track) return;
    const targetKey = itemsRef.current[idx]?.key ?? null;
    const left = slideLeft(track, idx);
    if (!shouldAlignTrack({
      targetKey,
      userSettledKey: settledKey.current,
      pointerDown: pointerDown.current,
      distancePx: Math.abs(track.scrollLeft - left),
    })) {
      if (settledKey.current && settledKey.current === targetKey) settledKey.current = null;
      return;
    }
    settledKey.current = null;
    track.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' });
  };
  const scrollToIndexRef = useRef(scrollToIndex);
  scrollToIndexRef.current = scrollToIndex;

  // Keep the track aligned with the active service after a tap or dot — not after a swipe.
  useEffect(() => {
    if (browse) return;
    setVisibleIndex(activeIndex);
    scrollToIndexRef.current(activeIndex, false);
  }, [activeIndex, browse]);

  const nearestIndex = () => {
    const track = trackRef.current;
    if (!track) return activeIndex;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i++) {
      const d = Math.abs(slideLeft(track, i) - track.scrollLeft);
      if (d < bestDist) { bestDist = d; best = i; }
    }
    return best;
  };
  const nearestIndexRef = useRef(nearestIndex);
  nearestIndexRef.current = nearestIndex;

  const commitSettle = () => {
    settleTimer.current = null;
    if (pointerDown.current) return;
    const idx = nearestIndexRef.current();
    setVisibleIndex((v) => (v === idx ? v : idx));
    const item = itemsRef.current[idx];
    if (!item) return;
    settledKey.current = item.key;
    if (!browseRef.current && item.key !== activeKeyRef.current) onChangeRef.current(item.key);
  };

  const scheduleSettle = () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(commitSettle, 160);
  };
  const scheduleSettleRef = useRef(scheduleSettle);
  scheduleSettleRef.current = scheduleSettle;

  useEffect(() => {
    const endGesture = () => {
      if (!pointerDown.current) return;
      pointerDown.current = false;
      scheduleSettleRef.current();
    };
    window.addEventListener('pointerup', endGesture, true);
    window.addEventListener('pointercancel', endGesture, true);
    const track = trackRef.current;
    const detachWheel = track ? attachVerticalWheelPassthrough(track) : undefined;
    return () => {
      window.removeEventListener('pointerup', endGesture, true);
      window.removeEventListener('pointercancel', endGesture, true);
      detachWheel?.();
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, []);

  const go = (idx: number) => {
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    if (browse) { setVisibleIndex(clamped); scrollToIndex(clamped); return; }
    if (items[clamped] && items[clamped].key !== activeKey) onChange(items[clamped].key);
    else scrollToIndex(clamped);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const from = browse ? nearestIndex() : activeIndex;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(from + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(from - 1); }
  };

  return (
    <div
      className={className + ' outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40'}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      data-service-carousel=""
      data-hide-slide-headings={hideSlideHeadings ? '' : undefined}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <style>{`@media (hover: none) and (pointer: coarse) {
  [data-service-carousel] [data-refresh-tile]:active,
  [data-service-carousel] [data-scope-card]:active { transform: none; scale: none; }
}
${hideSlideHeadings ? '[data-hide-slide-headings] [data-carousel-slide] h3{display:none}[data-hide-slide-headings] [data-carousel-slide] h3+p{display:none}[data-hide-slide-headings] [data-carousel-slide] h3+p+div{margin-top:0}' : ''}`}</style>
      {showTabs && (
        <div className="mb-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous service"
            className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white text-slate-700 disabled:opacity-30 md:grid"
          >
            <Arrow dir="left" />
          </button>
          <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Services">
            {items.map((it, i) => {
              const on = it.key === activeKey;
              return (
                <button
                  key={it.key}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => go(i)}
                  className={
                    'flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors ' +
                    (on ? 'border-transparent bg-slate-900 text-white' : 'border-black/[0.08] bg-white text-slate-600 hover:text-slate-900')
                  }
                >
                  <span aria-hidden="true" className="grid h-4 w-4 place-items-center [&_svg]:h-4 [&_svg]:w-4">{it.icon}</span>
                  {it.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => go(activeIndex + 1)}
            disabled={activeIndex === items.length - 1}
            aria-label="Next service"
            className="hidden h-9 w-9 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white text-slate-700 disabled:opacity-30 md:grid"
          >
            <Arrow dir="right" />
          </button>
        </div>
      )}

      {!tabsOnly && (
      <div
        ref={trackRef}
        data-carousel-track=""
        onScroll={scheduleSettle}
        onPointerDownCapture={() => { pointerDown.current = true; }}
        className={'-mx-4 flex snap-x snap-mandatory' + (browse ? ' [&>*]:snap-start' : '') + ' gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain overscroll-y-auto px-4 pb-2 outline-none sm:-mx-6 sm:px-6 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}
        style={{ scrollPaddingInline: '16px', WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
      >
        {items.map((it, i) => {
          const isActive = browse ? true : it.key === activeKey;
          return (
            <div
              key={it.key}
              role="group"
              aria-roledescription="slide"
              aria-label={it.label + ' (' + (i + 1) + ' of ' + items.length + ')'}
              aria-hidden={isActive ? undefined : true}
              inert={!isActive}
              data-carousel-slide={it.key}
              className={
                'flex min-w-0 shrink-0 snap-center flex-col transition-opacity duration-200 ' +
                (slideClassName ?? (items.length > 1 ? 'w-[86%] sm:w-[70%] md:w-full' : 'w-full')) +
                (isActive ? '' : ' opacity-60')
              }
            >
              {renderSlide(it.key, isActive)}
            </div>
          );
        })}
      </div>

      )}

      {!tabsOnly && items.length > 1 && (
        <div className={'mt-2 flex items-center justify-center gap-1.5' + (browse ? '' : ' md:hidden')} role="tablist" aria-label="Choose a service">
          {items.map((it, i) => {
            const on = i === visibleIndex;
            return (
              <button
                key={it.key}
                type="button"
                role="tab"
                aria-selected={browse ? on : it.key === activeKey}
                aria-label={it.label}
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
      )}
    </div>
  );
}

/** Lightweight preview shown on the neighbouring slides of the step 2 carousel. */
export function ServiceSlidePreview({ item, onOpen }: { item: CarouselItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      tabIndex={-1}
      className="flex min-h-[260px] w-full flex-col items-center justify-center gap-3 rounded-[24px] border border-black/[0.06] bg-white p-6 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_36px_rgba(0,0,0,0.05)]"
    >
      <span aria-hidden="true" className="grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-700 [&_svg]:h-7 [&_svg]:w-7">
        {item.icon}
      </span>
      <span className="text-[22px] font-semibold leading-tight tracking-[-0.02em] text-slate-900">{item.label}</span>
      {item.from && <span className="text-[15px] font-medium text-slate-900">From {item.from}</span>}
    </button>
  );
}
