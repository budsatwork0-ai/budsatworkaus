import Link from 'next/link';
import { publicTheme } from '@/lib/design-system/themes';
import { cx } from '@/app/ui/theme';
import { RelatedServices } from '@/components/RelatedServices';

/** Visible suburb list. Logan is the region; these are the places named on the page. */
export const LOCAL_SERVICE_SUBURBS = [
  'Shailer Park',
  'Daisy Hill',
  'Springwood',
  'Tanah Merah',
  'Cornubia',
  'Loganholme',
  'Rochedale South',
  'Browns Plains',
  'Slacks Creek',
  'Marsden',
  'Meadowbrook',
  'Beenleigh',
  'Forest Lake',
  'Mount Gravatt',
  'South Brisbane',
] as const;

export type LocalFaq = {
  question: string;
  answer: string;
};

export type LocalIncludedItem = {
  title: string;
  body: string;
};

export type ServiceLocalPageProps = {
  testId: string;
  breadcrumb: string;
  eyebrow: string;
  title: string;
  intro: string;
  included: readonly LocalIncludedItem[];
  fromPrice: number;
  priceNote: string;
  suburbLead: string;
  quoteHeading: string;
  quoteSteps: readonly string[];
  faqHeading: string;
  faqs: readonly LocalFaq[];
  quoteHref: string;
  quoteLabel: string;
  quoteHint: string;
  schemaDescription: string;
  currentHref: string;
  pricingDetails?: React.ReactNode;
  packageOffers?: { name: string; fromPrice: number; description: string }[];
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden>
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
      <path d="M5 12h12M13 6l6 6-6 6" />
    </svg>
  );
}

function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function QuoteLink({
  href,
  label,
  trackLabel,
  prominent = false,
}: {
  href: string;
  label: string;
  trackLabel: string;
  prominent?: boolean;
}) {
  return (
    <Link
      href={href}
      data-track="service_detail_quote_click"
      data-track-label={trackLabel}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold text-white shadow-lg transition-shadow hover:shadow-xl',
        prominent && 'w-full sm:w-auto',
      )}
      style={{ background: publicTheme.color.accent }}
    >
      {label} <ArrowRightIcon />
    </Link>
  );
}

