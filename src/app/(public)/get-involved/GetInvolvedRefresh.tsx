'use client';

/**
 * Stay vs. Cut view of /get-involved.
 * Rendered only when NEXT_PUBLIC_SERVICES_REFRESH=1.
 * The legacy page in GetInvolvedClient stays mounted when the flag is off.
 */

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import type { SiteImpactStats } from '@/app/api/site-impact-stats/route';
import type { SocialProofItem } from '@/app/api/social-proof/route';
import { brand } from '@/app/ui/theme';
import { WorkEnquiryForm } from './WorkEnquiryForm';

const FOREST = '#003A34';
const DEEP = '#082C25';
const GREEN = '#1C7C54';
const CREAM = '#FFF9EB';
const INK = '#12261E';
const MUTED = '#52645D';

const HERO_ALT = 'Jackson and Silvan after a Buds At Work window cleaning job.';

const STORY = [
  'Buds At Work exists so people can do real local work in Logan.',
  'Jackson and Silvan do that work alongside them, on jobs the neighbourhood already needs.',
  'Windows, yards and cleaning are a way to build skill and confidence, one finished job at a time.',
  'If you want to take part, or you are referring someone, leave your name and phone.',
];

const JOB_PHOTOS = [
  { src: '/images/window-clean-before.webp', alt: 'Window before a Buds At Work window clean', label: 'Before' },
  { src: '/images/window-clean-after.webp', alt: 'Window after a Buds At Work window clean', label: 'After' },
];

const EASE = [0.22, 1, 0.36, 1] as const;

