'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import type { AggregateResults, VoteChoice } from '@/lib/validation';

interface ScoreboardSectionProps {
  results: AggregateResults;
  userChoice: VoteChoice | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function ScoreboardSection({
  results,
  userChoice,
  isRefreshing,
  onRefresh,
}: ScoreboardSectionProps) {
  const prefersReduced = useReducedMotion();
  const { totalVotes, counts, percentages } = results;

  // Exact percentage-based bar heights inside a fixed 240px plot track
  const yesPct = totalVotes === 0 ? 0 : Math.min(100, Math.max(0, percentages.YES));
  const noPct = totalVotes === 0 ? 0 : Math.min(100, Math.max(0, percentages.NO));

  return (
    <motion.section
      id="scoreboard"
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mx-auto w-full max-w-2xl scroll-mt-10"
    >
      <div className="bracket-frame border border-stadium-neon/45 bg-stadium-charcoal/95 p-5 scoreboard-mesh shadow-[0_0_45px_rgba(22,163,74,0.14)] sm:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <p className="font-condensed text-xs font-bold uppercase tracking-[0.26em] text-stadium-lime">
              Live Match Tally
            </p>
            <h2 className="font-display text-4xl tracking-[0.06em] text-white sm:text-5xl">
              THE SCOREBOARD
            </h2>
            <p className="mt-0.5 text-sm text-stadium-muted sm:text-base">
              Manolla decision enti?
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 border border-stadium-neon/40 bg-stadium-night px-3 py-1.5 font-mono text-xs uppercase tracking-wider text-stadium-lime transition-colors hover:border-stadium-lime hover:bg-stadium-neon/10 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Updating' : 'Refresh'}</span>
          </button>
        </div>

        {/* Recorded choice confirmation chip */}
        {userChoice && (
          <div className="mb-6 flex items-center justify-center gap-2 border border-white/10 bg-stadium-night/80 px-4 py-2 text-xs sm:text-sm">
            <span className="text-stadium-muted">Your vote recorded:</span>
            <span
              className={
                userChoice === 'YES'
                  ? 'font-mono font-bold text-stadium-lime'
                  : 'font-mono font-bold text-red-400'
              }
            >
              {userChoice}
            </span>
          </div>
        )}

        {/* Two Vertical Bars: YES (green neon) & NO (red neon) */}
        <div className="relative border-b-2 border-white/25 px-4 pt-12 sm:px-10">
          {/* Plot area — bars and grid lines share this exact 240px coordinate space */}
          <div className="relative h-[240px]">
            {/* Exact percentage grid lines */}
            {[100, 75, 50, 25, 0].map((mark) => (
              <div
                key={mark}
                aria-hidden="true"
                style={{ bottom: `${mark}%` }}
                className="pointer-events-none absolute inset-x-0 flex items-center"
              >
                <span className="w-9 -translate-y-1/2 pr-2 text-right font-mono text-[10px] leading-none text-stadium-muted/70">
                  {mark}%
                </span>
                <div
                  className={
                    mark === 0
                      ? 'flex-1 border-t border-transparent'
                      : 'flex-1 border-t border-white/[0.08]'
                  }
                />
              </div>
            ))}

            {/* Bars aligned strictly to 0%–100% */}
            <div className="relative z-10 grid h-full grid-cols-2 items-end gap-8 pl-9 sm:gap-14">
              {/* YES BAR */}
              <div className="relative flex h-full flex-col items-center justify-end">
                <motion.span
                  key={`yes-count-${counts.YES}`}
                  initial={prefersReduced ? false : { opacity: 0, bottom: '8px' }}
                  animate={{ opacity: 1, bottom: `calc(${yesPct}% + 8px)` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute font-mono text-2xl font-bold leading-none text-stadium-lime drop-shadow-[0_0_12px_rgba(34,197,94,0.55)] sm:text-3xl"
                >
                  {counts.YES}
                </motion.span>
                <motion.div
                  className={
                    yesPct > 0
                      ? 'w-full max-w-[116px] shrink-0 border-t-2 border-x-2 border-emerald-300 bg-gradient-to-t from-green-700 via-stadium-neon to-emerald-300 shadow-[0_0_32px_rgba(34,197,94,0.6),0_12px_40px_rgba(34,197,94,0.28)]'
                      : 'w-full max-w-[116px] shrink-0 border-t-2 border-emerald-400/50 bg-emerald-500/20'
                  }
                  initial={prefersReduced ? { height: `${yesPct}%` } : { height: '0%' }}
                  animate={{ height: `${yesPct}%` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  role="img"
                  aria-label={`YES: ${counts.YES} votes (${percentages.YES}%)`}
                />
              </div>

              {/* NO BAR */}
              <div className="relative flex h-full flex-col items-center justify-end">
                <motion.span
                  key={`no-count-${counts.NO}`}
                  initial={prefersReduced ? false : { opacity: 0, bottom: '8px' }}
                  animate={{ opacity: 1, bottom: `calc(${noPct}% + 8px)` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute font-mono text-2xl font-bold leading-none text-red-400 drop-shadow-[0_0_12px_rgba(239,68,68,0.55)] sm:text-3xl"
                >
                  {counts.NO}
                </motion.span>
                <motion.div
                  className={
                    noPct > 0
                      ? 'w-full max-w-[116px] shrink-0 border-t-2 border-x-2 border-red-300 bg-gradient-to-t from-red-800 via-stadium-red to-red-400 shadow-[0_0_32px_rgba(239,68,68,0.58),0_12px_40px_rgba(239,68,68,0.26)]'
                      : 'w-full max-w-[116px] shrink-0 border-t-2 border-red-400/50 bg-red-500/20'
                  }
                  initial={prefersReduced ? { height: `${noPct}%` } : { height: '0%' }}
                  animate={{ height: `${noPct}%` }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  role="img"
                  aria-label={`NO: ${counts.NO} votes (${percentages.NO}%)`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Labels & Percentages directly below bars */}
        <div className="mt-4 px-4 text-center sm:px-10">
          <div className="grid grid-cols-2 gap-8 pl-9 sm:gap-14">
          <div>
            <p className="font-display text-3xl tracking-[0.08em] text-stadium-lime sm:text-4xl">
              YES
            </p>
            <p className="font-mono text-lg font-bold text-white sm:text-xl">
              {percentages.YES.toFixed(1)}%
            </p>
          </div>
          <div>
            <p className="font-display text-3xl tracking-[0.08em] text-red-400 sm:text-4xl">
              NO
            </p>
            <p className="font-mono text-lg font-bold text-white sm:text-xl">
              {percentages.NO.toFixed(1)}%
            </p>
          </div>
          </div>
        </div>

        {/* Summary footer */}
        <div className="mt-7 grid grid-cols-3 gap-2 border-t border-white/10 pt-5 text-center sm:gap-4">
          <div className="border border-stadium-neon/25 bg-stadium-night/70 p-3">
            <p className="font-condensed text-[11px] font-bold uppercase tracking-[0.18em] text-stadium-lime">
              YES
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-white sm:text-lg">
              {counts.YES} ({percentages.YES}%)
            </p>
          </div>
          <div className="border border-white/15 bg-stadium-night/70 p-3">
            <p className="font-condensed text-[11px] font-bold uppercase tracking-[0.18em] text-stadium-muted">
              TOTAL
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-white sm:text-lg">
              {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}
            </p>
          </div>
          <div className="border border-stadium-red/25 bg-stadium-night/70 p-3">
            <p className="font-condensed text-[11px] font-bold uppercase tracking-[0.18em] text-red-400">
              NO
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-white sm:text-lg">
              {counts.NO} ({percentages.NO}%)
            </p>
          </div>
        </div>

        {totalVotes === 0 && (
          <p className="mt-4 text-center font-condensed text-sm uppercase tracking-[0.18em] text-stadium-muted">
            Zero votes yet. Let&apos;s see where this innings goes!
          </p>
        )}

        <p className="mt-4 text-center font-mono text-[10px] text-stadium-muted/70">
          Updated {new Date(results.updatedAt).toLocaleTimeString()} • Auto-refreshes every 10s
        </p>
      </div>
    </motion.section>
  );
}