export function ServiceLocalPage({
  testId,
  breadcrumb,
  eyebrow,
  title,
  intro,
  included,
  fromPrice,
  priceNote,
  suburbLead,
  quoteHeading,
  quoteSteps,
  faqHeading,
  faqs,
  quoteHref,
  quoteLabel,
  quoteHint,
  schemaDescription,
  currentHref,
  pricingDetails,
  packageOffers,
}: ServiceLocalPageProps) {
  const areaServed = ['Logan', ...LOCAL_SERVICE_SUBURBS];
  const includedId = `${testId}-included`;
  const priceId = `${testId}-price`;
  const suburbsId = `${testId}-suburbs`;
  const visitId = `${testId}-visit`;
  const faqId = `${testId}-faq`;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: title,
    description: schemaDescription,
    provider: {
      '@type': 'LocalBusiness',
      '@id': 'https://budsatwork.com/#organization',
      name: 'Buds At Work',
    },
    areaServed: areaServed.map((name) => ({ '@type': 'City', name })),
    offers: {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: fromPrice.toString(),
        priceCurrency: 'AUD',
        description: 'Starting price — final price based on scope',
      },
    },
    ...(packageOffers ? {
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Car detailing packages',
        itemListElement: packageOffers.map((offer) => ({
          '@type': 'Offer',
          priceCurrency: 'AUD',
          price: offer.fromPrice.toString(),
          description: offer.description,
          itemOffered: { '@type': 'Service', name: offer.name },
        })),
      },
    } : {}),
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />

      <div data-testid={testId} className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden
          style={{
            background:
              'radial-gradient(900px circle at 25% 10%, rgba(20,83,45,0.10) 0, transparent 55%), radial-gradient(1100px circle at 80% 0%, rgba(125,211,252,0.12) 0, transparent 55%)',
          }}
        />

        <div className="mx-auto max-w-3xl space-y-12 px-6 pb-16 pt-4 md:px-8">
          <nav className="text-sm" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5" style={{ color: publicTheme.color.muted }}>
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/services" className="hover:underline">Services</Link></li>
              <li aria-hidden>/</li>
              <li style={{ color: publicTheme.color.text }} aria-current="page">{breadcrumb}</li>
            </ol>
          </nav>

          <section>
            <p className="mb-3 text-sm font-medium" style={{ color: publicTheme.color.primary }}>
              {eyebrow}
            </p>
            <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl" style={{ color: publicTheme.color.text }}>
              {title}
            </h1>
            <p className="text-base leading-relaxed" style={{ color: publicTheme.color.muted }}>
              {intro}
            </p>
            <div className="mt-6">
              <QuoteLink href={quoteHref} label={quoteLabel} trackLabel={title} prominent />
              <p className="mt-3 text-xs" style={{ color: publicTheme.color.muted }}>
                No payment until you review and confirm. A confirmed price is locked for 7 days.
              </p>
            </div>
          </section>

          <section data-cursor-card className={cx('rounded-2xl p-6 md:p-7', publicTheme.glass)} aria-labelledby={includedId}>
            <h2 id={includedId} className="mb-5 text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              What&apos;s included
            </h2>
            <ul className="space-y-4">
              {included.map((item) => (
                <li key={item.title} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
                    style={{ background: `${publicTheme.color.primary}20`, color: publicTheme.color.primary }}
                  >
                    <CheckIcon />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold" style={{ color: publicTheme.color.text }}>{item.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>{item.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section data-cursor-card className={cx('rounded-3xl p-6 text-center md:p-8', publicTheme.glassSoft)} aria-labelledby={priceId}>
            <h2 id={priceId} className="text-sm" style={{ color: publicTheme.color.muted }}>Starting from</h2>
            <p className="mt-1 text-4xl font-bold" style={{ color: publicTheme.color.text }}>${fromPrice}</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>
              {priceNote}
            </p>
          </section>

          {pricingDetails}

          <section aria-labelledby={suburbsId}>
            <h2 id={suburbsId} className="text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              Suburbs we service
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>
              {suburbLead}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {LOCAL_SERVICE_SUBURBS.map((name) => (
                <li
                  key={name}
                  className="rounded-full px-3 py-1.5 text-sm"
                  style={{ background: publicTheme.color.accentSoft, color: publicTheme.color.primary }}
                >
                  {name}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>
              Nearby and not on the list? Add your address in the quote and we will confirm whether we can reach you.
            </p>
          </section>

          <section aria-labelledby={visitId}>
            <h2 id={visitId} className="text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              {quoteHeading}
            </h2>
            <ol className="mt-4 space-y-3">
              {quoteSteps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: publicTheme.color.text }}>
                  <span
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                    style={{ background: publicTheme.color.accentSoft, color: publicTheme.color.primary }}
                  >
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby={faqId}>
            <h2 id={faqId} className="text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              {faqHeading}
            </h2>
            <div className="mt-4 space-y-5">
              {faqs.map((item) => (
                <article key={item.question}>
                  <h3 className="text-base font-semibold" style={{ color: publicTheme.color.text }}>{item.question}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>{item.answer}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="text-center">
            <QuoteLink href={quoteHref} label={quoteLabel} trackLabel={title} prominent />
            <p className="mt-4 text-xs" style={{ color: publicTheme.color.muted }}>
              {quoteHint}
            </p>
          </section>

          <section className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {['NDIS-ready', 'Vetted crew', 'No surprise fees'].map((badge) => (
              <span key={badge} className="flex items-center gap-1.5 text-sm" style={{ color: publicTheme.color.muted }}>
                <span style={{ color: publicTheme.color.primary }}><CheckIcon /></span>
                {badge}
              </span>
            ))}
          </section>

          <RelatedServices currentHref={currentHref} />
        </div>
      </div>
    </>
  );
}
