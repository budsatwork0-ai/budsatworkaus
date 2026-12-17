import Link from 'next/link';
import { brand, glass } from '@/app/ui/theme';
import { CLEAR_VIEW_LAUNCH } from '@/lib/offers/clear-view-launch';

export function ClearViewOfferCard({
  id = 'clear-view',
  track = 'clear_view_offer_click',
}: {
  id?: string;
  track?: string;
}) {
  const offer = CLEAR_VIEW_LAUNCH;

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`${glass} rounded-3xl p-5 sm:p-7`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: brand.accent }}>
        {offer.audience}
      </p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <h2 id={`${id}-heading`} className="text-[1.35rem] font-bold leading-tight tracking-tight sm:text-2xl" style={{ color: brand.text }}>
          {offer.name}
        </h2>
        <p className="text-3xl font-bold tabular-nums leading-none" style={{ color: brand.text }}>
          ${offer.price}
        </p>
      </div>
      <p className="mt-3 text-[15px] leading-relaxed" style={{ color: brand.muted }}>
        {offer.summary}
      </p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {offer.inclusions.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[14px] leading-snug" style={{ color: brand.text }}>
            <span aria-hidden className="mt-0.5" style={{ color: brand.accent }}>✓</span>
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[14px] font-medium leading-relaxed" style={{ color: brand.text }}>
        {offer.guarantee}
      </p>
      <p className="mt-1 text-[13px] leading-relaxed" style={{ color: brand.muted }}>{offer.scarcity}</p>
      <p className="mt-1 text-[13px] leading-relaxed" style={{ color: brand.muted }}>{offer.quarterly}</p>
      <p className="mt-3 text-[13px] leading-relaxed" style={{ color: brand.muted }}>{offer.crew}</p>
      <Link
        href={offer.href}
        data-track={track}
        data-track-label={offer.name}
        className="mt-5 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-[15px] font-semibold text-white sm:w-auto"
        style={{ background: brand.accent }}
      >
        Book the $180 clean
      </Link>
    </section>
  );
}
