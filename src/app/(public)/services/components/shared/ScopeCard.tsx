'use client';

import React from 'react';
import { cls, fmtAUD, fmtHrMin, titleCase } from '../../utils/formatting';
import { hourlyRate } from '../../lib/pricing/engine';
import { computeScopeCardState } from '../../lib/scope-card-state';
import { PREMIUM_UI, PREMIUM_FONT, SIMPLE_SERVICE_CARDS, MENU_SERVICE_CARDS, CARD_PHOTOS, CARD_LINES, ALL_CARDS_SHELL, CARD_ICONS } from './simple-cards';
import { calculateServicePrice } from '../../lib/estimation';
import { glassCard } from './UIComponents';
import { SERVICES_REFRESH } from './ServicesRefresh';

/** SERVICES_REFRESH: the 300x400 card photos look soft on phones; use the existing full-size versions (1200x1600). */
const REFRESH_SERVICE_PHOTOS: Record<string, string> = {
  windows: '/images/window-clean-after-hd.webp',
  cleaning: '/images/services/home-cleaning.webp',
  yard: '/images/services/yard-garden.webp',
  dump: '/images/services/dump-runs.webp',
  auto: '/images/services/car-detailing.webp',
  laundry_sneakers: '/images/services/laundry-sneakers.webp',
};
/** v6 (SERVICES_REFRESH): a photo that matches each individual card, instead of one photo per service group. */
const REFRESH_SCOPE_PHOTOS: Record<string, string> = {
  bin_cleans: '/images/services/bin-cleans.webp',
  dump_delivery: '/images/services/delivery.webp',
  dump_transport: '/images/services/transport-haul.webp',
  laundry: '/images/services/laundry.webp',
  sneaker_care: '/images/services/laundry-sneakers.webp',
};
const HD_CARD_PHOTOS: Record<string, string> = {
  '/images/window-clean-after.webp': '/images/window-clean-after-hd.webp',
  '/images/window-clean-before.webp': '/images/window-clean-before-hd.webp',
};
import { ChecklistSection } from './ChecklistSection';
import { SimpleServiceCalc, SCCycle } from './SimpleCalc';
import { calcDeliveryQuote, calcTransportQuote } from '../../lib/pricing/transport';
import { DEFAULT_DUMP_DELIVERY, DEFAULT_DUMP_TRANSPORT } from '../../lib/pricing/constants';
import type { DeliverySelection, TransportSelection } from '../../types';
import { ServiceDetailRouter } from './ServiceDetailRouter';
import { type ScopeCardProps, scopeCardPropsAreEqual } from './ScopeCard.types';

