'use client';

import { HOME_MODERN_SECTIONS, HOME_STATS_ROW, HOME_BA_SLIDER, HOME_BA_HD_PHOTOS, HOME_FULLSCREEN_SECTIONS, HOME_RICH_SERVICES, HOME_SERVICES_CAROUSEL, HOME_SERVICES_COVERFLOW, HOME_SERVICES_FIRST, HOME_CAROUSEL_CLEAN_BG, HOME_HERO_SHEET_TRANSITION } from './flags';
import ServicesCoverflow from './ServicesCoverflow';
import ServicesCarousel from './ServicesCarousel';
import BeforeAfterSlider from './BeforeAfterSlider';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { publicTheme } from '@/lib/design-system/themes';
import { MARKETING_SERVICES, MARKETING_SERVICE_LIST } from '@/lib/marketing-services';
import { ClearViewOfferCard } from '@/components/marketing/ClearViewOfferCard';
import { CLEAR_VIEW_LAUNCH } from '@/lib/offers/clear-view-launch';
import {
  REFRESH_HERO_SUB,
  REFRESH_HERO_SUB_WITH_PROMISE,
  REFRESH_HOME_CARDS,
  REFRESH_ROTATING_WORDS,
  REFRESH_SERVICES_INTRO,
  REFRESH_STEP_PICK,
  SERVICES_REFRESH,
} from './services-refresh-copy';

// Art-directed scenes, loaded only when HOME_HERO_SHEET_TRANSITION is on (preview).
// HOME_STORY_SCENES false falls back to the earlier six-frame StorySections.
const HOME_STORY_SCENES = true;
const StoryScenes = HOME_HERO_SHEET_TRANSITION ? dynamic(() => import('./StoryScenes')) : null;

// ─── Brand tokens ──────────────────────────────────────────────────────────────
const BRAND = publicTheme.color;

// ─── Rotating headline words ───────────────────────────────────────────────────
const ROTATING_WORDS = SERVICES_REFRESH
  ? [...REFRESH_ROTATING_WORDS]
  : ['home', 'garden', 'car', 'yard', 'laundry', 'bins', 'delivery', 'shoes'];

// ─── Icons ─────────────────────────────────────────────────────────────────────
const icoBase = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
function Icon({ children, size = 20 }: { children: React.ReactNode; size?: number }) {
  return <svg {...icoBase} width={size} height={size} aria-hidden>{children}</svg>;
}

const icons = {
  windows:    <Icon><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M12 4v16M4 12h16"/></Icon>,
  cleaning:   <Icon><path d="M3 10.5L12 3l9 7.5"/><path d="M5.5 10v11h13V10"/></Icon>,
  yard:       <Icon><path d="M20 4c-7 0-12 5-12 12 0 2 1 4 3 4 7 0 11-7 9-16z"/><path d="M11 13l-6 6"/></Icon>,
  dump:       <Icon><path d="M3 16V7a2 2 0 0 1 2-2h8v11"/><path d="M13 10h4l3 3v3h-3"/><circle cx="7" cy="17.5" r="1.2"/><circle cx="17" cy="17.5" r="1.2"/></Icon>,
  auto:       <Icon><path d="M3 13l2-5a3 3 0 0 1 2.8-2h8.4A3 3 0 0 1 19 8l2 5"/><path d="M5 13h14"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/><path d="M3 13v4M21 13v4"/></Icon>,
  laundry:    <Icon><path d="M3 16c4 0 6-2 7-4l5 3c2 1 3 1 6 1v2H3z"/><path d="M10 12l1-2"/></Icon>,
  commercial: <Icon><path d="M4 20V6l8-3v17"/><path d="M12 9h8v11"/><path d="M7 9h2M7 13h2M7 17h2M15 13h2M15 17h2"/><path d="M3 20h18"/></Icon>,
  ndisCard:   <Icon><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></Icon>,
  check:      <Icon size={14}><path d="M5 12l5 5L20 7"/></Icon>,
  arrowRight: <Icon size={16}><path d="M5 12h12"/><path d="M13 6l6 6-6 6"/></Icon>,
  chevDown:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} width={20} height={20} aria-hidden><path d="M6 9l6 6 6-6"/></svg>,
  star:       <svg viewBox="0 0 24 24" fill="currentColor" width={14} height={14} aria-hidden><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  ndis:       <Icon size={16}><circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/></Icon>,
  shield:     <Icon size={16}><path d="M12 3l7 4v5c0 4.5-3.1 8.5-7 10-3.9-1.5-7-5.5-7-10V7l7-4z"/></Icon>,
  users:      <Icon size={16}><circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 6-6h.5"/><circle cx="17" cy="7" r="3"/><path d="M21 20v-2a6 6 0 0 0-6-6h-.5"/></Icon>,
  tag:        <Icon size={16}><path d="M12 2H7a2 2 0 0 0-2 2v5l8 8 7-7-8-8z"/><circle cx="7.5" cy="7.5" r="1.5" fill="currentColor"/></Icon>,
  map:        <Icon><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/></Icon>,
  calc:       <Icon><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h2M8 14h2M8 18h2M14 10h2M14 14h2M14 18h2"/></Icon>,
  car:        <Icon><rect x="2" y="6" width="14" height="8" rx="2"/><circle cx="18" cy="14" r="4"/><path d="M21 17l2 2"/></Icon>,
};

// ─── Data ──────────────────────────────────────────────────────────────────────
function serviceIcon(key: string) {
  if (key === 'windows') return icons.windows;
  if (key === 'cleaning') return icons.cleaning;
  if (key === 'yard') return icons.yard;
  if (key === 'dump') return icons.dump;
  if (key === 'auto') return icons.auto;
  if (key === 'commercial') return icons.commercial;
  if (key === 'ndis') return icons.ndisCard;
  return icons.laundry;
}

const LEGACY_SERVICES = MARKETING_SERVICE_LIST.map((service) => ({
  ...service,
  icon: serviceIcon(service.key),
  priceLine: undefined as string | undefined,
  // Removed "Popular" flag — no usage data yet to justify the badge.
  popular: false,
}));

// Live lineup only. From-prices stay the existing marketing figures.
// Commercial and NDIS cards have no current from-price, so they say "Free quote".
const REFRESH_SERVICES = REFRESH_HOME_CARDS.map((card) => ({
  key: card.key,
  label: card.label,
  shortLabel: card.label,
  href: card.href,
  from: card.priceKey ? MARKETING_SERVICES[card.priceKey].from : '',
  priceLine: card.priceLine,
  icon: serviceIcon(card.key),
  popular: false,
}));

const SERVICES = SERVICES_REFRESH ? REFRESH_SERVICES : LEGACY_SERVICES;

const STEPS = [
  {
    n: '01',
    title: 'Pick your service',
    body: SERVICES_REFRESH
      ? REFRESH_STEP_PICK
      : 'Choose from 6 services. See live pricing as you configure — no hidden multipliers, no callbacks.',
    tool: { icon: icons.map,  label: 'Draw your yard on Google Maps' },
  },
  {
    n: '02',
    title: 'Build your quote',
    body: 'Map your yard, enter room counts, or look up your rego plate. Your exact price builds in real time.',
    tool: { icon: icons.car,  label: 'Rego lookup — auto-detect your vehicle' },
  },
  {
    n: '03',
    title: 'Send your quote',
    body: 'Leave your details. We review within 2–4 hours on weekdays, confirm the job, then send a secure payment link.',
    tool: { icon: icons.calc, label: 'Every add-on is visible before you submit' },
  },
];

