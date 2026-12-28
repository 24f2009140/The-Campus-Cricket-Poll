'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ClipboardCheck, MapPin, Shield, Ticket, Trophy, Users } from 'lucide-react';

const BRANCHES = ['CSM', 'CSE', 'EEE', 'Civil', 'Mechanical', 'Mining'] as const;

export function EventRulesBox() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="event-rules"
      className="relative mx-auto w-full max-w-3xl scroll-mt-10 px-4 py-12 sm:px-6 sm:py-16"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className="bracket-frame border border-stadium-neon/45 bg-stadium-charcoal/95 p-5 shadow-[0_0_40px_rgba(22,163,74,0.12)] scoreboard-mesh sm:p-8"
      >
        {/* Noticeboard Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stadium-neon/25 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-stadium-neon/60 bg-stadium-neon/10 text-stadium-neon">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-3xl tracking-[0.06em] text-stadium-chalk sm:text-4xl">
                EVENT RULES
              </h2>
              <p className="font-condensed text-xs font-semibold uppercase tracking-[0.2em] text-stadium-muted">
                Official Pitch Notice • Read Before Voting
              </p>
            </div>
          </div>
          <span className="border border-stadium-neon/40 bg-stadium-neon/10 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-stadium-lime">
            6 Teams
          </span>
        </div>

        {/* Rules List — Exact wording preserved */}
        <ol className="space-y-4">
          {/* Rule 1 */}
          <li className="flex items-start gap-3.5 border border-white/10 bg-stadium-night/80 p-3.5 sm:p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-stadium-neon font-display text-xl text-stadium-black">
              1
            </div>
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2 text-stadium-lime">
                <Users className="h-4 w-4 shrink-0" />
                <span className="font-condensed text-xs font-bold uppercase tracking-[0.18em]">
                  Participating Branches
                </span>
              </div>
              <p className="text-sm leading-relaxed text-stadium-chalk/95 sm:text-base">
                Prathi branch nunchi oka team mama. Ala 6 branches (ante CSM, CSE, EEE, Civil,
                Mechanical, Mining) nunchi 6 teams ostaru.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {BRANCHES.map((branch) => (
                  <span
                    key={branch}
                    className="border border-stadium-neon/50 bg-stadium-neon/12 px-2.5 py-0.5 font-condensed text-xs font-bold uppercase tracking-[0.12em] text-stadium-lime sm:text-sm"
                  >
                    {branch}
                  </span>
                ))}
              </div>
            </div>
          </li>

          {/* Rule 2 */}
          <li className="flex items-start gap-3.5 border border-white/10 bg-stadium-night/80 p-3.5 sm:p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-stadium-neon font-display text-xl text-stadium-black">
              2
            </div>
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2 text-stadium-lime">
                <Trophy className="h-4 w-4 shrink-0" />
                <span className="font-condensed text-xs font-bold uppercase tracking-[0.18em]">
                  Format
                </span>
              </div>
              <p className="text-sm leading-relaxed text-stadium-chalk/95 sm:text-base">
                6 teams adataru and oka winner and oka runner untaru.
              </p>
            </div>
          </li>

          {/* Rule 3 */}
          <li className="flex items-start gap-3.5 border border-white/10 bg-stadium-night/80 p-3.5 sm:p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-stadium-neon font-display text-xl text-stadium-black">
              3
            </div>
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2 text-stadium-lime">
                <Ticket className="h-4 w-4 shrink-0" />
                <span className="font-condensed text-xs font-bold uppercase tracking-[0.18em]">
                  Entry
                </span>
              </div>
              <p className="text-sm leading-relaxed text-stadium-chalk/95 sm:text-base">
                Player ki registration fee untundi. Thappadu mama, costs unnai baane.
              </p>
            </div>
          </li>

          {/* Rule 4 */}
          <li className="flex items-start gap-3.5 border border-white/10 bg-stadium-night/80 p-3.5 sm:p-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-stadium-neon font-display text-xl text-stadium-black">
              4
            </div>
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2 text-stadium-lime">
                <ClipboardCheck className="h-4 w-4 shrink-0" />
                <span className="font-condensed text-xs font-bold uppercase tracking-[0.18em]">
                  Officiating
                </span>
              </div>
              <p className="text-sm leading-relaxed text-stadium-chalk/95 sm:text-base">
                Mana Krishna Reddy sir matches order, umpiring and logistics chuskunta annaru.
              </p>
            </div>
          </li>

          {/* Rule 5 — Prominent VENUE */}
          <li className="flex items-start gap-3.5 border-2 border-stadium-neon/75 bg-gradient-to-r from-stadium-neon/15 via-stadium-night to-stadium-neon/10 p-4 shadow-[0_0_24px_rgba(34,197,94,0.18)] sm:p-5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-stadium-neon font-display text-xl text-stadium-black">
              5
            </div>
            <div className="flex-1">
              <div className="mb-1 flex items-center gap-2 text-stadium-lime">
                <MapPin className="h-4 w-4 shrink-0" />
                <span className="font-condensed text-xs font-bold uppercase tracking-[0.2em]">
                  Match Ground
                </span>
              </div>
              <p className="font-display text-2xl tracking-[0.06em] text-white sm:text-3xl">
                VENUE: <span className="text-stadium-lime">MANA JNTU GROUND EY.</span>
              </p>
            </div>
          </li>
        </ol>

        <p className="mt-5 border-l-4 border-stadium-amber bg-stadium-amber/10 px-4 py-3 text-sm font-semibold text-stadium-chalk sm:text-base">
          <span className="font-bold text-stadium-amber">Note:</span> Mama aadadam interest
          lekapothe chudochu kuda.
        </p>
      </motion.div>
    </section>
  );
}
