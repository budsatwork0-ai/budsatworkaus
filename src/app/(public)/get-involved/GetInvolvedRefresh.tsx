'use client';

/**
 * Stay vs. Cut view of /get-involved.
 * Rendered only when NEXT_PUBLIC_SERVICES_REFRESH=1.
 * The legacy page in GetInvolvedClient stays mounted when the flag is off.
 */

import Link from 'next/link';
import { brand } from '@/app/ui/theme';
import { WorkEnquiryForm } from './WorkEnquiryForm';

const STORY = [
  'Buds At Work exists so people can do real local work in Logan.',
  'Jackson and Silvan do that work alongside them, on jobs the neighbourhood already needs.',
  'Windows, yards and cleaning are a way to build skill and confidence, one finished job at a time.',
  'If you want to take part, or you are referring someone, leave your name and phone.',
];

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} className="h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function GetInvolvedRefresh() {
  return (
    <div className="mx-auto w-full max-w-xl pb-4">
      <section>
        <h1 className="text-[2rem] font-black leading-[1.05] tracking-tight" style={{ color: brand.text }}>
          Work with us
        </h1>
        <div className="mt-5 space-y-3 text-base leading-7" style={{ color: brand.muted }}>
          {STORY.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="work-with-us" className="mt-10 scroll-mt-28">
        <h2 className="text-2xl font-black leading-tight" style={{ color: brand.text }}>
          Interested in working with us?
        </h2>
        <p className="mt-2 text-base leading-7" style={{ color: brand.muted }}>
          For participants, families and support coordinators.
        </p>
        <div className="mt-5">
          <WorkEnquiryForm />
        </div>
      </section>

      <section className="mt-8 border-t pt-5" style={{ borderColor: brand.border }}>
        <Link
          href="/services"
          data-track="get_involved_book_job_click"
          data-track-label="Book a job"
          className="flex min-h-12 items-center justify-between gap-3 text-base font-semibold"
          style={{ color: brand.accent }}
        >
          <span>The fastest way to back us is booking a job</span>
          <Arrow />
        </Link>
      </section>
    </div>
  );
}