const TRUST = [
  { icon: icons.ndis,   label: 'NDIS-ready' },
  { icon: icons.users,  label: 'Vetted crew' },
  { icon: icons.tag,    label: 'No surprise fees' },
  { icon: icons.calc,   label: '7-day price lock' },
];

const PROMISES = [
  'We show up when we say we will',
  'Quotes mean something — no surprise fees',
  'Local crew who actually care about the work',
  'We confirm everything before we start',
];

// ─── Animated counter ─────────────────────────────────────────────────────────
// Renders the target value statically on first paint (so SSR + pre-scroll users
// never see a misleading "0"), then animates from 0 to target the first time
// it scrolls into view.
function AnimatedStat({ target, suffix = '', prefix = '' }: { target: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(target);
  const spring = useSpring(mv, { damping: 40, stiffness: 120 });
  const [display, setDisplay] = useState(target.toString());
  const startedRef = useRef(false);
  useEffect(() => {
    if (inView && !startedRef.current) {
      startedRef.current = true;
      mv.set(0);
      const id = requestAnimationFrame(() => mv.set(target));
      return () => cancelAnimationFrame(id);
    }
  }, [inView, mv, target]);
  useEffect(() => spring.on('change', v => setDisplay(Math.round(v).toString())), [spring]);
  return <span ref={ref}>{prefix}{display}{suffix}</span>;
}

// ─── Fade-up on scroll ────────────────────────────────────────────────────────
function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Eyebrow label ────────────────────────────────────────────────────────────
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] mb-3" style={{ color: BRAND.accent }}>
      {children}
    </p>
  );
}

// ─── Section heading ──────────────────────────────────────────────────────────
function SectionH2({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <h2
      className={`text-[clamp(1.7rem,3.8vw,2.5rem)] font-bold tracking-tight leading-tight${center ? ' text-center' : ''}`}
      style={{ color: BRAND.text }}
    >
      {children}
    </h2>
  );
}

