'use client';

/**
 * Crawlable links to the four core service guides.
 * Rendered only when NEXT_PUBLIC_SERVICES_REFRESH=1, below the quote builder.
 */

import Link from 'next/link';
import { SERVICES } from '../../lib/service-data';

const GUIDES = [
  { key: 'windows', href: '/services/windows', title: 'Window Cleaning', track: 'services_window_learn_more' },
  { key: 'cleaning', href: '/services/cleaning', title: 'House Cleaning', track: 'services_cleaning_learn_more' },
  { key: 'yard', href: '/services/yard', title: 'Yard Care', track: 'services_yard_learn_more' },
  { key: 'auto', href: '/services/auto', title: 'Car Detailing', track: 'services_auto_learn_more' },
] as const;

const FROM_BY_KEY = Object.fromEntries(SERVICES.map((service) => [service.key, service.from])) as Record<
  (typeof GUIDES)[number]['key'],
  string
>;

export function ServiceGuidesSection() {
  return (
    <section
      aria-labelledby="service-guides-heading"
      className="mt-4 mb-2"
      data-testid="service-guides"
    >
      <h2
        id="service-guides-heading"
        className="text-[22px] font-semibold tracking-[-0.02em] text-slate-900"
      >
        Service guides &amp; FAQs
      </h2>
      <p className="mt-1 text-[14px] text-slate-500">
        What&apos;s included, starting prices, and local answers.
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {GUIDES.map((guide) => (
          <li key={guide.href}>
            <Link
              href={guide.href}
              data-track={guide.track}
              className="group flex h-full min-h-[92px] flex-col justify-between rounded-[20px] border border-[#d5e8dc] bg-white px-3.5 py-3.5 shadow-[0_2px_10px_rgba(15,61,46,0.05)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[color:var(--accent)] hover:shadow-[0_10px_26px_rgba(15,61,46,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-2"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-[15px] font-semibold leading-snug text-slate-900">
                  {guide.title}
                </span>
                <span
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[15px] font-medium transition-transform duration-200 group-hover:translate-x-0.5"
                  style={{ color: 'var(--accent)' }}
                >
                  →
                </span>
              </span>
              <span
                className="mt-3 text-[12px] font-semibold"
                style={{ color: 'var(--accent)' }}
              >
                From {FROM_BY_KEY[guide.key]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
