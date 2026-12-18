'use client';

/**
 * Stay vs. Cut view of /get-involved.
 * Rendered only when NEXT_PUBLIC_SERVICES_REFRESH=1.
 * The legacy page in GetInvolvedClient stays mounted when the flag is off.
 */

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { WorkEnquiryForm } from './WorkEnquiryForm';

const FOREST = '#003A34';
const DEEP = '#082C25';
const GREEN = '#1C7C54';
const CREAM = '#FFF9EB';
const PAPER = '#FAF6EE';
const INK = '#12261E';

const HERO_ALT = 'Jackson and Silvan after a Buds At Work window cleaning job.';

const STORY = [
  'Buds At Work exists so people can do real local work in Logan.',
  'Jackson and Silvan do that work alongside them, on jobs the neighbourhood already needs.',
  'Windows, yards and cleaning are a way to build skill and confidence, one finished job at a time.',
  'If you want to take part, or you are referring someone, leave your name and phone.',
];

const EASE = [0.22, 1, 0.36, 1] as const;

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-4 w-4" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function GetInvolvedRefresh({ heroImageUrl }: { heroImageUrl: string | null }) {
  const reduce = useReducedMotion();
  const [heroMissing, setHeroMissing] = useState(false);

  const rise = (delay: number) =>
    reduce
      ? { initial: false as const, animate: { opacity: 1, y: 0 }, transition: { duration: 0 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.55, ease: EASE },
        };

  const inView = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 22 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-40px' },
          transition: { delay, duration: 0.55, ease: EASE },
        };

  return (
    <div className="-mx-4 -mt-8 overflow-hidden md:-mx-8 md:-mt-10" style={{ background: PAPER, fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
      <section className="relative isolate flex min-h-[58svh] items-end overflow-hidden px-5 pb-16 pt-28 md:min-h-[64svh] md:px-10 md:pb-20 md:pt-36" style={{ backgroundColor: FOREST }}>
        {heroImageUrl && !heroMissing && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={heroImageUrl}
            alt={HERO_ALT}
            onError={() => setHeroMissing(true)}
            className="absolute inset-0 -z-20 h-full w-full scale-[1.02] object-cover object-[58%_center] md:object-center"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(0,58,52,0.97) 0%, rgba(0,58,52,0.88) 42%, rgba(8,44,37,0.42) 100%), linear-gradient(180deg, rgba(8,44,37,0.28) 0%, rgba(0,58,52,0.2) 42%, rgba(0,58,52,0.92) 100%)',
          }}
        />
        {!reduce && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
            animate={{ opacity: [0.05, 0.12, 0.05] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'linear-gradient(135deg, rgba(28,124,84,0.35) 0%, transparent 55%)' }}
          />
        )}

        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <motion.p
            className="text-xs font-semibold uppercase tracking-[0.22em]"
            style={{ color: CREAM }}
            {...rise(0.05)}
          >
            Logan
          </motion.p>
          <motion.h1
            className="mt-3 max-w-xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.03em] text-white md:text-6xl"
            {...rise(0.12)}
          >
            Work with us
          </motion.h1>
          <motion.div className="mt-5 max-w-xl space-y-2.5 text-[16px] leading-7 text-white/88 md:text-[17px]" {...rise(0.22)}>
            {STORY.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="work-with-us" className="relative z-10 scroll-mt-28 px-4 pb-6 md:px-8" style={{ background: PAPER }}>
        <motion.div className="mx-auto -mt-10 w-full max-w-xl md:-mt-14" {...inView(0)}>
          <div className="mb-4 px-1">
            <h2 className="text-[1.7rem] font-semibold leading-tight tracking-[-0.03em] md:text-3xl" style={{ color: INK }}>
              Interested in working with us?
            </h2>
            <p className="mt-2 text-[15px] leading-6" style={{ color: '#52645D' }}>
              For participants, families and support coordinators.
            </p>
          </div>
          <WorkEnquiryForm />
        </motion.div>
      </section>

      <section className="px-4 pb-16 pt-2 md:px-8 md:pb-24" style={{ background: PAPER }}>
        <motion.div className="mx-auto w-full max-w-xl" {...inView(0.05)}>
          <Link
            href="/services"
            data-track="get_involved_book_job_click"
            data-track-label="Book a job"
            className="group flex min-h-[76px] items-center justify-between gap-4 rounded-3xl px-5 py-4 shadow-[0_16px_40px_rgba(8,44,37,0.16)] transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 md:px-6"
            style={{ background: DEEP, color: '#fff', outlineColor: GREEN }}
          >
            <span className="text-[16px] font-medium leading-6 text-white/95">
              The fastest way to back us is booking a job
            </span>
            <span
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5"
              style={{ background: GREEN }}
              aria-hidden="true"
            >
              <Arrow />
            </span>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
