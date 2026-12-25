import type { Metadata } from 'next';
import Link from 'next/link';
import { brand, cx, glass } from '@/app/ui/theme';
import {
  BUSINESS_ABN,
  BUSINESS_EMAIL,
  BUSINESS_HOURS_SUMMARY,
  BUSINESS_NAME,
  BUSINESS_PHONE_DISPLAY,
  BUSINESS_PHONE_TEL,
  BUSINESS_SERVICE_AREA,
  BUSINESS_TAGLINE,
  PUBLIC_SITEMAP_SECTIONS,
} from '@/lib/business-facts';

export const metadata: Metadata = {
  title: 'Site map',
  description:
    'Public pages for Buds At Work: services, pricing, contact, and company information for Logan and South Brisbane.',
  alternates: { canonical: 'https://budsatwork.com/site-map' },
  openGraph: {
    title: 'Site map | Buds At Work',
    description: 'Every public Buds At Work page in one list.',
    url: 'https://budsatwork.com/site-map',
  },
};

export default function SiteMapPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 pb-12">
      <header className="pt-2">
        <p className="text-sm font-medium" style={{ color: brand.primary }}>
          {BUSINESS_NAME}
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight" style={{ color: brand.text }}>
          Site map
        </h1>
        <p className="mt-3 text-base leading-relaxed" style={{ color: brand.muted }}>
          {BUSINESS_TAGLINE} Public pages for {BUSINESS_SERVICE_AREA}.
        </p>
      </header>

      {PUBLIC_SITEMAP_SECTIONS.map((section) => (
        <section key={section.title} aria-labelledby={`sitemap-${section.title.toLowerCase()}`}>
          <h2
            id={`sitemap-${section.title.toLowerCase()}`}
            className="text-lg font-semibold"
            style={{ color: brand.text }}
          >
            {section.title}
          </h2>
          <ul className="mt-4 space-y-3">
            {section.pages.map((page) => (
              <li key={page.href} className={cx('rounded-2xl p-4', glass)}>
                <Link
                  href={page.href}
                  className="text-base font-semibold hover:underline"
                  style={{ color: brand.accent }}
                >
                  {page.label}
                </Link>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: brand.muted }}>
                  {page.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className={cx('rounded-2xl p-5', glass)}>
        <h2 className="text-lg font-semibold" style={{ color: brand.text }}>
          Contact
        </h2>
        <p className="mt-2 text-sm leading-relaxed" style={{ color: brand.muted }}>
          {BUSINESS_HOURS_SUMMARY}. ABN {BUSINESS_ABN}.
        </p>
        <p className="mt-2 text-sm">
          <a href={BUSINESS_PHONE_TEL} className="font-medium hover:underline" style={{ color: brand.accent }}>
            {BUSINESS_PHONE_DISPLAY}
          </a>
          {' · '}
          <a href={`mailto:${BUSINESS_EMAIL}`} className="font-medium hover:underline" style={{ color: brand.accent }}>
            {BUSINESS_EMAIL}
          </a>
        </p>
      </section>
    </div>
  );
}
