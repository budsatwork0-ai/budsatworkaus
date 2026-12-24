import Link from 'next/link';
import { publicTheme } from '@/lib/design-system/themes';
import { cx } from '@/app/ui/theme';
import type { MarketingService } from '@/lib/marketing-services';
import { ClearViewOfferCard } from '@/components/marketing/ClearViewOfferCard';
import { CLEAR_VIEW_LAUNCH } from '@/lib/offers/clear-view-launch';

export const WINDOW_CLEANING_TITLE = 'Window Cleaning in Logan & South Brisbane';

export const WINDOW_CLEANING_DESCRIPTION =
  'Clear View Launch Package in Logan and South Brisbane: 12 windows inside and out, plus tracks, for $180. Screens included. Other window jobs start from $150.';

/** Visible suburb list. Logan is the region; these are the places named on the page. */
export const WINDOW_SERVICE_SUBURBS = [
  'Shailer Park',
  'Springwood',
  'Browns Plains',
  'Loganholme',
  'Daisy Hill',
  'Beenleigh',
  'Tanah Merah',
  'Meadowbrook',
  'Slacks Creek',
  'Marsden',
  'Rochedale South',
  'South Brisbane',
] as const;

const INCLUDED = [
  {
    title: 'Interior glass',
    body: 'Inside panes, including fingerprints and the streaks you see from the room.',
  },
  {
    title: 'Exterior glass',
    body: 'Outside panes on the house, verandah, and street-facing windows.',
  },
  {
    title: 'Tracks and sills',
    body: 'Dust and grit in the tracks, plus the sills and frames around the glass. Tracks are counted in the quote. Sills are cleaned with the frames.',
  },
  {
    title: 'Flyscreens',
    body: 'Screens taken off, washed, and put back when they come out safely. Add them in the quote if you want them done.',
  },
  {
    title: 'Single and double storey homes',
    body: 'Ground floor and a second storey are both in scope. If a window needs extra access, we confirm that before the job is booked.',
  },
  {
    title: 'Commercial shopfronts',
    body: 'Street-level glass for local shops and small offices. Choose inside, outside, or both in the business quote.',
  },
] as const;

function windowFaqs(fromPrice: number) {
  const suburbList = WINDOW_SERVICE_SUBURBS.join(', ');
  return [
    {
      question: 'Which suburbs do you clean windows in?',
      answer: `We clean windows across Logan and South Brisbane, including ${suburbList}. If you are just outside that list, add your address in the quote and we will tell you if we can get there.`,
    },
    {
      question: 'What does a window clean include?',
      answer:
        'Interior and exterior glass, tracks, sills, and flyscreens when you add them. We clean single and double storey homes, and commercial shopfronts. You choose the parts in the quote so the scope is clear before we arrive.',
    },
    {
      question: `Why does window cleaning start from $${fromPrice}?`,
      answer: `$${fromPrice} is the window cleaning job minimum. The quote counts interior glass, exterior glass, tracks, and flyscreens. If that work comes to less than $${fromPrice}, the minimum applies. If it comes to more, you pay the counted total. You see which one it is before you confirm, and nothing is charged until you do.`,
    },
    {
      question: 'Can you clean upstairs windows and shopfronts?',
      answer:
        'Yes. Single and double storey homes are both in scope, and shopfronts cover street-level glass on local shops and small offices. If a window is hard to reach, we confirm access before the job is booked.',
    },
    {
      question: 'How do I book window cleaning in Logan?',
      answer:
        'Open the window cleaning quote, choose inside, outside, or both, then add tracks and flyscreens if you want them. Enter the address and send the quote. We review the scope and confirm the price before any work starts.',
    },
  ] as const;
}

export function windowCleaningFaqs(fromPrice: number) {
  return windowFaqs(fromPrice);
}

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

function QuoteLink({ prominent = false }: { prominent?: boolean }) {
  return (
    <Link
      href={CLEAR_VIEW_LAUNCH.href}
      data-track="service_detail_quote_click"
      data-track-label="Window Cleaning in Logan & South Brisbane"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold text-white shadow-lg transition-shadow hover:shadow-xl',
        prominent && 'w-full sm:w-auto',
      )}
      style={{ background: publicTheme.color.accent }}
    >
      Book the $180 clean <ArrowRightIcon />
    </Link>
  );
}

