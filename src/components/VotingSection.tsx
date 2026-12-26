'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { VoteChoice } from '@/lib/validation';
import { CricketLoader } from './CricketLoader';

interface VotingSectionProps {
  rollNumber: string;
  onVote: (choice: VoteChoice) => Promise<void>;
  isSubmitting: boolean;
  submittingChoice: VoteChoice | null;
  errorMessage: string | null;
  onChangeRoll: () => void;
}

export function VotingSection({
  rollNumber,
  onVote,
  isSubmitting,
  submittingChoice,
  errorMessage,
  onChangeRoll,
}: VotingSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="mx-auto w-full max-w-2xl text-center"
    >
      {/* Verified badge */}
      <div className="mb-4 inline-flex items-center gap-2 border border-stadium-neon/40 bg-stadium-neon/10 px-3 py-1 font-mono text-xs text-stadium-lime">
        <span className="h-2 w-2 rounded-full bg-stadium-neon" />
        <span>Verified: {rollNumber}</span>
        <button
          type="button"
          onClick={onChangeRoll}
          disabled={isSubmitting}
          className="ml-2 underline underline-offset-2 text-stadium-chalk/70 hover:text-white disabled:opacity-50"
        >
          change
        </button>
      </div>

      <h2 className="font-display text-[clamp(2.8rem,9vw,4.5rem)] leading-none tracking-[0.04em] text-white">
        Interested?
      </h2>
      <p className="mt-2 font-condensed text-base font-semibold uppercase tracking-[0.2em] text-stadium-muted sm:text-lg">
        Your call, mama. Every vote counts.
      </p>

      {errorMessage && (
        <p
          role="alert"
          className="mx-auto mt-5 max-w-lg border border-stadium-red/50 bg-red-950/35 px-4 py-2.5 text-sm font-medium text-red-300"
        >
          {errorMessage}
        </p>
      )}

      {/* Two Voting Options — YES slightly larger & more prominent, NO equally accessible */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-[1.22fr_1fr] sm:items-stretch sm:gap-5">
        {/* YES — bright green neon prominent */}
        <motion.button
          type="button"
          disabled={isSubmitting}
          whileHover={prefersReduced || isSubmitting ? undefined : { scale: 1.025, y: -2 }}
          whileTap={prefersReduced || isSubmitting ? undefined : { scale: 0.98 }}
          onClick={() => void onVote('YES')}
          className={[
            'group relative flex min-h-[126px] flex-col items-center justify-center gap-2 border-2 border-stadium-lime bg-stadium-neon px-8 py-7 text-stadium-black',
            'shadow-neon-green transition-shadow duration-200 hover:shadow-neon-green-lg',
            'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-stadium-lime/60',
            isSubmitting ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
          ].join(' ')}
        >
          {isSubmitting && submittingChoice === 'YES' ? (
            <div className="text-stadium-black">
              <CricketLoader label="Recording YES..." />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-7 w-7 stroke-[2.5]" />
                <span className="font-display text-5xl leading-none tracking-[0.06em] sm:text-6xl">
                  YES
                </span>
              </div>
              <span className="font-condensed text-xs font-extrabold uppercase tracking-[0.22em] text-stadium-black/80">
                Let&apos;s play cricket
              </span>
            </>
          )}
        </motion.button>

        {/* NO — red neon, equally functional & easy to select, zero guilt */}
        <motion.button
          type="button"
          disabled={isSubmitting}
          whileHover={prefersReduced || isSubmitting ? undefined : { scale: 1.02, y: -2 }}
          whileTap={prefersReduced || isSubmitting ? undefined : { scale: 0.98 }}
          onClick={() => void onVote('NO')}
          className={[
            'group relative flex min-h-[112px] flex-col items-center justify-center gap-2 border-2 border-red-400 bg-stadium-red px-7 py-6 text-white',
            'shadow-neon-red transition-shadow duration-200 hover:shadow-neon-red-lg',
            'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400/60',
            isSubmitting ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
          ].join(' ')}
        >
          {isSubmitting && submittingChoice === 'NO' ? (
            <CricketLoader label="Recording NO..." />
          ) : (
            <>
              <div className="flex items-center gap-2">
                <XCircle className="h-6 w-6 stroke-[2.5]" />
                <span className="font-display text-4xl leading-none tracking-[0.06em] sm:text-5xl">
                  NO
                </span>
              </div>
              <span className="font-condensed text-xs font-bold uppercase tracking-[0.2em] text-white/90">
                Count me out
              </span>
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