// ─── Homepage ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [heroIn, setHeroIn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setHeroIn(true), 60); return () => clearTimeout(t); }, []);

  const [wordIndex, setWordIndex] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setWordIndex(i => (i + 1) % ROTATING_WORDS.length), 2600);
    return () => clearInterval(id);
  }, []);

  // Signal to the floating CTA widget to hide when the page's own CTA is visible
  const ctaSectionRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ctaSectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        window.dispatchEvent(new CustomEvent(entry.isIntersecting ? 'home:cta-enter' : 'home:cta-leave'));
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      window.dispatchEvent(new CustomEvent('home:cta-leave'));
    };
  }, []);

  return (
    <div
      className="relative"
      data-story-canvas={HOME_HERO_SHEET_TRANSITION || undefined}
      style={HOME_HERO_SHEET_TRANSITION
        ? ({ background: BRAND.bg, color: BRAND.text, '--sc-bg': '11 26 18', '--sc-ink': '243 240 232', '--sc-acc': '143 217 174' } as React.CSSProperties)
        : { background: BRAND.bg, color: BRAND.text }}
    >

      {/* ════════════════════════════════════════════════ HERO — full-screen video ══ */}
      <section
        data-cursor-exclude
        data-home-hero
        data-story-frame="hero"
        className={HOME_HERO_SHEET_TRANSITION
          ? 'relative flex flex-col items-center justify-center text-center -mt-8 md:-mt-10'
          : 'relative flex flex-col items-center justify-center text-center -mt-8 md:-mt-10'}
        style={{
          minHeight: '100svh',
          marginLeft: 'calc(-50vw + 50%)',
          marginRight: 'calc(-50vw + 50%)',
          width: '100vw',
          ...(HOME_HERO_SHEET_TRANSITION ? { clipPath: 'inset(-100px 0 0 0)' } : {}),
        }}
      >
        {/* Full-bleed video — extends behind header */}
        <div
          className="absolute z-0"
          data-hero-media={HOME_HERO_SHEET_TRANSITION || undefined}
          style={HOME_HERO_SHEET_TRANSITION
            ? { top: '-100px', left: 0, right: 0, bottom: 0, transformOrigin: '50% 40%', willChange: 'transform' }
            : { top: '-100px', left: 0, right: 0, bottom: 0 }}
        >
          {/* Mobile: static thumbnail */}
          {HERO_VIDEO_ON_MOBILE ? (
            <HeroVideo />
          ) : (
            <>
          <div
            className="md:hidden w-full h-full bg-cover bg-center"
            style={{ backgroundImage: 'url(/images/hero-thumbnail.jpg)' }}
          />
          {/* Desktop: looping video */}
          <video
            autoPlay muted loop playsInline poster="/images/hero-thumbnail.jpg"
            className="hidden md:block w-full h-full object-cover"
          >
            <source src="/videos/hero.mp4" type="video/mp4" />
          </video>
            </>
          )}

          {HERO_MODERN ? (<div className="absolute inset-0 z-[1]" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.38) 50%, rgba(0,0,0,0.55) 100%)' }} />) : (<>
          {CLEAN_HERO && !HERO_COLOUR && (
            <div className="absolute inset-0 z-[1]" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0.60) 100%)' }} />
          )}
          {CLEAN_HERO && HERO_COLOUR && (<>
            <div className="absolute inset-0 z-[1]" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0.12) 30%, rgba(0,0,0,0.30) 62%, rgba(4,20,14,0.72) 100%)' }} />
            <div className="absolute inset-0 z-[1] pointer-events-none" style={{ background: 'radial-gradient(60% 38% at 50% 52%, rgba(16,120,80,0.38) 0%, rgba(10,60,40,0.18) 45%, transparent 75%)' }} />
          </>)}
          {/* Layer 1 — uniform base: ensures text is always legible regardless of video content */}
          <div className="absolute inset-0" style={{ background: CLEAN_HERO && HERO_COLOUR ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.46)' }} />
          {/* Layer 2 — directional vignette: darker at top (behind nav) and bottom edge */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(to bottom, rgba(0,0,0,0.30) 0%, transparent 35%, transparent 65%, rgba(0,0,0,0.35) 100%)',
            }}
          />
          {/* Layer 3 — subtle brand-green shimmer */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.06, 0.12, 0.06] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.20) 0%, transparent 55%)' }}
          />
          </>)}
        </div>

        {HOME_HERO_SHEET_TRANSITION && (<>
          {/* Scroll-driven dim + soft dissolve into the continuous canvas below. */}
          <div data-hero-dim aria-hidden className="pointer-events-none absolute inset-0 z-[2]" style={{ background: 'rgb(11 26 18)', opacity: 0 }} />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[34svh]" style={{ background: 'linear-gradient(to bottom, rgb(var(--sc-bg) / 0) 0%, rgb(var(--sc-bg) / 0.55) 55%, rgb(var(--sc-bg)) 100%)' }} />
        </>)}
        {HERO_MODERN ? (HOME_HERO_SHEET_TRANSITION
          ? <div data-hero-copy className="relative z-10 w-full" style={{ willChange: 'transform, opacity' }}><ModernHeroText word={ROTATING_WORDS[wordIndex]} show={heroIn} /></div>
          : <ModernHeroText word={ROTATING_WORDS[wordIndex]} show={heroIn} />) : (<>
        {/* Hero text */}
        <div className="relative z-10 px-5 sm:px-8 max-w-3xl mx-auto w-full">
          {/* Location chip */}
          {!CLEAN_HERO && <motion.span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[12px] font-semibold border mb-7"
            style={{
              background: 'rgba(248,252,249,0.12)',
              borderColor: 'rgba(221,243,228,0.28)',
              color: BRAND.onDark,
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
            }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={heroIn ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.14, duration: 0.4 }}
          >
            <span style={{ color: BRAND.accentSoft }}>●</span>
            Logan &amp; South Brisbane · Locally owned
          </motion.span>}

          {/* Headline */}
          <motion.h1
            className={CLEAN_HERO ? 'text-[clamp(2.6rem,8vw,5rem)] font-semibold leading-[1.05] tracking-[-0.03em]' : 'text-[clamp(3rem,8vw,5.75rem)] font-bold leading-[1.04] tracking-[-0.02em]'}
            style={{ color: BRAND.onDark, ...(CLEAN_HERO ? { fontFamily: SYSTEM_FONT } : {}) }}
            initial={{ opacity: 0, y: 22 }}
            animate={heroIn ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.22, duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          >
            Your{' '}
            {/* Rotating word — opacity crossfade in a fixed-width container so
                the animation never overlaps the "Your" text or shifts the comma. */}
            <span
              style={{
                display: 'inline-block',
                position: 'relative',
                verticalAlign: 'baseline',
                lineHeight: 'inherit',
                minWidth: '5ch',
                textAlign: 'left',
              }}
              aria-live="polite"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={ROTATING_WORDS[wordIndex]}
                  style={{ display: 'inline-block', color: BRAND.onDark, whiteSpace: 'nowrap' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                >
                  {ROTATING_WORDS[wordIndex].charAt(0).toUpperCase() + ROTATING_WORDS[wordIndex].slice(1)}
                </motion.span>
              </AnimatePresence>
              {/* Comma inside the span so it follows the word directly — no gap from minWidth */}
              ,
            </span>
            <br />
            <span style={{
              color: CLEAN_HERO && !HERO_COLOUR ? 'rgba(255,255,255,0.72)' : '#7BBFA0',
              ...(CLEAN_HERO && HERO_COLOUR ? { background: 'linear-gradient(90deg, #9BE7C0 0%, #5FCF98 50%, #A8E6CF 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent', textShadow: 'none' } : {}),
              padding: CLEAN_HERO ? '0 0 4px' : '0 10px 4px',
              display: 'inline-block',
            }}>looked after.</span>
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            className="mt-5 text-[1.1rem] md:text-[1.2rem] max-w-lg mx-auto leading-relaxed"
            style={{ color: BRAND.mutedOnDark }}
            initial={{ opacity: 0, y: 16 }}
            animate={heroIn ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.34, duration: 0.55 }}
          >
            {CLEAN_HERO ? (
              <span style={{ fontFamily: SYSTEM_FONT, color: 'rgba(255,255,255,0.82)' }}>{SERVICES_REFRESH ? REFRESH_HERO_SUB : 'Cleaning, yard care and more across Logan & South Brisbane.'}</span>
            ) : SERVICES_REFRESH ? (
              <>{REFRESH_HERO_SUB_WITH_PROMISE}</>
            ) : (<>
            Cleaning, yard care, dump runs, car detailing &amp; more.
            Get a real price in minutes — not a callback next week.
            </>)}
          </motion.p>

          {/* CTAs */}
          <motion.div
            className={CLEAN_HERO ? 'mt-10 flex flex-col items-center gap-4' : 'mt-9 flex flex-wrap justify-center gap-3'}
            initial={{ opacity: 0, y: 10 }}
            animate={heroIn ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.45, duration: 0.5 }}
          >
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/services"
                data-track="hero_quote_click"
                data-track-label="Homepage hero quote"
                className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold transition-all hover:brightness-[0.92]"
                style={CLEAN_HERO && HERO_COLOUR ? { background: 'linear-gradient(180deg, #22A06B 0%, #138A57 100%)', color: '#fff', fontFamily: SYSTEM_FONT, padding: '15px 34px', boxShadow: '0 8px 28px rgba(34,160,107,0.45), inset 0 1px 0 rgba(255,255,255,0.18)' } : CLEAN_HERO ? { background: '#fff', color: '#111', fontFamily: SYSTEM_FONT, padding: '15px 34px' } : { background: BRAND.accent, color: '#fff', boxShadow: '0 4px 14px rgba(15,61,46,0.20)' }}
              >
                Get a quote {!CLEAN_HERO && icons.arrowRight}
              </Link>
            </motion.div>
            {CLEAN_HERO ? (
              <Link href="/about" className={HERO_COLOUR ? 'inline-flex items-center rounded-full px-5 py-2.5 text-[14px] font-medium' : 'text-[14px] font-medium hover:underline'} style={HERO_COLOUR ? { color: 'rgba(255,255,255,0.92)', fontFamily: SYSTEM_FONT, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' } : { color: 'rgba(255,255,255,0.72)', fontFamily: SYSTEM_FONT }}>
                Meet the team
              </Link>
            ) : (
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                href="/about"
                className="inline-flex items-center rounded-full px-7 py-3.5 text-[15px] font-semibold border hover:bg-white/10 transition-colors"
                style={{ borderColor: 'rgba(221,243,228,0.28)', color: BRAND.onDark }}
              >
                Meet the team
              </Link>
            </motion.div>
            )}
          </motion.div>

          {/* Trust chips */}
          {CLEAN_HERO ? (
            HERO_COLOUR ? (
            <p className="mt-10 flex justify-center gap-4 text-[12.5px] tracking-wide" style={{ color: 'rgba(255,255,255,0.78)', fontFamily: SYSTEM_FONT }}>
              {['Vetted crew', 'NDIS-ready'].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5"><span style={{ color: '#5FCF98', fontSize: 11 }}>✓</span>{t}</span>
              ))}
            </p>
            ) : (
            <p className="mt-10 text-[12.5px] tracking-wide" style={{ color: 'rgba(255,255,255,0.55)', fontFamily: SYSTEM_FONT }}>
              Vetted crew · NDIS-ready
            </p>
            )
          ) : (
          <motion.div
            className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2"
            initial={{ opacity: 0 }}
            animate={heroIn ? { opacity: 1 } : {}}
            transition={{ delay: 0.60, duration: 0.5 }}
          >
            {TRUST.map(({ icon, label }, i) => (
              <motion.span
                key={label}
                className="inline-flex items-center gap-1.5 text-[13px]"
                style={{ color: BRAND.mutedOnDark }}
                initial={{ opacity: 0, y: 5 }}
                animate={heroIn ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.60 + i * 0.06 }}
              >
                <span style={{ color: BRAND.accentSoft }}>{icon}</span>
                {label}
              </motion.span>
            ))}
          </motion.div>
          )}
        </div>
        </>)}

        {/* Scroll cue */}
        {!CLEAN_HERO && <motion.div
          className="absolute bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5"
          style={{ color: BRAND.subtleOnDark }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 0.6 }}
        >
          <span className="text-[10px] uppercase tracking-widest font-medium">Scroll</span>
          <motion.div animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}>
            {icons.chevDown}
          </motion.div>
        </motion.div>}
        {HOME_HERO_SHEET_TRANSITION && <HeroScrollCue />}
      </section>

      {/* ════════════════════════════════════════════════════════ CONTENT ══ */}
      {HOME_MODERN_SECTIONS ? (HOME_HERO_SHEET_TRANSITION
        ? (HOME_STORY_SCENES && StoryScenes
          ? <StoryScenes ctaRef={ctaSectionRef} services={SERVICES} steps={STEPS} promises={PROMISES} hd={HOME_BA_HD_PHOTOS} accent={BRAND.accent} />
          : <StorySections ctaRef={ctaSectionRef} />)
        : <ModernSections ctaRef={ctaSectionRef} />) : (
      /* Clean white below the hero — no overlap, no floating band */
      <div className="relative overflow-hidden">

        {/* ── Stats band — flush below hero, no overlap ── */}
        <FadeUp>
          <div className="mx-auto max-w-5xl px-5 sm:px-8 pt-14">
            <div
              className="rounded-2xl px-6 py-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-center"
              style={{ background: BRAND.primary, boxShadow: '0 16px 44px rgba(15,61,46,0.22)' }}
            >
              {[
                { val: 6,   suf: '',    pre: '',  lbl: 'Services quoted online' },
                { val: 2,   suf: '',    pre: '',  lbl: 'Service regions' },
                { val: 4,   suf: 'h',   pre: '<', lbl: 'Weekday quote review' },
                { val: 0,   suf: '',    pre: '',  lbl: 'Surprise fees' },
              ].map(({ val, suf, pre, lbl }) => (
                <div key={lbl} className="flex flex-col items-center py-1">
                  <span className="text-[1.6rem] font-bold tabular-nums" style={{ color: BRAND.onDark }}>
                    <AnimatedStat target={val} suffix={suf} prefix={pre} />
                  </span>
                  <span className="text-[11px] mt-0.5" style={{ color: BRAND.subtleOnDark }}>{lbl}</span>
                </div>
              ))}
            </div>
          </div>
        </FadeUp>

        <div className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 pb-24 pt-20 space-y-24">

          {/* ── Real job proof ─────────────────────────────────────────── */}
          <section>
            <FadeUp className="text-center mb-8">
              <Eyebrow>Real work · Real results</Eyebrow>
              <SectionH2 center>See the difference</SectionH2>
              <p className="mt-3 text-[15px] max-w-lg mx-auto" style={{ color: BRAND.muted }}>
                A recent window clean completed by the Buds — real job photos, before and after.
              </p>
            </FadeUp>

            <FadeUp delay={0.08}>
              <div
                className="mx-auto max-w-3xl rounded-3xl border p-3 sm:p-4 md:p-5"
                style={{ background: BRAND.card, borderColor: BRAND.border }}
              >
                <div className="grid grid-cols-2 gap-3 md:gap-5">
                  {[
                    { label: 'Before', src: '/images/window-clean-before.webp', alt: 'Window before a Buds At Work window clean' },
                    { label: 'After', src: '/images/window-clean-after.webp', alt: 'Window after a Buds At Work window clean' },
                  ].map((photo) => (
                    <figure key={photo.label} className="relative overflow-hidden rounded-2xl">
                      <div className="relative aspect-[3/4] overflow-hidden">
                        <Image
                          src={photo.src}
                          alt={photo.alt}
                          fill
                          sizes="(max-width: 768px) 50vw, 480px"
                          className="object-cover"
                        />
                        <span
                          className="absolute left-2.5 top-2.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] shadow-sm"
                          style={{
                            background: photo.label === 'After' ? BRAND.accent : 'rgba(15,23,42,0.78)',
                            color: '#fff',
                          }}
                        >
                          {photo.label}
                        </span>
                      </div>
                    </figure>
                  ))}
                </div>

                <div className="flex flex-col gap-4 px-2 pb-2 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-3">
                  <div>
                    <p className="font-semibold text-[15px]" style={{ color: BRAND.text }}>Window clean — completed by the Buds</p>
                    <p className="mt-1 text-[12px] leading-relaxed" style={{ color: BRAND.muted }}>
                      Same job, photographed before and after the clean.
                    </p>
                  </div>
                  <Link
                    href="/services?service=windows"
                    data-track="homepage_proof_window_quote_click"
                    data-track-label="Homepage before after window quote"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-[14px] font-semibold transition-all hover:brightness-[0.92]"
                    style={{ background: BRAND.accent, color: '#fff' }}
                  >
                    Get a window quote {icons.arrowRight}
                  </Link>
                </div>
              </div>
            </FadeUp>
          </section>

          {/* ── Services grid ─────────────────────────────────────────── */}
          <section>
            <FadeUp className="text-center mb-10">
              <Eyebrow>{SERVICES_REFRESH ? 'Home, business & NDIS-ready' : 'Six services · One platform'}</Eyebrow>
              <SectionH2 center>What we do</SectionH2>
              <p className="mt-3 text-[15px] max-w-sm mx-auto" style={{ color: BRAND.muted }}>
                Pick a service and your live quote builds instantly.
              </p>
            </FadeUp>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              {SERVICES.map((s, i) => (
                <FadeUp key={s.key} delay={i * 0.055}>
                  <Link href={s.href} className="group block h-full">
                    <motion.div
                      whileHover={{ y: -5, boxShadow: '0 14px 36px rgba(15,61,46,0.11)' }}
                      whileTap={{ scale: 0.97 }}
                      className="relative h-full rounded-2xl p-5 md:p-6 border transition-shadow duration-200"
                      style={{ background: BRAND.card, borderColor: BRAND.border }}
                    >
                      {s.popular && (
                        <span
                          className="absolute top-3 right-3 text-[10px] font-semibold rounded-full px-2 py-0.5 select-none"
                          style={{ background: BRAND.accentSoft, color: BRAND.primary }}
                        >
                          Popular
                        </span>
                      )}
                      <div
                        className="inline-flex items-center justify-center w-11 h-11 rounded-xl mb-4"
                        style={{ background: BRAND.surfaceAlt, color: BRAND.primary }}
                      >
                        {s.icon}
                      </div>
                      <p className="font-semibold text-[15px]" style={{ color: BRAND.text }}>{s.label}</p>
                      <p className="text-[12px] mt-0.5" style={{ color: BRAND.muted }}>{s.priceLine ?? `From $${s.from}`}</p>

                      <div
                        className="mt-2 flex items-center gap-1 text-[13px] font-medium opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-150"
                        style={{ color: BRAND.accent }}
                      >
                        Get quote {icons.arrowRight}
                      </div>
                    </motion.div>
                  </Link>
                </FadeUp>
              ))}
            </div>
          </section>

          {/* ── How it works ──────────────────────────────────────────── */}
          <section>
            <FadeUp className="text-center mb-12">
              <Eyebrow>Three steps · Under two minutes to quote</Eyebrow>
              <SectionH2 center>Quoting that makes sense</SectionH2>
              <p className="mt-3 text-[15px] max-w-sm mx-auto" style={{ color: BRAND.muted }}>
                No callbacks, no guesswork. Build it yourself — we confirm within hours.
              </p>
            </FadeUp>

            {/* Steps — equal-height bordered grid (Craft-style) */}
            <div
              className="grid md:grid-cols-3 rounded-2xl overflow-hidden border"
              style={{ borderColor: BRAND.border }}
            >
              {STEPS.map((step, i) => (
                <FadeUp key={step.n} delay={i * 0.09}>
                  <div
                    className="p-7 md:p-8 h-full border-b md:border-b-0 md:border-r last:border-0 flex flex-col"
                    style={{ background: i === 1 ? BRAND.surfaceAlt : BRAND.card, borderColor: BRAND.border }}
                  >
                    <span
                      className="text-[10px] font-bold uppercase tracking-[0.16em]"
                      style={{ color: BRAND.accent }}
                    >
                      Step {step.n}
                    </span>
                    <h3 className="mt-2 text-[1.05rem] font-bold" style={{ color: BRAND.text }}>{step.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed flex-1" style={{ color: BRAND.muted }}>{step.body}</p>

                    {/* Tool hint — inline at bottom of each step card */}
                    <div className="mt-5 pt-4 border-t flex items-center gap-2.5" style={{ borderColor: BRAND.border }}>
                      <div
                        className="flex-shrink-0 flex items-center justify-center w-7 h-7 rounded-lg"
                        style={{ background: BRAND.accentSoft, color: BRAND.primary }}
                      >
                        {step.tool.icon}
                      </div>
                      <p className="text-[12px] leading-snug" style={{ color: BRAND.muted }}>{step.tool.label}</p>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </section>

          {/* ── About + trust ───────────────────────────────────────────── */}
          <section>
            <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-stretch">
              <FadeUp className="flex flex-col justify-center">
                <Eyebrow>Who are Buds?</Eyebrow>
                <SectionH2>Your local crew,<br />not a faceless platform.</SectionH2>
                <p className="mt-4 text-[15px] leading-relaxed" style={{ color: BRAND.muted }}>
                  We&apos;re a small team based in Logan. When you book with us, you&apos;re dealing with real people
                  who take pride in the work — not an algorithm dispatching whoever&apos;s closest.
                </p>
                <p className="mt-3 text-[13px] leading-relaxed" style={{ color: BRAND.muted }}>
                  Every booking also helps us build practical local work opportunities as Buds grows.
                </p>
                <motion.div className="mt-6" whileHover={{ x: 4 }} transition={{ type: 'spring', stiffness: 300 }}>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 text-[14px] font-semibold hover:opacity-75 transition-opacity"
                    style={{ color: BRAND.primary }}
                  >
                    Meet the Buds {icons.arrowRight}
                  </Link>
                </motion.div>
              </FadeUp>

              <FadeUp delay={0.1}>
                <div
                  data-cursor-card
                  className="rounded-2xl p-7 border h-full flex flex-col justify-center"
                  style={{ background: BRAND.surface, borderColor: BRAND.border }}
                >
                  <p className="text-[12px] font-semibold uppercase tracking-[0.12em] mb-5" style={{ color: BRAND.accent }}>What you can expect</p>
                  <ul className="space-y-4">
                    {PROMISES.map((p, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span
                          className="flex-shrink-0 mt-0.5 w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ background: BRAND.accentSoft, color: BRAND.primary }}
                        >
                          {icons.check}
                        </span>
                        <span className="text-[14px] leading-snug" style={{ color: BRAND.text }}>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeUp>
            </div>
          </section>

          {/* ── Final CTA — dark, full-width ──────────────────────────── */}
          <div ref={ctaSectionRef}>
          <FadeUp>
            <section
              className="rounded-3xl px-8 py-14 md:py-20 text-center relative overflow-hidden"
              style={{ background: BRAND.primary }}
            >
              {/* Orb decorations */}
              <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full" style={{ background: `radial-gradient(circle, ${BRAND.accent}35, transparent 70%)` }} />
              <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.06), transparent 70%)' }} />

              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] mb-5" style={{ color: BRAND.accentSoft }}>
                  No payment until you confirm
                </p>
                <h2
                  className="text-[clamp(2.2rem,5vw,3.75rem)] font-bold tracking-tight leading-tight"
                  style={{ color: BRAND.onDark }}
                >
                  Ready to get<br />started?
                </h2>
                <p className="mt-4 text-[15px] max-w-sm mx-auto" style={{ color: BRAND.subtleOnDark }}>
                  Pick a service and build your free quote.
                  We&apos;ll lock in your price for 7 days.
                </p>
                <div className="mt-9 flex justify-center">
                  <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                    <Link
                      href="/services"
                      data-track="final_quote_click"
                      data-track-label="Homepage final quote"
                      className="inline-flex items-center gap-2 rounded-full px-8 py-4 text-[15px] font-semibold shadow-xl transition-shadow hover:shadow-2xl"
                      style={{ background: BRAND.accent, color: '#fff' }}
                    >
                      Get a free quote {icons.arrowRight}
                    </Link>
                  </motion.div>
                </div>
              </div>
            </section>
          </FadeUp>
          </div>

        </div>
      </div>
      )}
    </div>
  );
}


/**
 * Hero video on every screen size (1 Nov 2026). Mobile used to get a still image only.
 * Set false to go back to image-on-mobile, video-on-desktop.
 */
const HERO_VIDEO_ON_MOBILE = true;
// Clean hero: one headline, one line, one button. Set false to restore the old hero.
const CLEAN_HERO = true;
// Colour pass on the clean hero (green accents, lighter overlay). Set false for the plain clean hero.
const HERO_COLOUR = true;
// Modern hero: white headline, one green accent word, solid white pill, even scrim. Set false for the HERO_COLOUR version.
const HERO_MODERN = true;
const MODERN_GREEN = '#5FD39A';

function ModernHeroText({ word, show }: { word: string; show: boolean }) {
  const font = 'var(--font-inter), -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI", Roboto, sans-serif';
  const w = word.charAt(0).toUpperCase() + word.slice(1);
  return (
    <motion.div
      className="relative z-10 px-6 sm:px-8 max-w-4xl mx-auto w-full text-center"
      style={{ fontFamily: font }}
      initial={{ opacity: 0, y: 16 }}
      animate={show ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <h1
        className="font-semibold text-white"
        style={{ fontSize: 'clamp(2.5rem, 7.5vw, 5.5rem)', lineHeight: 1.05, letterSpacing: '-0.035em' }}
      >
        <span className="block relative overflow-hidden" style={{ height: '1.12em' }} aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={w}
              className="absolute inset-x-0 top-0 whitespace-nowrap"
              initial={{ y: '0.5em', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-0.5em', opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              Your <span style={{ color: MODERN_GREEN }}>{w}</span>,
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="block">looked after.</span>
      </h1>
      <p className="mt-5 mx-auto max-w-md text-[17px] md:text-[19px] leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
        Clear View Launch — $180 for 12 windows, inside and out, in Logan &amp; South Brisbane.
      </p>
      <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-5">
        <Link
          href={CLEAR_VIEW_LAUNCH.href}
          data-track="hero_clear_view_click"
          data-track-label="Homepage hero Clear View package"
          className="inline-flex w-full max-w-xs items-center justify-center rounded-full text-white text-[16px] font-semibold px-8 py-3.5 transition-opacity hover:opacity-90 sm:w-auto"
          style={{ background: BRAND.accent, boxShadow: '0 4px 18px rgba(28,124,84,0.35)' }}
        >
          Book the $180 clean
        </Link>
        <Link href="#clear-view" className="text-[15px] font-medium text-white/80 hover:text-white transition-colors">
          See what&apos;s included
        </Link>
      </div>
      <p className="mt-10 text-[12px] tracking-wide" style={{ color: 'rgba(255,255,255,0.5)' }}>
        Work done by supervised NDIS participants
      </p>
    </motion.div>
  );
}
const SYSTEM_FONT = 'var(--font-inter), -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif';

function HeroVideo() {
  const ref = React.useRef<HTMLVideoElement>(null);
  const [src, setSrc] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Respect reduced motion: keep the poster.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setSrc(window.matchMedia('(max-width: 767px)').matches ? '/videos/hero-mobile.mp4' : '/videos/hero.mp4');
  }, []);

  React.useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    // iOS needs the muted property set (not just the attribute) before play().
    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
    const tryPlay = () => { const p = v.play(); if (p && typeof p.catch === 'function') p.catch(() => {}); };
    tryPlay();
    // Low Power Mode or a blocked autoplay: try again on the first touch or scroll.
    const retry = () => { if (v.paused) tryPlay(); };
    const opts = { passive: true } as AddEventListenerOptions;
    window.addEventListener('touchstart', retry, opts);
    window.addEventListener('scroll', retry, opts);
    window.addEventListener('click', retry);
    const onVis = () => { if (document.visibilityState === 'visible') retry(); };
    document.addEventListener('visibilitychange', onVis);
    v.addEventListener('canplay', retry);
    return () => {
      window.removeEventListener('touchstart', retry);
      window.removeEventListener('scroll', retry);
      window.removeEventListener('click', retry);
      document.removeEventListener('visibilitychange', onVis);
      v.removeEventListener('canplay', retry);
    };
  }, [src]);

  return (
    <video
      ref={ref}
      key={src ?? 'poster'}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster="/images/hero-thumbnail.jpg"
      className="block w-full h-full object-cover"
      src={src ?? undefined}
      aria-hidden
    />
  );
}


// ─── Modern sections (HOME_MODERN_SECTIONS) ──────────────────────────────────
const MS_FONT = 'var(--font-inter), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
const MS_GREEN = '#15803D';

function MsHeading({ title, sub }: { title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <FadeUp className="text-center">
      <h2 className="text-[clamp(1.9rem,6vw,3rem)] font-semibold leading-[1.1] text-neutral-900" style={{ letterSpacing: '-0.03em' }}>{title}</h2>
      {sub && <p className="mt-3 mx-auto max-w-md text-[16px] leading-relaxed text-neutral-500">{sub}</p>}
    </FadeUp>
  );
}

function MsLink({ href, children, track }: { href: string; children: React.ReactNode; track?: string }) {
  return (
    <Link href={href} data-track={track} className="inline-flex items-center gap-1 text-[15px] font-medium hover:opacity-70 transition-opacity" style={{ color: MS_GREEN }}>
      {children} <span aria-hidden>→</span>
    </Link>
  );
}

// Full-screen section shell (HOME_FULLSCREEN_SECTIONS): one section per phone screen,
// content centred, top padding clears the sticky header, bottom clears the floating pill.
const FS_SECTION = 'min-h-screen min-h-[100svh] flex flex-col justify-center pt-[76px] pb-[88px] snap-start';

// Soft card grid for "What we do" (HOME_RICH_SERVICES).
function RichServices() {
  const reduce = useReducedMotion();
  return (
    <motion.ul
      className="mt-6 [@media(max-height:700px)]:mt-4 mx-auto grid max-w-xl grid-cols-2 gap-3 [@media(max-height:700px)]:gap-2.5"
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      variants={{ show: { transition: { staggerChildren: 0.06 } } }}
    >
      {SERVICES.map((s) => (
        <motion.li
          key={s.key}
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } } }}
        >
          <Link href={s.href} className="block h-full">
            <motion.div
              whileTap={reduce ? undefined : { scale: 0.96 }}
              whileHover={reduce ? undefined : { y: -3 }}
              className="relative flex h-full flex-col rounded-[20px] border border-neutral-200/70 bg-white p-4 [@media(max-height:700px)]:p-3 shadow-[0_6px_24px_-12px_rgba(21,128,61,0.28)]"
            >
              {s.key === 'windows' && (
                <span className="absolute right-2.5 top-2.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold" style={{ background: 'rgba(21,128,61,0.1)', color: MS_GREEN }}>Most popular</span>
              )}
              <span className="flex h-10 w-10 [@media(max-height:700px)]:h-8 [@media(max-height:700px)]:w-8 items-center justify-center rounded-[12px]" style={{ background: 'rgba(21,128,61,0.1)', color: MS_GREEN }}>{s.icon}</span>
              <span className="mt-3 [@media(max-height:700px)]:mt-2 text-[15px] [@media(max-height:700px)]:text-[14px] font-semibold leading-snug text-neutral-900" style={{ letterSpacing: '-0.01em' }}>{s.label}</span>
              <span className="mt-auto pt-1.5 flex items-baseline justify-between">
                {s.priceLine
                  ? <span className="text-[13px] text-neutral-500">{s.priceLine}</span>
                  : <span className="text-[13px] text-neutral-500">From <span className="text-[16px] font-semibold tabular-nums text-neutral-900">${s.from}</span></span>}
                <span aria-hidden className="text-[15px]" style={{ color: MS_GREEN }}>›</span>
              </span>
            </motion.div>
          </Link>
        </motion.li>
      ))}
    </motion.ul>
  );
}