export const ScopeCard = React.memo(function ScopeCard({
  S,
  sc,
  isActive,
  onSelect,
  onAdd,
  hookText,
  className = '',
  shellTabIndex = 0,
  activeServiceId,
  setActiveServiceId,
  set,
  setMany,
  setHasInteractedStep2,
  openChecklists,
  setOpenChecklists,
  notifyDelta,
  conditionMult,
  carSelector,
  routeSlot,
  laundrySlot,
}: ScopeCardProps) {
  const {
    showSheet, minutes, recommended, hourlyRateDisplay, hourlyHours,
    isHourlyCard, isCleaningWizardCard, isCommercialNicheCard,
    labelId, hookId, isCarCleaning, isCleaning,
    isDumpRunsCard, isDeliveryCard, isTransportCard, isLaundryCard, isSneakerCareCard,
    isBinCleans, isConfigOpen,
    visibleInclusions, hiddenInclusions, moreCount, shouldShowHidden, inclusionMinClass,
  } = computeScopeCardState(S, sc, activeServiceId, conditionMult, openChecklists);

  // v4 (SERVICES_REFRESH): every card shows the full Window Cleaning style layout straight away,
  // so nobody has to tap a card to open its options.
  const cardActive = SERVICES_REFRESH ? true : isActive;
  // v5 (SERVICES_REFRESH): Window Cleaning style calculator for every other card (null = keep the existing panel).
  const simpleCalc = SERVICES_REFRESH
    ? SimpleServiceCalc({ S, set, setMany, scopeKey: sc.key, carSelector, isSneakerTurnaroundAvailable: laundrySlot.isTurnaroundAvailable })
    : null;
  const configOpen = SERVICES_REFRESH ? true : isConfigOpen;

  return (
    <div
      key={sc.key}
      data-scope-card={sc.key}
      role="button"
      tabIndex={shellTabIndex}
      aria-pressed={cardActive ? 'true' : 'false'}
      aria-labelledby={labelId}
      style={PREMIUM_UI ? { fontFamily: PREMIUM_FONT } : undefined}
      aria-describedby={hookId}
      className={cls(
        PREMIUM_UI
          ? cls('rounded-[24px] p-4 cursor-pointer select-none bg-white border transition-all duration-300 ease-out active:scale-[0.98]',
              cardActive ? 'border-emerald-500/50 shadow-[0_2px_4px_rgba(0,0,0,0.03),0_20px_50px_rgba(16,94,60,0.10)]' : 'border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_36px_rgba(0,0,0,0.05)]')
          : glassCard(cardActive),
        'group relative overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 transition-all active:scale-[0.99]',
        PREMIUM_UI ? '' : configOpen
          ? 'shadow-[0_20px_60px_rgba(2,6,23,0.18)] z-10'
          : 'hover:shadow-[0_16px_40px_rgba(2,6,23,0.10)] hover:ring-emerald-200/70',
        PREMIUM_UI && !cardActive ? 'hover:shadow-[0_2px_4px_rgba(0,0,0,0.03),0_18px_44px_rgba(0,0,0,0.08)]' : '',
        'flex flex-col h-full min-w-0',
        className
      )}
      onClick={(e) => {
        const target = e.target as HTMLElement | null;
        if (target && target.closest('[data-card-interactive="true"]')) return;
        if (S.scope !== sc.key) onSelect(sc.key);
        setHasInteractedStep2(true);
        if (S.service !== 'yard' && !SERVICES_REFRESH) setActiveServiceId((curr) => (curr === sc.key ? null : sc.key));
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const target = e.target as HTMLElement | null;
          if (target && target.closest('[data-card-interactive="true"]')) return;
          e.preventDefault();
          if (S.scope !== sc.key) onSelect(sc.key);
          setHasInteractedStep2(true);
          if (S.service !== 'yard' && !SERVICES_REFRESH) setActiveServiceId((curr) => (curr === sc.key ? null : sc.key));
        }
      }}
    >
      {MENU_SERVICE_CARDS && (() => {
        // Commercial Cleaning: the merged card's key is the current business type, so match it by groupWrap.
        const photo = (SERVICES_REFRESH && sc.groupWrap ? '/images/services/commercial-cleaning.webp' : undefined) || (SERVICES_REFRESH ? REFRESH_SCOPE_PHOTOS[sc.key] : undefined) || sc.groupPhoto || (sc.groupLine ? undefined : CARD_PHOTOS[sc.key]) || (SERVICES_REFRESH ? REFRESH_SERVICE_PHOTOS[S.service] : undefined);
        const line = sc.groupLine || CARD_LINES[sc.key] || (sc.desc ? String(sc.desc).split('.')[0] : '');
        let price = 0;
        if (typeof sc.groupFrom === 'number') price = sc.groupFrom;
        else { try { price = calculateServicePrice(sc.key, S).price; } catch { price = 0; } }
        // v6: Bin Cleans "From" = the existing price of 1 general waste bin (one-off), matching the card's starting quote.
        if (SERVICES_REFRESH && sc.key === 'bin_cleans') {
          try {
            const oneBin = calculateServicePrice('bin_cleans', { ...S, paramsByService: { ...S.paramsByService, dump: { redBins: 1, yellowBins: 0, greenBins: 0, kitchenBins: 0, redBinFreq: 0, yellowBinFreq: 0, greenBinFreq: 0, binPlan: 0 } } } as typeof S).price;
            if (oneBin > 0) price = oneBin;
          } catch { /* keep existing price */ }
        }
        // v5: Delivery / Transport "From" uses the cheapest quote from the existing delivery/transport quote engine.
        if (SERVICES_REFRESH && (sc.key === 'dump_delivery' || sc.key === 'dump_transport')) {
          try {
            const q = sc.key === 'dump_delivery'
              ? calcDeliveryQuote({ ...DEFAULT_DUMP_DELIVERY, itemType: null, extraStops: 0 } as DeliverySelection, 0)
              : calcTransportQuote({ ...DEFAULT_DUMP_TRANSPORT, loadSize: 'bags', stairs: 'none', helpers: 1 } as TransportSelection, 0);
            if (!q.isCustomQuote && q.total > 0) price = q.total;
          } catch { /* keep existing price */ }
        }
        const time = isHourlyCard
          ? `~${hourlyHours ?? 3}h`
          : hourlyRateDisplay
          ? hourlyRateDisplay
          : minutes > 0
          ? `~${fmtHrMin(minutes)}`
          : '';
        const meta = [sc.groupPriceLabel ? sc.groupPriceLabel : price > 0 ? `From ${fmtAUD(price)}` : '', sc.groupLine ? '' : time].filter(Boolean).join(' · ');
        return (
          <div className="-mx-4 -mt-4 mb-3">
            <div className={cls("relative w-full overflow-hidden", ALL_CARDS_SHELL && !photo ? "bg-gradient-to-br from-emerald-50/80 to-slate-50" : "bg-gradient-to-br from-emerald-50 to-emerald-100", PREMIUM_UI ? (ALL_CARDS_SHELL && !photo ? "h-36 rounded-t-[24px]" : "h-48 rounded-t-[24px]") : "h-32")}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={SERVICES_REFRESH ? (HD_CARD_PHOTOS[photo] ?? photo) : photo}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={SERVICES_REFRESH ? 'h-full w-full object-cover object-[50%_45%]' : 'h-full w-full object-cover'}
                />
              ) : (
ALL_CARDS_SHELL ? (
                <div className="flex h-full w-full items-center justify-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-white/80 text-emerald-700 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                    <CardIcon name={CARD_ICONS[sc.key] || CARD_ICONS[S.service] || 'home'} />
                  </div>
                </div>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-emerald-700/70">
                  <svg aria-hidden width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z" />
                    <path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
                  </svg>
                </div>
              )
              )}
              {!SERVICES_REFRESH && <button
                type="button"
                data-card-interactive="true"
                aria-label={cardActive ? `Add ${sc.label} to quote` : `Choose ${sc.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setHasInteractedStep2(true);
                  if (cardActive) { onAdd(sc.key); return; }
                  if (S.scope !== sc.key) onSelect(sc.key);
                  if (S.service !== 'yard') setActiveServiceId(sc.key);
                }}
                className={cls(
                  PREMIUM_UI
                    ? 'absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-xl transition-all duration-300 active:scale-90 shadow-[0_4px_14px_rgba(0,0,0,0.12)]'
                    : 'absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-colors',
                  cardActive ? (PREMIUM_UI ? 'bg-emerald-600 text-white scale-105' : 'bg-emerald-600 text-white') : (PREMIUM_UI ? 'bg-white/85 text-slate-900' : 'bg-white text-emerald-700')
                )}
              >
                <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                  {cardActive ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M12 5v14M5 12h14" />}
                </svg>
              </button>}
            </div>
            <div className={PREMIUM_UI ? "px-5 pt-5" : "px-4 pt-3"}>
              <div id={labelId} className={PREMIUM_UI ? "text-[22px] font-semibold leading-tight tracking-[-0.02em] text-slate-900" : "text-lg font-bold leading-tight tracking-tight text-slate-900"}>
                {titleCase(sc.label)}
              </div>
              {!!line && <p id={hookId} className={PREMIUM_UI ? (SERVICES_REFRESH ? "mt-1 text-[15px] text-slate-500" : "mt-1 text-[15px] text-slate-500 line-clamp-1") : "mt-0.5 text-sm text-slate-600 line-clamp-1"}>{line}</p>}
              {!!meta && (
                <p className={PREMIUM_UI ? "mt-2 text-[15px] font-medium text-slate-900" : "mt-1.5 text-sm font-semibold text-emerald-800"} style={{ fontVariantNumeric: 'tabular-nums' }}>{meta}</p>
              )}
              {SERVICES_REFRESH && sc.groupWrap && Array.isArray(sc.groupVariants) && sc.groupVariants.length > 1 && (
                <div data-card-interactive="true" className="mt-3" onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
                  <SCCycle label="Business type" options={sc.groupVariants.map((v: { key: string; label: string }) => ({ key: v.key, label: v.label }))} value={sc.key} onChange={(k: string) => { if (k === sc.key) return; onSelect(k); setActiveServiceId(k); }} />
                </div>
              )}
              {cardActive && !(SERVICES_REFRESH && sc.groupWrap) && Array.isArray(sc.groupVariants) && sc.groupVariants.length > 1 && (
                <div data-card-interactive="true" className={sc.groupWrap ? "mt-4 flex flex-wrap gap-2" : PREMIUM_UI ? "mt-4 flex rounded-full bg-slate-100 p-1" : "mt-3 flex flex-wrap gap-2"} role="radiogroup" aria-label="Choose an option">
                  {sc.groupVariants.map((v: { key: string; label: string }) => (
                    <button
                      key={v.key}
                      type="button"
                      role="radio"
                      aria-checked={sc.key === v.key}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (v.key === sc.key) return;
                        onSelect(v.key);
                        setActiveServiceId(v.key);
                      }}
                      className={cls(
                        sc.groupWrap ? 'rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-200' : PREMIUM_UI ? 'flex-1 rounded-full px-2 py-2 text-[13px] font-medium transition-all duration-200' : 'rounded-xl px-3 py-2 text-sm font-semibold',
                        sc.groupWrap
                          ? (sc.key === v.key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600')
                          : PREMIUM_UI
                          ? (sc.key === v.key ? 'bg-white text-slate-900 shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-slate-500')
                          : (sc.key === v.key ? 'bg-emerald-600 text-white' : 'bg-white text-[#0F3F33] border border-emerald-100')
                      )}
                    >
                      {SERVICES_REFRESH && v.label === 'Move in / out' ? 'Moving' : v.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Header */}
      {!MENU_SERVICE_CARDS && <div className="flex items-baseline gap-2 min-w-0">
        <svg
          aria-hidden
          width="16"
          height="16"
          viewBox="0 0 24 24"
          className="mt-0.5 text-slate-700 shrink-0"
        >
          <path
            d="M4 10h16M4 14h16M6 6h12M6 18h12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        <div className="min-w-0 flex-1">
          <div
            id={labelId}
            className="text-lg md:text-xl font-semibold leading-tight tracking-tight text-slate-900 truncate"
          >
            {titleCase(sc.label)}
          </div>
          {!!hookText && !SIMPLE_SERVICE_CARDS && (
            <p
              id={hookId}
              className="mt-1 text-[11px] text-slate-600 line-clamp-2 min-h-[28px]"
            >
              {hookText}
            </p>
          )}
        </div>

        {recommended && !SIMPLE_SERVICE_CARDS && (
          <span className="ml-1 inline-flex items-center rounded-md bg-emerald-600/10 text-emerald-800 px-2 py-0.5 text-[10px] font-medium">
            Most booked
          </span>
        )}

        {(cardActive || SIMPLE_SERVICE_CARDS) && S.service !== 'laundry_sneakers' && (
          <div className="flex flex-col items-end gap-1 shrink-0" aria-live="polite">
            <span
              className="rounded-full border border-slate-200 bg-white/80 px-2 py-0.5 text-[10px] md:text-[11px] text-slate-600"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {isHourlyCard
                ? `~${hourlyHours ?? 3}h`
                : hourlyRateDisplay
                ? hourlyRateDisplay
                : minutes > 0
                ? `~${fmtHrMin(minutes)}`
                : '—'}
            </span>
            {!isHourlyCard && hourlyHours != null && (
              <span className="text-[10px] text-slate-600">
                {hourlyHours}h · {fmtAUD(hourlyHours * hourlyRate(S.context, 'cleaning', 'hourly', S.commercialCleaningType))}
              </span>
            )}
          </div>
        )}
        {/* Expand affordance — text label + chevron, hidden for yard */}
        {S.service !== 'yard' && (
          <span className="shrink-0 self-center flex items-center gap-1">
            {!configOpen && !SIMPLE_SERVICE_CARDS && (
              <span className="hidden sm:inline text-[11px] font-medium text-emerald-700 group-hover:text-emerald-800 transition-colors whitespace-nowrap">
                View full checklist
              </span>
            )}
            <svg
              aria-hidden
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cls(
                'shrink-0 transition-all duration-200',
                configOpen
                  ? 'rotate-90 text-emerald-600'
                  : 'text-emerald-600 group-hover:translate-x-0.5'
              )}
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </span>
        )}
      </div>}

      {!simpleCalc && <ChecklistSection
        isHourlyCard={isHourlyCard}
        inclusionMinClass={inclusionMinClass}
        visibleInclusions={visibleInclusions}
        moreCount={moreCount}
        shouldShowHidden={shouldShowHidden}
        showSheet={showSheet}
        isCarCleaning={isCarCleaning}
        isCleaning={isCleaning}
        hiddenInclusions={hiddenInclusions}
        isCleaningWizardCard={isCleaningWizardCard}
        isActive={cardActive}
        isCommercialNicheCard={isCommercialNicheCard}
        scopeKey={sc.key}
        setOpenChecklists={setOpenChecklists}
        S={S}
        set={set}
        isConfigOpen={configOpen}
      />}

      {/* CTA row */}
      <div className={cls(SERVICES_REFRESH ? '' : 'mt-auto', 'pt-1.5 flex flex-col gap-3')}>
        {simpleCalc ?? <ServiceDetailRouter
          S={S}
          set={set}
          setMany={setMany}
          notifyDelta={notifyDelta}
          isActive={cardActive}
          isLaundryCard={isLaundryCard}
          isSneakerCareCard={isSneakerCareCard}
          isDumpRunsCard={isDumpRunsCard}
          isDeliveryCard={isDeliveryCard}
          isTransportCard={isTransportCard}
          isBinCleans={isBinCleans}
          isConfigOpen={configOpen}
          scopeKey={sc.key}
          laundrySlot={laundrySlot}
          carSelector={carSelector}
          routeSlot={routeSlot}
        />}
        {(!MENU_SERVICE_CARDS || cardActive) && <div className={cls('flex items-center justify-between flex-wrap gap-2', MENU_SERVICE_CARDS ? '' : 'pt-2.5 mt-1 border-t border-black/[0.06]')}>
          {!SIMPLE_SERVICE_CARDS && (
            <div className="text-[11px] text-slate-500">
              Builds a clear to-do list for our techs and your peace of mind.
            </div>
          )}
          {S.service !== 'yard' && (
            <button
              type="button"
              data-card-interactive="true"
              onClick={(e) => {
                e.stopPropagation();
                onAdd(sc.key);
              }}
              className={PREMIUM_UI ? 'ml-auto h-10 px-6 rounded-full bg-slate-900 text-white text-sm font-medium transition-transform active:scale-[0.97]' : cls(SIMPLE_SERVICE_CARDS ? 'w-full h-11 text-base font-semibold' : 'text-sm px-4 py-2', 'rounded-2xl text-white shadow-[0_8px_20px_rgba(20,83,45,0.2)]')}
              style={PREMIUM_UI ? undefined : { background: 'var(--accent)' }}
            >
              {MENU_SERVICE_CARDS ? 'Continue' : 'Add to quote'}
            </button>
          )}
        </div>}
      </div>
    </div>
  );
}, scopeCardPropsAreEqual);

const ICON_PATHS: Record<string, string[]> = {
  home: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M10 20v-6h4v6'],
  box: ['M3 7l9-4 9 4-9 4-9-4z', 'M3 7v10l9 4 9-4V7', 'M12 11v10'],
  building: ['M4 21V5l8-2v18', 'M12 8h8v13', 'M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2', 'M2 21h20'],
  leaf: ['M5 19c0-8 6-14 15-14 0 9-6 15-14 15', 'M5 19l7-7'],
  drop: ['M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z'],
  truck: ['M2 6h11v10H2z', 'M13 10h4l3 3v3h-7', 'M6 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z'],
  bin: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
  car: ['M3 16v-4l2-5h14l2 5v4', 'M3 16h18', 'M7 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z'],
  shirt: ['M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9L6 10 3 7z'],
  shoe: ['M3 17v-6l5-1 3 3 7 1a3 3 0 013 3H3z', 'M3 20h18'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z'],
};
function CardIcon({ name }: { name: string }) {
  const paths = ICON_PATHS[name] || ICON_PATHS.home;
  return (
    <svg aria-hidden width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
