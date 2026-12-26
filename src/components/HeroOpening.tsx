'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export function HeroOpening() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative flex min-h-[88vh] flex-col items-center justify-center px-5 pt-10 pb-14 text-center sm:px-8">
      {/* Subtle match badge */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-6 inline-flex items-center gap-2 border border-stadium-neon/40 bg-stadium-charcoal/80 px-4 py-1.5"
      >
        <span className="h-2 w-2 rounded-full bg-stadium-neon shadow-[0_0_10px_#22C55E]" />
        <span className="font-condensed text-xs font-bold uppercase tracking-[0.26em] text-stadium-lime sm:text-sm">
          JNTUH Manthani • Ready for the toss?
        </span>
      </motion.div>

      {/* Subtle animated cricket ball crest */}
      <motion.div
        className="relative mb-6"
        initial={prefersReduced ? false : { scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  y: [0, -7, 0],
                  rotate: [0, 8, 0, -6, 0],
                }
          }
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative mx-auto flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20"
        >
          <div className="absolute inset-0 rounded-full bg-stadium-neon/20 blur-xl" />
          <svg
            viewBox="0 0 80 80"
            className="relative h-14 w-14 drop-shadow-[0_0_18px_rgba(239,68,68,0.55)] sm:h-16 sm:w-16"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="heroBall" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#F87171" />
                <stop offset="45%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#7F1D1D" />
              </radialGradient>
            </defs>
            <circle cx="40" cy="40" r="34" fill="url(#heroBall)" />
            <path
              d="M23 13 C36 30, 36 50, 23 67"
              stroke="#FEF3C7"
              strokeWidth="2.4"
              strokeDasharray="4 3"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M29 10 C42 29, 42 51, 29 70"
              stroke="#FEF3C7"
              strokeWidth="1.6"
              strokeDasharray="4 3"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
            <circle cx="28" cy="26" r="5" fill="white" opacity="0.22" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Exact opening message requested by the user */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="mx-auto max-w-2xl"
      >
        <h1 className="font-display text-[clamp(3.1rem,11vw,6.2rem)] leading-[0.94] tracking-[0.03em] text-stadium-chalk drop-shadow-[0_4px_28px_rgba(34,197,94,0.25)]">
          Hi Mama,
        </h1>

        <p className="mt-2 font-condensed text-2xl font-extrabold uppercase tracking-[0.14em] text-stadium-neon sm:text-3xl">
          CSM nunchi speaking
        </p>

        <div className="mx-auto my-6 h-[2px] w-24 bg-gradient-to-r from-transparent via-stadium-neon to-transparent" />

        <p className="mx-auto max-w-xl text-base leading-relaxed text-stadium-chalk/92 sm:text-xl sm:leading-relaxed">
          Emle mama, fest mundhu oka cricket matches series pedadam ankuntunnam.
          Urke manolla thoughts enti ani poll pedtunnam.
        </p>

        <p className="mt-5 font-display text-[clamp(1.9rem,6vw,3.1rem)] leading-tight tracking-[0.04em] text-stadium-lime drop-shadow-[0_0_24px_rgba(34,197,94,0.35)]">
          Basically, mana own IPL laga.
        </p>
      </motion.div>

      {/* Visual transition cue into rules */}
      <motion.a
        href="#event-rules"
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="group mt-10 inline-flex flex-col items-center gap-1.5 text-stadium-muted transition-colors hover:text-stadium-lime"
      >
        <span className="font-condensed text-xs font-bold uppercase tracking-[0.26em]">
          Check Event Rules
        </span>
        <motion.span
          animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        >
          <ChevronDown className="h-5 w-5 text-stadium-neon" />
        </motion.span>
      </motion.a>
    </section>
  );
}