function StoryFade({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.15, margin: '0px 0px -8% 0px' });
  const [shown, setShown] = useState(false);
  useEffect(() => { if (inView) setShown(true); }, [inView]);
  // Fallback so a missed observer never leaves a chapter invisible.
  useEffect(() => {
    const t = window.setTimeout(() => setShown(true), 1800 + Math.round(delay * 1000));
    return () => window.clearTimeout(t);
  }, [delay]);
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 18 }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function HeroScrollCue() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      data-hero-cue
      className="pointer-events-none absolute left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2"
      style={{ bottom: HOME_STORY_SCENES ? 'calc(2.25rem + env(safe-area-inset-bottom))' : '8rem', color: 'rgba(255,255,255,0.5)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden
    >
      <span className="text-[10px] font-medium uppercase tracking-[0.22em]">Scroll</span>
      <motion.div
        className="flex flex-col items-center gap-1"
        animate={reduce ? undefined : { y: [0, 6, 0], opacity: [0.45, 0.75, 0.45] }}
        transition={reduce ? undefined : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="block h-7 w-px bg-white/50" />
        <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden>
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.div>
    </motion.div>
  );
}

const STORY_BLEED: React.CSSProperties = {
  fontFamily: MS_FONT,
  marginLeft: 'calc(-50vw + 50%)',
  marginRight: 'calc(-50vw + 50%)',
  width: '100vw',
};

function StoryHeading({
  eyebrow,
  eyebrowClassName = 'text-[12px] font-medium tracking-[0.18em] text-neutral-500',
  title,
  titleClassName = 'mt-3 text-[clamp(2.2rem,8vw,3.5rem)] font-bold leading-[1.05] text-neutral-900',
  periodColor = MS_GREEN,
  sub,
  subClassName = 'mt-3 mx-auto max-w-md text-[16px] leading-relaxed text-neutral-500',
}: {
  eyebrow: string;
  eyebrowClassName?: string;
  title: React.ReactNode;
  titleClassName?: string;
  periodColor?: string;
  sub?: React.ReactNode;
  subClassName?: string;
}) {
  return (
    <StoryFade className="text-center px-6">
      <p className={eyebrowClassName}>{eyebrow}</p>
      <h2 className={titleClassName} style={{ letterSpacing: '-0.04em' }}>
        {title}<span style={{ color: periodColor }}>.</span>
      </h2>
      {sub && <p className={subClassName}>{sub}</p>}
    </StoryFade>
  );
}

function StorySections({ ctaRef }: { ctaRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="relative z-10" style={STORY_BLEED}>
      <div className="bg-white px-5 pb-4 pt-6">
        <ClearViewOfferCard track="homepage_story_clear_view_card" />
      </div>
      {/* Frame 2 — What we do */}
      <section
        data-story-frame="services"
        className="relative z-10 flex min-h-[100svh] flex-col justify-center bg-white pt-16 pb-12 md:py-20 rounded-t-[28px] md:rounded-t-[36px] -mt-7 md:-mt-9 shadow-[0_-12px_32px_rgba(0,0,0,0.18)]"
      >
        <StoryHeading
          eyebrow="OUR SERVICES"
          title="What we do"
          sub={SERVICES_REFRESH ? REFRESH_SERVICES_INTRO : 'Practical services to make your life easier.'}
        />
        <div className="w-full">
          <ServicesCoverflow services={SERVICES} />
        </div>
      </section>

      {/* Frame 3 — See the difference */}
      <section
        data-story-frame="proof"
        className="flex min-h-[100svh] flex-col justify-center px-6 py-20 md:py-28"
        style={{ background: '#F6F5F1' }}
      >
        <StoryHeading
          eyebrow="REAL RESULTS"
          title="See the difference"
          sub="A recent window clean by the Buds."
        />
        <StoryFade delay={0.1} className="mt-8 md:mt-10">
          <BeforeAfterSlider
            fitScreen
            before={HOME_BA_HD_PHOTOS
              ? { src: '/images/window-clean-before-hd.webp', alt: 'Dirty, streaky verandah window before a Buds At Work clean' }
              : { src: '/images/window-clean-before.webp', alt: 'Window before a Buds At Work window clean' }}
            after={HOME_BA_HD_PHOTOS
              ? { src: '/images/window-clean-after-hd.webp', alt: 'The same verandah window sparkling clean after a Buds At Work clean' }
              : { src: '/images/window-clean-after.webp', alt: 'Window after a Buds At Work window clean' }}
          />
        </StoryFade>
        <StoryFade delay={0.18} className="mt-7 flex flex-col items-center gap-3 text-center">
          <MsLink href="/services?service=windows" track="homepage_proof_window_quote_click">Get a window quote</MsLink>
          {SERVICES_REFRESH && (
            <MsLink href="/services/windows" track="homepage_window_learn_more">Learn more about window cleaning</MsLink>
          )}
        </StoryFade>
      </section>

      {/* Frame 4 — Quoting that makes sense */}
      <section
        data-story-frame="steps"
        className="flex min-h-[100svh] flex-col justify-center bg-white px-6 py-20 md:py-28"
      >
        <StoryHeading
          eyebrow="HOW IT WORKS"
          title="Quoting that makes sense"
          sub="No callbacks, no guesswork."
        />
        <div className="mt-12 mx-auto w-full max-w-3xl grid gap-0 md:grid-cols-3 md:gap-12">
          {STEPS.map((step, i) => (
            <StoryFade key={step.n} delay={[0.08, 0.16, 0.24][i] ?? 0.08}>
              <div className={i === 0 ? 'pt-0' : 'border-t border-neutral-200/70 pt-5 md:border-t-0 md:pt-0'}>
                <div className="text-[13px] font-semibold tabular-nums tracking-[0.08em]" style={{ color: MS_GREEN }}>{step.n}</div>
                <h3 className="mt-3 text-[22px] font-semibold leading-snug text-neutral-900" style={{ letterSpacing: '-0.02em' }}>{step.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-neutral-500">{step.body}</p>
              </div>
            </StoryFade>
          ))}
        </div>
      </section>

      {/* Frame 5 — Your local crew */}
      <section
        data-story-frame="crew"
        className="flex min-h-[100svh] flex-col justify-center px-6 py-24 md:py-32 text-white"
        style={{ background: '#0D1F15' }}
      >
        <StoryHeading
          eyebrow="WHO WE ARE"
          eyebrowClassName="text-[12px] font-medium tracking-[0.18em] text-emerald-300/80"
          title={<>Your local crew,<br />not a faceless platform</>}
          titleClassName="mt-3 text-[clamp(2.2rem,8vw,3.5rem)] font-bold leading-[1.05] text-white"
          periodColor="#6EE7B7"
          sub="A small team based in Logan. Real people who take pride in the work."
          subClassName="mt-4 mx-auto max-w-md text-[16px] leading-relaxed text-white/70"
        />
        <StoryFade delay={0.12}>
          <ul className="mt-10 mx-auto max-w-md space-y-4">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-start gap-3 text-[16px] text-white/90">
                <span aria-hidden className="mt-[2px] text-[14px] text-emerald-300">✓</span>{p}
              </li>
            ))}
          </ul>
        </StoryFade>
        <StoryFade delay={0.2} className="mt-10 text-center">
          <Link href="/about" className="inline-flex items-center gap-1 text-[15px] font-medium text-white transition-colors hover:text-emerald-300">
            Meet the Buds <span aria-hidden>→</span>
          </Link>
        </StoryFade>
      </section>

      {/* Frame 6 — Ready when you are */}
      <section
        data-story-frame="finale"
        className="flex min-h-[100svh] flex-col items-center justify-center bg-white px-6 py-24 md:py-32 text-center"
      >
        <div ref={ctaRef} className="flex w-full flex-col items-center">
        <StoryFade>
          <h2
            className="text-[clamp(2.5rem,9vw,4.5rem)] font-bold leading-[1.03] text-neutral-900"
            style={{ letterSpacing: '-0.04em' }}
          >
            Ready when you are<span style={{ color: MS_GREEN }}>.</span>
          </h2>
          <p className="mt-5 mx-auto max-w-sm text-[17px] text-neutral-500">Build your free quote in minutes. Price locked for 7 days.</p>
          <div className="mt-10">
            <Link
              href="/services"
              data-track="final_quote_click"
              data-track-label="Homepage final quote"
              className="inline-flex items-center rounded-full px-8 py-3.5 text-[16px] font-semibold text-white transition-opacity hover:opacity-90"
              style={{ background: BRAND.accent, boxShadow: '0 4px 18px rgba(28,124,84,0.35)' }}
            >
              Book a service
            </Link>
          </div>
          <p className="mt-5 text-[13px] text-neutral-400">No payment until you confirm.</p>
        </StoryFade>
        </div>
      </section>
    </div>
  );
}