const PLATFORM_LABELS: Record<SocialProofItem['platform'], string> = {
  tiktok: 'TikTok',
  instagram: 'Instagram',
  facebook: 'Facebook',
};

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-4 w-4" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function formatDate(value: string | null) {
  if (!value) return 'Recent';
  return new Intl.DateTimeFormat('en-AU', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

export default function GetInvolvedRefresh({
  heroImageUrl,
  socialItems,
  stats,
}: {
  heroImageUrl: string | null;
  socialItems: SocialProofItem[];
  stats: Omit<SiteImpactStats, 'id' | 'updated_at'>;
}) {
  const reduce = useReducedMotion();
  const [heroMissing, setHeroMissing] = useState(false);
  const jobsCompleted = stats.paid_jobs_completed ?? 0;

  const rise = (delay: number) =>
    reduce
      ? { initial: false as const, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.6, ease: EASE },
        };

  const reveal = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28, scale: 0.985 },
          whileInView: { opacity: 1, y: 0, scale: 1 },
          viewport: { once: true, margin: '-48px' },
          transition: { delay, duration: 0.6, ease: EASE },
        };

  return (
    <div className="-mx-4 -mt-8 overflow-hidden bg-white md:-mx-8 md:-mt-10" style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden px-5 pb-24 pt-28 md:min-h-[84svh] md:px-10 md:pb-28 md:pt-36" style={{ backgroundColor: FOREST }}>
        {heroImageUrl && !heroMissing && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImageUrl}
            alt={HERO_ALT}
            onError={() => setHeroMissing(true)}
            className="absolute inset-0 -z-20 h-full w-full scale-[1.03] object-cover object-[58%_center] md:object-[center_30%]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,58,52,0.96) 0%, rgba(0,58,52,0.78) 46%, rgba(8,44,37,0.28) 100%), linear-gradient(180deg, rgba(8,44,37,0.35) 0%, rgba(0,58,52,0.08) 38%, rgba(0,58,52,0.82) 100%)',
          }}
        />
        {!reduce && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            animate={{ opacity: [0.04, 0.14, 0.04] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'linear-gradient(135deg, rgba(28,124,84,0.45) 0%, transparent 58%)' }}
          />
        )}

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <motion.p className="text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: CREAM }} {...rise(0.05)}>
            Logan
          </motion.p>
          <motion.h1
            className="mt-3 max-w-3xl text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.035em] text-white md:text-7xl"
            {...rise(0.12)}
          >
            Work with us
          </motion.h1>
          <motion.div className="mt-5 max-w-xl space-y-2 text-[16px] leading-7 text-white/90 md:text-[17px]" {...rise(0.22)}>
            {STORY.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </motion.div>
          <motion.div className="mt-8" {...rise(0.34)}>
            <a
              href="#work-with-us"
              data-track="get_involved_enquiry_click"
              data-track-label="Work with us"
              className="inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white shadow-[0_10px_28px_rgba(28,124,84,0.35)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ background: GREEN }}
            >
              Work with us
              <Arrow />
            </a>
          </motion.div>
        </div>
      </section>

      <div className="relative z-10 -mt-8 rounded-t-[28px] bg-white px-5 pb-16 shadow-[0_-12px_32px_rgba(0,0,0,0.18)] md:-mt-10 md:rounded-t-[36px] md:px-10 md:pb-24">
        <section id="meet-silvan" className="mx-auto grid max-w-6xl gap-8 pt-10 md:pt-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14">
          <motion.div className="relative overflow-hidden rounded-3xl bg-[#0B1F1A] shadow-[0_30px_80px_rgba(0,58,52,0.18)]" {...reveal(0)}>
            {heroImageUrl && !heroMissing ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={heroImageUrl} alt={HERO_ALT} className="aspect-[4/5] w-full object-cover object-[68%_center] md:aspect-[5/6]" />
            ) : (
              <div className="aspect-[4/5] w-full md:aspect-[5/6]" style={{ background: FOREST }} />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5">
              <p className="text-sm font-medium leading-6 text-white/92">Jackson and Silvan after a window cleaning job in Logan.</p>
            </div>
          </motion.div>

          <motion.div {...reveal(0.08)}>
            <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: GREEN }}>
              Meet Silvan
            </p>
            <h2 className="mt-3 text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em] md:text-5xl" style={{ color: INK }}>
              One person. One shift. One practical win.
            </h2>
            <p className="mt-5 text-[16px] leading-7 md:text-[17px]" style={{ color: MUTED }}>
              Silvan works alongside Jackson on local jobs in Logan: windows, yards and cleaning. Turn up, learn the task, use the tools safely, and finish something a neighbour values.
            </p>
            {jobsCompleted > 0 && (
              <p className="mt-6 text-sm font-semibold" style={{ color: FOREST }}>
                {jobsCompleted.toLocaleString()} local jobs completed
              </p>
            )}
          </motion.div>
        </section>

        <section className="mx-auto mt-8 grid max-w-6xl gap-3 sm:grid-cols-2" aria-label="Window cleaning, before and after">
          {JOB_PHOTOS.map((photo, index) => (
            <motion.figure key={photo.src} className="overflow-hidden rounded-3xl bg-[#0B1F1A] shadow-[0_16px_40px_rgba(0,58,52,0.1)]" {...reveal(index * 0.06)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt={photo.alt} className="aspect-[16/10] w-full object-cover" />
              <figcaption className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: MUTED }}>
                {photo.label}
              </figcaption>
            </motion.figure>
          ))}
        </section>

        {socialItems.length > 0 && (
          <section className="mx-auto mt-14 max-w-6xl" aria-label="Recent work">
            <motion.div {...reveal(0)}>
              <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: GREEN }}>
                On the job
              </p>
              <h2 className="mt-3 text-[2rem] font-semibold leading-tight tracking-[-0.035em] md:text-4xl" style={{ color: INK }}>
                Watch the work
              </h2>
            </motion.div>
            <div className="-mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
              {socialItems.map((item, index) => (
                <motion.a
                  key={item.id}
                  href={item.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="get_involved_social_click"
                  data-track-label={PLATFORM_LABELS[item.platform]}
                  className="w-[72vw] max-w-[280px] shrink-0 snap-start overflow-hidden rounded-3xl border bg-white shadow-[0_16px_40px_rgba(0,58,52,0.08)] md:w-[260px]"
                  style={{ borderColor: brand.border }}
                  {...reveal(index * 0.05)}
                >
                  <div className="relative aspect-[4/5] bg-[#0B1F1A]">
                    {item.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.thumbnail_url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-end p-4" style={{ background: `linear-gradient(160deg, ${DEEP}, ${FOREST})` }} />
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
                      {PLATFORM_LABELS[item.platform]}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="line-clamp-2 text-sm font-semibold leading-snug" style={{ color: INK }}>{item.title}</p>
                    <p className="mt-2 text-xs" style={{ color: MUTED }}>{formatDate(item.posted_at)}</p>
                  </div>
                </motion.a>
              ))}
            </div>
          </section>
        )}

        <section id="work-with-us" className="scroll-mt-28 mx-auto mt-16 w-full max-w-xl md:mt-20">
          <motion.div {...reveal(0)}>
            <h2 className="text-[1.85rem] font-semibold leading-tight tracking-[-0.035em] md:text-4xl" style={{ color: INK }}>
              Interested in working with us?
            </h2>
            <p className="mt-2 text-[15px] leading-6" style={{ color: MUTED }}>
              For participants, families and support coordinators.
            </p>
            <div className="mt-5">
              <WorkEnquiryForm />
            </div>
          </motion.div>
        </section>

        <section className="mx-auto mt-8 w-full max-w-xl">
          <motion.div {...reveal(0.06)}>
            <Link
              href="/services"
              data-track="get_involved_book_job_click"
              data-track-label="Book a job"
              className="group flex min-h-[84px] items-center justify-between gap-4 rounded-3xl px-5 py-4 shadow-[0_16px_40px_rgba(8,44,37,0.18)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:px-6"
              style={{ background: DEEP, color: '#fff', outlineColor: GREEN }}
            >
              <span className="text-[16px] font-medium leading-6 text-white/95">
                The fastest way to back us is booking a job
              </span>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5" style={{ background: GREEN }} aria-hidden="true">
                <Arrow />
              </span>
            </Link>
          </motion.div>
        </section>
      </div>
    </div>
  );
}
