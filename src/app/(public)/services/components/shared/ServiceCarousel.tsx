'use client';

/**
 * Services refresh v2 (flag NEXT_PUBLIC_SERVICES_REFRESH):
 * swipeable carousel for service cards, used on step 1 (service picker) and
 * step 2 (swipe across services). Only rendered when the flag is on.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { SERVICES_REFRESH } from './ServicesRefresh';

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
  const programmatic = useRef(false);
  const activeIndex = Math.max(0, items.findIndex((i) => i.key === activeKey));
  const [visibleIndex, setVisibleIndex] = useState(activeIndex);
  const browse = mode === 'browse';

  const slideLeft = (track: HTMLDivElement, idx: number) => {
    const slide = track.children[idx] as HTMLElement | undefined;
    if (!slide) return 0;
    if (browse) return slide.offsetLeft - 32;
    return slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
  };

  const scrollToIndex = useCallback((idx: number, smooth = true) => {
    const track = trackRef.current;
    if (!track) return;
    programmatic.current = true;
    track.scrollTo({ left: slideLeft(track, idx), behavior: smooth ? 'smooth' : 'auto' });
    window.setTimeout(() => { programmatic.current = false; }, smooth ? 450 : 50);
  }, []);

  // Keep the track aligned with the active service (e.g. after tapping a tab or dot).
  useEffect(() => {
    if (browse) return;
    setVisibleIndex(activeIndex);
    const track = trackRef.current;
    if (!track) return;
    const target = slideLeft(track, activeIndex);
    if (Math.abs(track.scrollLeft - target) > 2) scrollToIndex(activeIndex, false);
  }, [activeIndex, scrollToIndex, browse]);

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

  const onScroll = () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      const idx = nearestIndex();
      setVisibleIndex(idx);
      if (!browse && !programmatic.current && items[idx] && items[idx].key !== activeKey) onChange(items[idx].key);
    }, 120);
  };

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
      className={className}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      data-service-carousel=""
      data-hide-slide-headings={hideSlideHeadings ? '' : undefined}
    >
      {hideSlideHeadings && (
        <style>{'[data-hide-slide-headings] [data-carousel-slide] h3{display:none}[data-hide-slide-headings] [data-carousel-slide] h3+p{display:none}[data-hide-slide-headings] [data-carousel-slide] h3+p+div{margin-top:0}'}</style>
      )}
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
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        tabIndex={0}
        className={'-mx-4 flex snap-x snap-mandatory' + (browse ? ' scroll-pl-8 [&>*]:snap-start' : '') + ' gap-3 overflow-x-auto overscroll-x-contain px-4 pb-2 outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'}
        style={{ scrollPaddingInline: '16px', WebkitOverflowScrolling: 'touch' }}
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