function ModernSections({ ctaRef }: { ctaRef: React.RefObject<HTMLDivElement | null> }) {
  // Gentle snapping so a full-screen section settles in frame (proximity, never traps).
  useEffect(() => {
    if (!HOME_FULLSCREEN_SECTIONS) return;
    const html = document.documentElement;
    const prev = html.style.scrollSnapType;
    html.style.scrollSnapType = 'y proximity';
    return () => { html.style.scrollSnapType = prev; };
  }, []);
  // Hide the floating quote pill while the "Get a window quote" link is on screen.
  const baLinkRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = baLinkRef.current;
    if (!HOME_FULLSCREEN_SECTIONS || !el) return;
    const obs = new IntersectionObserver(([e]) => {
      window.dispatchEvent(new CustomEvent(e.isIntersecting ? 'home:cta-enter' : 'home:cta-leave'));
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const stats = [
    { val: 6, suf: '', pre: '', lbl: 'Services online' },
    { val: 2, suf: '', pre: '', lbl: 'Regions' },
    { val: 4, suf: 'h', pre: '<', lbl: 'Quote review' },
    { val: 0, suf: '', pre: '', lbl: 'Surprise fees' },
  ];
  return (
    <div
      className="bg-white"
      style={{ fontFamily: MS_FONT }}
    >
      {/* Stats — light inline row (HOME_STATS_ROW) */}
      {HOME_STATS_ROW && (
      <FadeUp>
        <div className="mx-auto max-w-4xl px-6 pt-16 pb-4 grid grid-cols-4 gap-2 text-center">
          {stats.map(({ val, suf, pre, lbl }) => (
            <div key={lbl}>
              <div className="text-[clamp(1.6rem,6vw,2.5rem)] font-semibold tabular-nums text-neutral-900" style={{ letterSpacing: '-0.03em' }}>
                <AnimatedStat target={val} suffix={suf} prefix={pre} />
              </div>
              <div className="mt-1 text-[11.5px] leading-tight text-neutral-500">{lbl}</div>
            </div>
          ))}
        </div>
      </FadeUp>
      )}

      <div className="mx-auto max-w-5xl pt-16 pb-28 space-y-28">
        <section className="px-5 sm:px-6">
          <ClearViewOfferCard track="homepage_clear_view_card" />
        </section>
        {(() => {
          const baSection = (<React.Fragment key="ba">
        {/* Before / after */}
        <section className={HOME_FULLSCREEN_SECTIONS ? FS_SECTION : undefined}>
          <div className="px-6"><MsHeading title="See the difference" sub="A recent window clean by the Buds." /></div>
          {HOME_BA_SLIDER ? (
            <FadeUp delay={0.06}>
              <div className="mt-8">
                <BeforeAfterSlider
                  fitScreen={HOME_FULLSCREEN_SECTIONS}
                  before={HOME_BA_HD_PHOTOS
                    ? { src: '/images/window-clean-before-hd.webp', alt: 'Dirty, streaky verandah window before a Buds At Work clean' }
                    : { src: '/images/window-clean-before.webp', alt: 'Window before a Buds At Work window clean' }}
                  after={HOME_BA_HD_PHOTOS
                    ? { src: '/images/window-clean-after-hd.webp', alt: 'The same verandah window sparkling clean after a Buds At Work clean' }
                    : { src: '/images/window-clean-after.webp', alt: 'Window after a Buds At Work window clean' }}
                />
              </div>
            </FadeUp>
          ) : (
          <FadeUp delay={0.06}>
            <div className="mt-8 grid grid-cols-2 gap-2 px-2 sm:px-6">
              {[
                { label: 'Before', src: '/images/window-clean-before.webp', alt: 'Window before a Buds At Work window clean' },
                { label: 'After', src: '/images/window-clean-after.webp', alt: 'Window after a Buds At Work window clean' },
              ].map((photo) => (
                <figure key={photo.label} className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-neutral-100">
                  <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 50vw, 480px" className="object-cover" />
                  <figcaption className="absolute left-3 bottom-3 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                    {photo.label}
                  </figcaption>
                </figure>
              ))}
            </div>
          </FadeUp>
          )}
          <div ref={baLinkRef} className="mt-6 flex flex-col items-center gap-3 text-center">
            <MsLink href={CLEAR_VIEW_LAUNCH.href} track="homepage_proof_window_quote_click">Book the $180 clean</MsLink>
            {SERVICES_REFRESH && (
              <MsLink href="/services/windows" track="homepage_window_learn_more">Learn more about window cleaning</MsLink>
            )}
          </div>
        </section>

          </React.Fragment>);
          const servicesSection = (<React.Fragment key="services">
        {/* Services — clean list */}
        <section className={HOME_SERVICES_COVERFLOW ? (HOME_SERVICES_FIRST ? 'bg-white px-6 pt-0 pb-12 md:pb-16' : 'bg-white px-6 py-12 md:py-16') : HOME_FULLSCREEN_SECTIONS ? `px-6 ${FS_SECTION}` : 'px-6'}>
          {HOME_SERVICES_CAROUSEL ? (
            <>
              <FadeUp className="text-center">
                <p className="text-[12px] font-medium tracking-[0.18em] text-neutral-500">OUR SERVICES</p>
                <h2 className="mt-2 text-[clamp(2.2rem,8vw,3.5rem)] font-bold leading-[1.05] text-neutral-900" style={{ letterSpacing: '-0.04em' }}>What we do<span style={{ color: MS_GREEN }}>.</span></h2>
                <p className="mt-2.5 mx-auto max-w-md text-[16px] [@media(max-height:700px)]:text-[15px] leading-relaxed text-neutral-500">{SERVICES_REFRESH ? REFRESH_SERVICES_INTRO : 'Practical services to make your life easier.'}</p>
              </FadeUp>
              <div className={HOME_CAROUSEL_CLEAN_BG ? '-mx-10 md:mx-0' : '-mx-6 md:mx-0'}>{HOME_SERVICES_COVERFLOW ? <ServicesCoverflow services={SERVICES} /> : <ServicesCarousel services={SERVICES} />}</div>
              {SERVICES_REFRESH && (
                <nav aria-label="Service pages" className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-center text-[14px]">
                  {[
                    { href: '/services/windows', label: 'Window cleaning', track: 'homepage_window_learn_more' },
                    { href: '/services/cleaning', label: 'House cleaning', track: 'homepage_cleaning_learn_more' },
                    { href: '/services/yard', label: 'Yard care', track: 'homepage_yard_learn_more' },
                    { href: '/services/auto', label: 'Car detailing', track: 'homepage_auto_learn_more' },
                  ].map((item) => (
                    <MsLink key={item.href} href={item.href} track={item.track}>{item.label}</MsLink>
                  ))}
                </nav>
              )}
            </>
          ) : (<>
          <MsHeading title="What we do" sub="Pick a service and see your price instantly." />
          {HOME_RICH_SERVICES ? <RichServices /> : (
          <FadeUp delay={0.06}>
            <ul className={`${HOME_FULLSCREEN_SECTIONS ? 'mt-6' : 'mt-8'} mx-auto max-w-xl divide-y divide-neutral-200/70`}>
              {SERVICES.map((s) => (
                <li key={s.key}>
                  <Link href={s.href} className={`group flex items-center gap-4 ${HOME_FULLSCREEN_SECTIONS ? 'py-3 [@media(min-height:740px)]:py-4' : 'py-4'}`}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-800">{s.icon}</span>
                    <span className="flex-1 text-[16px] font-medium text-neutral-900">{s.label}</span>
                    <span className="text-[14px] text-neutral-500 tabular-nums">{s.priceLine ?? `From $${s.from}`}</span>
                    <span aria-hidden className="text-neutral-300 group-hover:text-neutral-500 transition-colors">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </FadeUp>
          )}
          </>)}
        </section>

          </React.Fragment>);
          return HOME_SERVICES_FIRST ? [servicesSection, baSection] : [baSection, servicesSection];
        })()}
        {/* How it works */}
        <section className="px-6">
          <MsHeading title="Quoting that makes sense" sub="No callbacks, no guesswork." />
          <div className="mt-10 mx-auto max-w-3xl grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, i) => (
              <FadeUp key={step.n} delay={i * 0.06}>
                <div className="text-center md:text-left">
                  <div className="text-[13px] font-medium tabular-nums" style={{ color: MS_GREEN }}>{Number(step.n)}</div>
                  <h3 className="mt-1 text-[18px] font-semibold text-neutral-900" style={{ letterSpacing: '-0.02em' }}>{step.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-neutral-500">{step.body}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </section>

        {/* About + promises */}
        <section className="px-6">
          <MsHeading title={<>Your local crew,<br />not a faceless platform.</>} sub="A small team based in Logan. Real people who take pride in the work." />
          <FadeUp delay={0.06}>
            <ul className="mt-8 mx-auto max-w-md space-y-3">
              {PROMISES.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15px] text-neutral-700">
                  <span aria-hidden className="mt-[2px] text-[13px]" style={{ color: MS_GREEN }}>✓</span>{p}
                </li>
              ))}
            </ul>
          </FadeUp>
          <div className="mt-7 text-center"><MsLink href="/about">Meet the Buds</MsLink></div>
        </section>

        {/* Final CTA — quiet */}
        <div ref={ctaRef} className="px-6">
          <FadeUp>
            <section className="text-center">
              <h2 className="text-[clamp(2.2rem,7vw,3.75rem)] font-semibold leading-[1.05] text-neutral-900" style={{ letterSpacing: '-0.035em' }}>Ready when you are.</h2>
              <p className="mt-4 mx-auto max-w-sm text-[16px] text-neutral-500">Build your free quote in minutes. Price locked for 7 days.</p>
              <div className="mt-8">
                <Link href="/services" data-track="final_quote_click" data-track-label="Homepage final quote" className="inline-flex items-center rounded-full bg-neutral-900 px-8 py-3.5 text-[16px] font-medium text-white hover:opacity-90 transition-opacity">
                  Get a quote
                </Link>
              </div>
              <p className="mt-4 text-[13px] text-neutral-400">No payment until you confirm.</p>
            </section>
          </FadeUp>
        </div>
      </div>
    </div>
  );
}