export function WindowsLocalPage({ service }: { service: MarketingService }) {
  const fromPrice = service.from;
  const faqs = windowFaqs(fromPrice);
  const areaServed = ['Logan', ...WINDOW_SERVICE_SUBURBS];

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: WINDOW_CLEANING_TITLE,
    description: service.schemaDescription,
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

      <div data-testid="windows-local" className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden
          style={{
            background:
              'radial-gradient(900px circle at 25% 10%, rgba(20,83,45,0.10) 0, transparent 55%), radial-gradient(1100px circle at 80% 0%, rgba(125,211,252,0.12) 0, transparent 55%)',
          }}
        />

        <div className="mx-auto max-w-3xl space-y-12 pb-16 pt-4">
          <nav className="text-sm" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5" style={{ color: publicTheme.color.muted }}>
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li aria-hidden>/</li>
              <li><Link href="/services" className="hover:underline">Services</Link></li>
              <li aria-hidden>/</li>
              <li style={{ color: publicTheme.color.text }} aria-current="page">Window cleaning</li>
            </ol>
          </nav>

          <section>
            <p className="mb-3 text-sm font-medium" style={{ color: publicTheme.color.primary }}>
              Homes and shopfronts
            </p>
            <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl" style={{ color: publicTheme.color.text }}>
              {WINDOW_CLEANING_TITLE}
            </h1>
            <p className="text-base leading-relaxed" style={{ color: publicTheme.color.muted }}>
              We clean windows for houses and small shopfronts across Logan and South Brisbane. Window cleaning starts from ${fromPrice}. Choose interior glass, exterior glass, or both, then add tracks, sills, and flyscreens if you want them. You see the price before anyone visits.
            </p>
            <div className="mt-6">
              <QuoteLink prominent />
              <p className="mt-3 text-sm">
                <Link href="/services?service=windows" className="underline underline-offset-2" style={{ color: publicTheme.color.primary }}>
                  Build a custom window quote
                </Link>
              </p>
              <p className="mt-3 text-xs" style={{ color: publicTheme.color.muted }}>
                No payment until you review and confirm. A confirmed price is locked for 7 days.
              </p>
            </div>
          </section>

          <ClearViewOfferCard id="clear-view-windows" track="windows_page_clear_view_card" />

          <section data-cursor-card className={cx('rounded-2xl p-6 md:p-7', publicTheme.glass)} aria-labelledby="windows-included">
            <h2 id="windows-included" className="mb-5 text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              What&apos;s included
            </h2>
            <ul className="space-y-4">
              {INCLUDED.map((item) => (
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

          <section data-cursor-card className={cx('rounded-3xl p-6 text-center md:p-8', publicTheme.glassSoft)} aria-labelledby="windows-price">
            <h2 id="windows-price" className="text-sm" style={{ color: publicTheme.color.muted }}>Starting from</h2>
            <p className="mt-1 text-4xl font-bold" style={{ color: publicTheme.color.text }}>${fromPrice}</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>
              That is the window cleaning job minimum. The quote counts interior glass, exterior glass, tracks, and flyscreens. A smaller home often stays on ${fromPrice}. More panes or extras raise the total in the quote, before you book. Nothing is charged until you confirm.
            </p>
          </section>

          <section aria-labelledby="windows-suburbs">
            <h2 id="windows-suburbs" className="text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              Suburbs we service
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: publicTheme.color.muted }}>
              We clean windows in these Logan and South Brisbane suburbs.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {WINDOW_SERVICE_SUBURBS.map((name) => (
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

          <section aria-labelledby="windows-visit">
            <h2 id="windows-visit" className="text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              How a window clean is quoted
            </h2>
            <ol className="mt-4 space-y-3">
              {[
                'Open the window cleaning quote and choose inside, outside, or both.',
                'Add tracks and flyscreens if you want them cleaned.',
                'Enter the address. We check that the suburb is one we cover.',
                'Review the price. Nothing is charged until you confirm, and the confirmed price is locked for 7 days.',
              ].map((step, index) => (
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

          <section aria-labelledby="windows-faq">
            <h2 id="windows-faq" className="text-lg font-semibold" style={{ color: publicTheme.color.text }}>
              Window cleaning FAQ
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
            <QuoteLink prominent />
            <p className="mt-4 text-xs" style={{ color: publicTheme.color.muted }}>
              The quote opens straight into window cleaning.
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
        </div>
      </div>
    </>
  );
}
