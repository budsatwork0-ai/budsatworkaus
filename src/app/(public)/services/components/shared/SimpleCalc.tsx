'use client';

/**
 * Services refresh v5 (flag NEXT_PUBLIC_SERVICES_REFRESH only):
 * the Window Cleaning calculator look (segmented pill, divider stepper rows, clean footer)
 * shared by every other service card. Prices always come from the existing pricing code;
 * nothing here sets or changes a price.
 */

import React, { useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { PRICING_DEC_2026, AUTO_MONTHLY_DESCRIPTION, AUTO_MONTHLY_INCLUSIONS } from '@/lib/services-core/constants';
import RegoLookupAssistant from '@/app/ui/car/RegoLookupAssistant';
import type { useCarModelSelector } from '@/app/ui/car/useCarModelSelector';
import type { CommercialCleaningType, CommFrequency, DeliverySelection, DumpRunSelection, LaundryPerLoadAddOn, LaundryPerOrderAddOn, SneakerTurnaround, TransportSelection, WizardState } from '../../types';
import { calculateServicePrice, cleaningAddonsForScope } from '../../lib/estimation';
import { calcDeliveryQuote, calcTransportQuote, DELIVERY_PRICING, TRANSPORT_PRICING } from '../../lib/pricing/transport';
import { CLEANING_SIZE_PRESETS, deriveCleaningState } from '../../lib/service-helpers';
import { COMM_PRESETS } from '../../lib/service-data';
import {
  DEFAULT_DUMP_DELIVERY,
  DEFAULT_DUMP_RUN,
  DEFAULT_DUMP_TRANSPORT,
  LAUNDRY_PER_LOAD_ADDONS,
  LAUNDRY_PER_ORDER_ADDONS,
  SNEAKER_MULTI_PRICING,
  SNEAKER_TURNAROUND_META,
} from '../../lib/pricing/constants';

type SetFn = <K extends keyof WizardState>(key: K, value: WizardState[K]) => void;
const money = (n: number) => '$' + n.toLocaleString('en-AU', { maximumFractionDigits: 2 });
const stop = (e: React.SyntheticEvent) => e.stopPropagation();

/* ---------- building blocks (same classes as HomeWindowCalculator) ---------- */

export function SCSegment<T extends string | number>({ options, value, onChange, label }: { options: { key: T; label: string; disabled?: boolean }[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid rounded-full bg-slate-100 p-1" style={{ gridTemplateColumns: 'repeat(' + options.length + ', minmax(0, 1fr))' }}>
      {options.map((o) => (
        <button
          key={String(o.key)}
          type="button"
          role="radio"
          aria-checked={value === o.key}
          disabled={o.disabled}
          onClick={() => onChange(o.key)}
          className={'rounded-full px-1 py-2 text-[14px] font-medium leading-tight transition-all duration-200 disabled:opacity-40 ' + (value === o.key ? 'bg-white text-slate-900 shadow-[0_1px_3px_rgba(0,0,0,0.12)]' : 'text-slate-500')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const ROW = 'flex items-center justify-between gap-3 py-3 border-b border-black/[0.06] last:border-0';
const CIRCLE = 'h-9 w-9 shrink-0 rounded-full border border-black/10 text-lg text-slate-900 transition active:scale-90 active:bg-slate-100 disabled:opacity-30';

function RowText({ label, hint }: { label: string; hint?: string }) {
  return (
    <p className="min-w-0 leading-tight">
      <span className="block text-[16px] font-medium text-slate-900 tracking-[-0.01em]">{label}</span>
      {!!hint && <span className="text-[13px] text-slate-500">{hint}</span>}
    </p>
  );
}

export function SCStepper({ label, hint, value, min = 0, max = 99, step = 1, unit, onChange }: { label: string; hint?: string; value: number; min?: number; max?: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  return (
    <div className={ROW}>
      <RowText label={label} hint={hint} />
      <div className="flex items-center gap-2">
        <button type="button" aria-label={'Fewer ' + label} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} className={CIRCLE}>−</button>
        <span aria-label={label} className={'text-center text-[17px] font-medium text-slate-900 tabular-nums ' + (unit ? 'min-w-[3.5rem] text-[15px]' : 'w-10')}>{value}{unit ? ' ' + unit : ''}</span>
        <button type="button" aria-label={'More ' + label} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} className={CIRCLE}>+</button>
      </div>
    </div>
  );
}

/** One-of-many choice shown as a stepper row: ‹ value ›. Keeps long option lists out of the card. */
export function SCCycle<T extends string | number>({ label, hint, options, value, onChange }: { label: string; hint?: string; options: { key: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const idx = Math.max(0, options.findIndex((o) => o.key === value));
  return (
    <div className={ROW}>
      <RowText label={label} hint={hint} />
      <div className="flex items-center gap-2">
        <button type="button" aria-label={'Previous ' + label} disabled={idx <= 0} onClick={() => onChange(options[idx - 1].key)} className={CIRCLE}>‹</button>
        <span className="w-[5.5rem] text-center text-[14px] font-medium leading-tight text-slate-900">{options[idx]?.label}</span>
        <button type="button" aria-label={'Next ' + label} disabled={idx >= options.length - 1} onClick={() => onChange(options[idx + 1].key)} className={CIRCLE}>›</button>
      </div>
    </div>
  );
}

export function SCToggle({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className={ROW}>
      <RowText label={label} hint={hint} />
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={'relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-40 ' + (checked ? 'bg-slate-900' : 'bg-slate-200')}
      >
        <span className={'absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ' + (checked ? 'left-[22px]' : 'left-0.5')} />
      </button>
    </div>
  );
}

export function SCMore({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="border-b border-black/[0.06] last:border-0">
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between py-3 text-left">
        <span className="text-[15px] font-medium text-slate-700">{label}</span>
        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={'text-slate-400 transition-transform ' + (open ? 'rotate-180' : '')}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && <div className="pb-1 pl-1">{children}</div>}
    </div>
  );
}

export function SCFooter({ total, min, fine, prefix, note }: { total: number; min?: number; fine?: string; prefix?: string; note?: string }) {
  return (
    <>
      <div className="flex items-baseline justify-between border-t border-black/[0.06] pt-3" aria-live="polite">
        <span className="text-xs text-slate-500">{note ?? ('No GST' + (typeof min === 'number' && min > 0 ? ' · min ' + money(min) : ''))}</span>
        <span className="text-[26px] font-semibold tracking-[-0.02em] text-slate-900 tabular-nums" data-testid="simple-total">{prefix ?? ''}{money(total)}</span>
      </div>
      {!!fine && <p className="text-xs text-slate-500">{fine}</p>}
    </>
  );
}

export function SCShell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section
      aria-label={label}
      data-card-interactive="true"
      className="pt-1 space-y-2 min-w-0"
      onClick={stop}
      onMouseDown={stop}
      onPointerDown={stop}
      onTouchStart={stop}
    >
      {children}
    </section>
  );
}

function priceOf(scopeKey: string, S: WizardState) {
  try { return calculateServicePrice(scopeKey, S).price || 0; } catch { return 0; }
}

/* ---------- per service calculators ---------- */

type Props = {
  S: WizardState;
  set: SetFn;
  setMany: (v: Partial<WizardState>) => void;
  scopeKey: string;
  carSelector: ReturnType<typeof useCarModelSelector>;
  isSneakerTurnaroundAvailable: (key: SneakerTurnaround) => boolean;
  laundryIroningOpen?: boolean;
  setLaundryIroningOpen?: Dispatch<SetStateAction<boolean>>;
};

/** Returns null when the card has no v5 calculator (the existing UI is used then). */
export function SimpleServiceCalc(p: Props): React.ReactElement | null {
  const { S, scopeKey } = p;
  if (S.service === 'auto') return <CarCalc {...p} />;
  if (scopeKey === 'bin_cleans') return <BinCalc {...p} />;
  if (scopeKey === 'dump_runs') return <DumpCalc {...p} />;
  if (scopeKey === 'dump_delivery') return <DeliveryCalc {...p} />;
  if (scopeKey === 'dump_transport') return <TransportCalc {...p} />;
  if (scopeKey === 'laundry') return <LaundryCalc {...p} />;
  if (scopeKey === 'sneaker_care') return <SneakerCalc {...p} />;
  if (S.service === 'cleaning' && S.context === 'commercial') return <CommercialCleanCalc {...p} />;
  if (S.service === 'cleaning' && S.context === 'home' && scopeKey !== 'hourly') return <HouseCleanCalc {...p} />;
  if (S.service === 'windows' && S.context === 'commercial') return <BusinessWindowCalc {...p} />;
  return null;
}

const CAR_SIZES = [
  { key: 'hatch', label: 'Hatch', size: 1 },
  { key: 'sedan', label: 'Sedan', size: 2 },
  { key: 'suv', label: 'SUV', size: 3 },
  { key: 'ute', label: 'Ute', size: 4 },
  { key: 'van', label: 'Van', size: 5 },
  { key: '4wd', label: '4WD', size: 6 },
  { key: 'luxury', label: 'Luxury', size: 2 },
  { key: 'muscle', label: 'Muscle', size: 2 },
] as const;
const CAR_ZONES = [
  { zone: 'hood', label: 'Hood' }, { zone: 'roof', label: 'Roof' }, { zone: 'boot', label: 'Boot' },
  { zone: 'wheels', label: 'Wheels' }, { zone: 'glass', label: 'Glass' }, { zone: 'interior', label: 'Interior' },
] as const;

function CarCalc({ S, set, scopeKey, carSelector }: Props) {
  const auto = S.paramsByService.auto || {};
  const setAuto = (patch: Record<string, number>) => set('paramsByService', { ...S.paramsByService, auto: { ...auto, ...patch } });
  const pickType = (t: string) => {
    carSelector.setCarType(t as any);
    const size = CAR_SIZES.find((c) => c.key === t)?.size ?? 2;
    setAuto({ vehicle_size: size });
  };
  const dirt = carSelector.dirtLevel;
  const cond = dirt === 0 ? 0 : dirt < 0.4 ? 1 : dirt < 0.7 ? 2 : 3;
  const [regoOpen, setRegoOpen] = React.useState(false);
  const detected = S.carDetectedVehicle as any;
  return (
    <SCShell label="Car detailing calculator">
      <SCCycle label="Vehicle" hint="Size sets the price" options={CAR_SIZES.map((c) => ({ key: c.key as string, label: c.label }))} value={carSelector.carType as string} onChange={pickType} />
      {PRICING_DEC_2026 && scopeKey === 'auto_monthly' && (
        <p className="py-2 text-[13px] text-slate-500">
          {AUTO_MONTHLY_DESCRIPTION} Includes: {AUTO_MONTHLY_INCLUSIONS.join(', ').toLowerCase()}.
        </p>
      )}
      <SCMore label="+ Extras">
        <SCStepper label="Seat rows" value={Math.max(1, Number(auto.rows ?? 1))} min={1} max={3} onChange={(n) => setAuto({ rows: n })} />
        <SCStepper label="Child seats" value={Math.max(0, Number(auto.child_seats ?? 0))} min={0} max={3} onChange={(n) => setAuto({ child_seats: n })} />
        <div className="py-3 border-b border-black/[0.06] space-y-2">
          <RowText label="Condition" />
          <SCSegment label="Condition" value={cond} onChange={(v) => carSelector.setDirtLevel([0, 0.3, 0.6, 1][v])} options={[{ key: 0, label: 'Clean' }, { key: 1, label: 'Light' }, { key: 2, label: 'Moderate' }, { key: 3, label: 'Heavy' }]} />
        </div>
        <p className="pt-3 text-[13px] text-slate-500">Focus areas (optional)</p>
        {CAR_ZONES.map((z) => (
          <SCToggle key={z.zone} label={z.label} checked={carSelector.zones.has(z.zone as any)} onChange={() => carSelector.toggleZone(z.zone as any)} />
        ))}
      </SCMore>
      {PRICING_DEC_2026 && (
        <SCToggle
          label="Heavy soiling (+$40)"
          hint="Heavy pet hair, mould or biohazard such as vomit. May be up to $80 after photos."
          checked={Number(auto.heavy_soiling) > 0}
          onChange={(v) => setAuto({ heavy_soiling: v ? 1 : 0 })}
        />
      )}
      <SCFooter total={priceOf(scopeKey, S)} fine={PRICING_DEC_2026
          ? (Number(auto.heavy_soiling) > 0
              ? 'Includes +$40 for heavy soiling. May be up to $80 after photos.'
              : 'Price follows the vehicle size you pick.')
          : 'Price follows the vehicle size you pick.'} />
      {/* Rego lookup sits apart from the calculator: one quiet bar that fills in the vehicle. */}
      <div className="pt-2">
        {!regoOpen ? (
          <button type="button" onClick={() => setRegoOpen(true)} className="flex w-full items-center justify-between rounded-2xl border border-black/[0.06] bg-slate-50 px-4 py-3 text-left transition active:scale-[0.99]">
            <span className="flex items-center gap-3">
              <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[11px] font-bold tracking-wider text-slate-800 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">QLD</span>
              <span className="leading-tight">
                <span className="block text-[15px] font-medium text-slate-900">{detected?.make ? 'Vehicle: ' + [detected.year, detected.make, detected.model].filter(Boolean).join(' ') : 'Know your rego?'}</span>
                <span className="text-[13px] text-slate-500">{detected?.make ? 'Tap to change' : 'Look it up and we’ll pick the size'}</span>
              </span>
            </span>
            <span className="text-[14px] font-medium text-emerald-700">Look up</span>
          </button>
        ) : (
          <div className="overflow-hidden rounded-2xl bg-slate-900">
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="text-[13px] font-medium text-slate-300">Rego lookup</span>
              <button type="button" onClick={() => setRegoOpen(false)} className="text-[13px] font-medium text-slate-400">Done</button>
            </div>
            <div className="p-4 pt-2">
              <RegoLookupAssistant
                selectedCategory={carSelector.carType}
                detectedVehicle={S.carDetectedVehicle}
                onVehicleChange={(vehicle) => set('carDetectedVehicle', vehicle)}
                onSelectCategory={(category) => pickType(category)}
                onVehicleDetected={(_vehicle, classification) => {
                  if (classification.sizeCategory) set('carDetectedSizeCategory', classification.sizeCategory);
                  set('carDetectedYear', typeof _vehicle.year === 'number' ? _vehicle.year : null);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </SCShell>
  );
}

function BinCalc({ S, set, setMany: _sm, scopeKey }: Props) {
  const d = S.paramsByService.dump || {};
  const write = (patch: Record<string, number>) => set('paramsByService', { ...S.paramsByService, dump: { ...d, ...patch } });
  const plan = Math.max(0, Math.min(2, Number(d.binPlan ?? 0)));
  const red = Number(d.redBins ?? 0), yellow = Number(d.yellowBins ?? 0), green = Number(d.greenBins ?? 0), kitchen = Number(d.kitchenBins ?? 0);
  const regular = Number(d.redBinFreq ?? 0) > 0 || Number(d.yellowBinFreq ?? 0) > 0 || Number(d.greenBinFreq ?? 0) > 0;
  const wheelies = red + yellow + green;
  const setPlan = (n: number) => write({ binPlan: n, redBinFreq: 0, yellowBinFreq: 0, greenBinFreq: 0 });
  const setRegular = (on: boolean) => write({ redBinFreq: on ? 1 : 0, yellowBinFreq: on ? 1 : 0, greenBinFreq: on ? 1 : 0 });
  const payPer = plan === 0;
  const included = plan === 1 ? 5 : 3;
  // v5: start with 1 general waste bin so the card never opens on an empty $0 quote.
  // Switching onto the card re-applies its preset (all bins 0), so keep at least 1 bin whenever none are set.
  const untouched = red + yellow + green + kitchen === 0;
  useEffect(() => {
    if (untouched) write({ redBins: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [untouched]);
  return (
    <SCShell label="Bin cleans calculator">
      <SCSegment label="Plan" value={plan} onChange={setPlan} options={[{ key: 0, label: 'Per clean' }, { key: 1, label: 'Household' }, { key: 2, label: 'Lite' }]} />
      <SCStepper label="General waste" hint={payPer ? (regular ? '$18 weekly' : '$25 each') : 'Red lid'} value={untouched ? 1 : red} max={10} onChange={(n) => write({ redBins: n })} />
      <SCStepper label="Recycling" hint={payPer ? (regular ? '$15 fortnightly' : '$20 each') : 'Yellow lid'} value={yellow} max={10} onChange={(n) => write({ yellowBins: n })} />
      <SCMore label="+ More options">
        {payPer && (
          <div className="py-2">
            <SCSegment label="How often" value={regular ? 1 : 0} onChange={(v) => setRegular(v === 1)} options={[{ key: 0, label: 'One-off' }, { key: 1, label: 'Regular' }]} />
          </div>
        )}
        <SCStepper label="Garden waste" hint={payPer ? (regular ? '$17 monthly' : '$22 each') : 'Green lid'} value={green} max={10} onChange={(n) => write({ greenBins: n })} />
        <SCStepper label="Kitchen caddy" hint={wheelies === 0 ? 'Add a wheelie bin first' : '$7.50 each'} value={wheelies === 0 ? 0 : kitchen} max={wheelies === 0 ? 0 : 5} onChange={(n) => write({ kitchenBins: n })} />
      </SCMore>
      <SCFooter
        total={priceOf(scopeKey, S)}
        fine={payPer ? 'Flat rates per bin, no hidden fees.' : (plan === 1 ? '$35/mo' : '$29/mo') + ' · up to ' + included + ' bins cleaned monthly' + (plan === 1 ? ' · +$6 per extra bin' : '') + '.'}
      />
    </SCShell>
  );
}

const DUMP_LOADS: { key: NonNullable<DumpRunSelection['loadType']>; label: string }[] = [
  { key: 'single_item', label: 'Single item' }, { key: 'ute', label: 'Ute load' }, { key: 'half_trailer', label: 'Half trailer' },
  { key: 'trailer', label: 'Trailer full' }, { key: 'bulky', label: 'Bulky furniture' },
];
function DumpCalc({ S, set, scopeKey }: Props) {
  const st = S.dumpRun || DEFAULT_DUMP_RUN;
  const up = (patch: Partial<DumpRunSelection>) => set('dumpRun', { ...st, ...patch } as DumpRunSelection);
  const loads = Math.max(1, Math.round(st.loads || 1));
  return (
    <SCShell label="Dump runs calculator">
      <SCCycle label="Load size" hint="We load it and take it to the tip" options={DUMP_LOADS} value={(st.loadType || 'single_item') as NonNullable<DumpRunSelection['loadType']>} onChange={(v) => up({ loadType: v })} />
      <SCStepper label="Loads" value={loads} min={1} max={10} onChange={(n) => up({ loads: n })} />
      <SCFooter total={priceOf(scopeKey, S)} fine={'Looks like about ~' + Math.round(loads * ({ single_item: 0.5, ute: 1.5, half_trailer: 2, trailer: 2.5, bulky: 2 } as Record<string, number>)[st.loadType || 'single_item'] * 10) / 10 + ' cubic metres.'} />
    </SCShell>
  );
}

function DeliveryCalc({ S, set, scopeKey }: Props) {
  const st = { ...DEFAULT_DUMP_DELIVERY, ...(S.dumpDelivery || {}) } as DeliverySelection;
  const up = (patch: Partial<DeliverySelection>) => set('dumpDelivery', { ...st, ...patch });
  return (
    <SCShell label="Delivery calculator">
      <SCCycle label="Item" options={[{ key: 'parcel', label: 'Box / parcel' }, { key: 'household', label: 'Household item' }, { key: 'mattress', label: 'Mattress / bed' }, { key: 'groceries', label: 'Groceries' }, { key: 'tools', label: 'Tools' }]} value={(st.itemType || 'parcel') as any} onChange={(v) => up({ itemType: v as any })} />
      <DistanceCycle bands={DELIVERY_PRICING.distance} S={S} set={set} />
      <SCMore label="+ More options">
        <SCToggle label="Help loading" hint="+$25–50" checked={st.assist === 'need_help'} onChange={(v) => up({ assist: v ? 'need_help' : 'no_help' })} />
        <SCStepper label="Extra stops" value={Number(st.extraStops ?? 0)} max={5} onChange={(n) => up({ extraStops: n })} />
        <SCToggle label="Priority / same-day" hint="+$15" checked={!!st.priority} onChange={(v) => up({ priority: v })} />
        <SCToggle label="Stairs at drop-off" hint="+$20" checked={!!st.stairsAtDropoff} onChange={(v) => up({ stairsAtDropoff: v })} />
      </SCMore>
      <RouteFooter q={calcDeliveryQuote(st, S.distanceKm)} />
    </SCShell>
  );
}

function DistanceCycle({ bands, S, set }: { bands: readonly { maxKm: number; price: number; label: string }[]; S: WizardState; set: SetFn }) {
  const km = Number(S.distanceKm) || 0;
  let idx = bands.findIndex((b) => km <= b.maxKm);
  if (idx < 0) idx = bands.length - 1;
  const opts = bands.map((b, i) => ({ key: i, label: i === 0 ? 'Within ' + b.maxKm + ' km' : b.label }));
  return (
    <SCCycle
      label="Distance"
      hint={bands[idx].price > 0 ? '+$' + bands[idx].price : 'Included'}
      options={opts}
      value={idx}
      onChange={(i) => set('distanceKm', bands[i as number].maxKm as WizardState['distanceKm'])}
    />
  );
}

function RouteFooter({ q }: { q: { total: number; isCustomQuote?: boolean; customQuoteReason?: string } }) {
  if (q.isCustomQuote) {
    return (
      <div className="flex items-baseline justify-between border-t border-black/[0.06] pt-3" aria-live="polite">
        <span className="text-xs text-slate-500">{q.customQuoteReason ?? 'This job may require a custom quote based on distance or item size.'}</span>
        <span className="shrink-0 text-[18px] font-semibold text-slate-900" data-testid="simple-total">Custom quote</span>
      </div>
    );
  }
  return <SCFooter total={q.total} fine="Price updates as you change the details." />;
}

function TransportCalc({ S, set, scopeKey }: Props) {
  const st = { ...DEFAULT_DUMP_TRANSPORT, ...(S.dumpTransport || {}) } as TransportSelection;
  const up = (patch: Partial<TransportSelection>) => set('dumpTransport', { ...st, ...patch });
  return (
    <SCShell label="Transport calculator">
      <SCCycle label="How much" options={[{ key: 'bags', label: 'A few bags' }, { key: 'boot', label: 'Car boot' }, { key: 'small_load', label: 'Small load' }, { key: 'full_move', label: 'Full move' }]} value={st.loadSize} onChange={(v) => up({ loadSize: v as any })} />
      <DistanceCycle bands={TRANSPORT_PRICING.distance} S={S} set={set} />
      <SCMore label="+ More options">
        <SCCycle label="Move" options={[{ key: 'house', label: 'House' }, { key: 'bedroom', label: 'Bedroom' }, { key: 'student', label: 'Student' }, { key: 'office', label: 'Office' }, { key: 'event', label: 'Event pack-up' }]} value={st.moveType} onChange={(v) => up({ moveType: v as any })} />
        <SCCycle label="Stairs" hint={st.stairs === 'one' ? '+$20' : st.stairs === 'multi' ? '+$40' : st.stairs === 'no_lift' ? '+$30' : undefined} options={[{ key: 'none', label: 'None' }, { key: 'one', label: 'One flight' }, { key: 'multi', label: 'Multiple' }, { key: 'no_lift', label: 'No lift' }]} value={st.stairs} onChange={(v) => up({ stairs: v as any })} />
        <SCStepper label="Helpers" hint={(st.helpers ?? 1) === 1 ? 'Included' : (st.helpers ?? 1) === 2 ? '+$60' : '+$120'} value={Number(st.helpers ?? 1)} min={1} max={3} onChange={(n) => up({ helpers: n as 1 | 2 | 3 })} />
        <SCToggle label="Priority / urgent" hint="+$15" checked={!!st.urgent} onChange={(v) => up({ urgent: v })} />
        <SCToggle label="After-hours or weekend" hint="+$40" checked={!!st.afterHours} onChange={(v) => up({ afterHours: v })} />
      </SCMore>
      <RouteFooter q={calcTransportQuote(st, S.distanceKm)} />
    </SCShell>
  );
}

function LaundryCalc({ S, set, scopeKey }: Props) {
  const loads = Math.max(1, S.laundryLoads || 1);
  const perLoad = S.laundryPerLoadAddOns ?? [];
  const perOrder = S.laundryPerOrderAddOns ?? [];
  return (
    <SCShell label="Laundry calculator">
      <SCStepper label="Loads" hint="Wash & fold · $30 per ~5kg load" value={loads} min={1} max={10} onChange={(n) => set('laundryLoads', n)} />
      <SCMore label="+ Add-ons">
        {(Object.keys(LAUNDRY_PER_LOAD_ADDONS) as LaundryPerLoadAddOn[]).map((k) => (
          <SCToggle key={k} label={LAUNDRY_PER_LOAD_ADDONS[k].label} hint={'+$' + LAUNDRY_PER_LOAD_ADDONS[k].price + ' per load'} checked={perLoad.includes(k)} onChange={(on) => set('laundryPerLoadAddOns', on ? [...perLoad, k] : perLoad.filter((x) => x !== k))} />
        ))}
        {(Object.keys(LAUNDRY_PER_ORDER_ADDONS) as LaundryPerOrderAddOn[]).map((k) => (
          <SCToggle key={k} label={LAUNDRY_PER_ORDER_ADDONS[k].label} hint={'+$' + LAUNDRY_PER_ORDER_ADDONS[k].price} checked={perOrder.includes(k)} onChange={(on) => set('laundryPerOrderAddOns', on ? [...perOrder, k] : perOrder.filter((x) => x !== k))} />
        ))}
      </SCMore>
      <SCFooter total={priceOf(scopeKey, S)} min={60} fine="Pickup & delivery included for up to 2 loads." />
    </SCShell>
  );
}

function SneakerCalc({ S, set, scopeKey, isSneakerTurnaroundAvailable }: Props) {
  const tier = S.sneakerTier || 'refresh';
  return (
    <SCShell label="Sneaker care calculator">
      <SCSegment label="Care level" value={tier} onChange={(v) => set('sneakerTier', v as any)} options={[{ key: 'refresh', label: 'Refresh' }, { key: 'deep', label: 'Deep' }, { key: 'multi', label: 'Multi-pair' }]} />
      {tier === 'multi' ? (
        <SCCycle label="Pairs" hint={money(SNEAKER_MULTI_PRICING.find((o) => o.pairs === (S.sneakerPairCount ?? 3))?.price ?? 0) + ' bundle'} options={SNEAKER_MULTI_PRICING.map((o) => ({ key: o.pairs, label: o.pairs + (o.pairs === 1 ? ' pair' : ' pairs') }))} value={S.sneakerPairCount ?? 3} onChange={(n) => set('sneakerPairCount', n)} />
      ) : (
        <div className={ROW}><RowText label={tier === 'deep' ? 'Deep restore' : 'Refresh clean'} hint={tier === 'deep' ? '$60 per pair' : '$40 per pair'} /></div>
      )}
      <SCCycle
        label="Turnaround"
        hint={SNEAKER_TURNAROUND_META.find((t) => t.key === S.sneakerTurnaround)?.window}
        options={SNEAKER_TURNAROUND_META.filter((t) => t.key === S.sneakerTurnaround || isSneakerTurnaroundAvailable(t.key)).map((t) => ({ key: t.key, label: t.label }))}
        value={S.sneakerTurnaround || 'standard'}
        onChange={(v) => set('sneakerTurnaround', v)}
      />
      <SCFooter total={priceOf(scopeKey, S)} fine={tier === 'deep' ? 'Full restoration for noticeably dirty or worn pairs.' : tier === 'multi' ? 'Best value when cleaning 3 or more pairs at once.' : 'Quick cosmetic refresh for lightly worn pairs.'} />
    </SCShell>
  );
}

function HouseCleanCalc({ S, set, scopeKey }: Props) {
  const { sizePreset, cupboardsSelected, wallsSelected } = deriveCleaningState(S, scopeKey);
  const c = S.paramsByService.cleaning || {};
  const write = (patch: Record<string, number>) => set('paramsByService', { ...S.paramsByService, cleaning: { ...c, ...patch } });
  const v = (k: 'bedrooms' | 'bathrooms' | 'living' | 'kitchens' | 'laundry' | 'storeys') => Number(c[k] ?? (sizePreset as any)[k] ?? 0);
  const addons = cleaningAddonsForScope(scopeKey, S.cleaningAddons) as Record<string, number>;
  const toggleAddon = (key: 'oven' | 'fridge' | 'windows') => set('cleaningAddons', { ...S.cleaningAddons, [scopeKey]: { ...addons, ['addon_' + key]: addons['addon_' + key] ? 0 : 1 } });
  const toggleWizard = (key: 'cupboards' | 'walls', on: boolean) => {
    set('cleaningAddons', { ...S.cleaningAddons, [scopeKey]: { ...addons, ['wizard_' + key]: on ? 1 : 0 } });
    const base = CLEANING_SIZE_PRESETS.medium;
    if (key === 'cupboards') write({ kitchens: Math.max(0, v('kitchens') + (on ? 1 : -1)) || base.kitchens });
    else write({ living: Math.max(0, v('living') + (on ? 1 : -1)) || base.living });
  };
  return (
    <SCShell label="House cleaning calculator">
      <SCStepper label="Bedrooms" value={v('bedrooms')} min={1} max={8} onChange={(n) => write({ bedrooms: n })} />
      <SCStepper label="Bathrooms" value={v('bathrooms')} min={1} max={6} onChange={(n) => write({ bathrooms: n })} />
      <SCStepper label="Living areas" value={v('living')} min={0} max={4} onChange={(n) => write({ living: n })} />
      <SCMore label="+ More options">
      <div className="py-3 border-b border-black/[0.06] space-y-2">
          <RowText label="How it looks now" />
          <SCSegment label="Condition" value={S.conditionLevel || 'standard'} onChange={(k) => set('conditionLevel', k as any)} options={[{ key: 'light', label: 'Tidy' }, { key: 'standard', label: 'Lived in' }, { key: 'heavy', label: 'Reset' }]} />
        </div>
        <SCStepper label="Kitchens" value={v('kitchens')} min={0} max={3} onChange={(n) => write({ kitchens: n })} />
        <SCStepper label="Laundry" value={v('laundry')} min={0} max={2} onChange={(n) => write({ laundry: n })} />
        <SCStepper label="Storeys" value={v('storeys')} min={1} max={5} onChange={(n) => write({ storeys: n })} />
        <SCToggle label="Inside oven" checked={!!addons.addon_oven} onChange={() => toggleAddon('oven')} />
        <SCToggle label="Inside fridge" checked={!!addons.addon_fridge} onChange={() => toggleAddon('fridge')} />
        <SCToggle label="Inside windows" checked={!!addons.addon_windows} onChange={() => toggleAddon('windows')} />
        <SCToggle label="Cupboards" checked={cupboardsSelected} onChange={(on) => toggleWizard('cupboards', on)} />
        <SCToggle label="Walls" checked={wallsSelected} onChange={(on) => toggleWizard('walls', on)} />
      </SCMore>
      <SCFooter total={priceOf(scopeKey, S)} fine={scopeKey === 'deep' ? 'Deep cleans add more detail in kitchens and bathrooms.' : scopeKey === 'endoflease' ? 'Move in/out cleans are bond-style with inside appliances included.' : 'Most 3–4 bedroom homes take around half a day.'} />
    </SCShell>
  );
}

function CommercialCleanCalc({ S, set, scopeKey }: Props) {
  const niche = (S.commercialCleaningType || scopeKey) as CommercialCleaningType;
  const c = S.paramsByService.cleaning || {};
  const sqm = Number(c.sqm ?? COMM_PRESETS[niche]?.[0]?.params?.sqm ?? 300);
  const preset = (S.commPreset || 'essential') as 'essential' | 'standard' | 'intensive';
  return (
    <SCShell label="Commercial cleaning calculator">
      <SCSegment label="Service level" value={preset} onChange={(k) => {
        set('commPreset', k);
        const presetParams = COMM_PRESETS[niche]?.find((pr) => pr.key === k)?.params;
        if (presetParams?.sqm) set('paramsByService', { ...S.paramsByService, cleaning: { ...c, sqm: presetParams.sqm } });
      }} options={[{ key: 'essential', label: 'Essential' }, { key: 'standard', label: 'Standard' }, { key: 'intensive', label: 'Intensive' }]} />
      <SCStepper label="Floor area" hint="Approximate" value={sqm} min={50} max={3000} step={50} unit="m²" onChange={(n) => set('paramsByService', { ...S.paramsByService, cleaning: { ...c, sqm: n } })} />
      <SCCycle label="How often" options={[{ key: 'none', label: 'One-off' }, { key: 'weekly', label: 'Weekly' }, { key: 'fortnightly', label: 'Fortnightly' }, { key: 'monthly', label: 'Monthly' }]} value={(S.commFrequency || 'none') as string} onChange={(k) => set('commFrequency', k as CommFrequency)} />
      <SCFooter total={priceOf(scopeKey, S)} fine="Price updates as you change the details." />
    </SCShell>
  );
}

function BusinessWindowCalc({ S, setMany, scopeKey }: Props) {
  const rows = S.winRows?.length ? S.winRows : [{ int: 12, ext: 12, tracks: 12, screens: 0, label: 'Ground' }];
  const mode = S.scope === 'windows_interior' ? 'inside' : S.scope === 'windows_exterior' ? 'outside' : 'both';
  const panes = Math.max(rows.reduce((a, r) => a + (r.int || 0), 0), rows.reduce((a, r) => a + (r.ext || 0), 0));
  const tracks = rows.reduce((a, r) => a + (r.tracks || 0), 0);
  const levels = Math.max(1, rows.length);
  const write = (m: string, p: number, t: number, l: number) => {
    const split = (n: number, i: number) => Math.floor(n / l) + (i < n % l ? 1 : 0);
    const next = Array.from({ length: l }, (_, i) => ({
      ...(rows[i] || rows[0]),
      label: i === 0 ? 'Ground' : 'Level ' + (i + 1),
      int: m === 'outside' ? 0 : split(p, i),
      ext: m === 'inside' ? 0 : split(p, i),
      tracks: split(t, i),
      screens: 0,
    }));
    setMany({ scope: (m === 'inside' ? 'windows_interior' : m === 'outside' ? 'windows_exterior' : 'windows_full') as any, winRows: next as any, winStoreys: l });
  };
  return (
    <SCShell label="Business window calculator">
      <SCSegment label="Sides" value={mode} onChange={(m) => write(m, panes, tracks, levels)} options={[{ key: 'both', label: 'Both sides' }, { key: 'inside', label: 'Inside' }, { key: 'outside', label: 'Outside' }]} />
      <SCStepper label="Panes" value={panes} max={500} onChange={(n) => write(mode, n, tracks, levels)} />
      <SCStepper label="Tracks" value={tracks} max={500} onChange={(n) => write(mode, panes, n, levels)} />
      <SCStepper label="Levels" value={levels} min={1} max={5} onChange={(n) => write(mode, panes, tracks, n)} />
      <SCFooter total={priceOf(S.scope || scopeKey, S)} fine="Oversized panes, heavily soiled windows, and paint or hard-water stains are quoted on the day." />
    </SCShell>
  );
}
