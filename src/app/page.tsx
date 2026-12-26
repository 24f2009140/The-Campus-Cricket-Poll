'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { StadiumBackground } from '@/components/StadiumBackground';
import { HeroOpening } from '@/components/HeroOpening';
import { EventRulesBox } from '@/components/EventRulesBox';
import { RollNumberInput } from '@/components/RollNumberInput';
import { VotingSection } from '@/components/VotingSection';
import { VoteAnimationOverlay } from '@/components/VoteAnimationOverlay';
import { ScoreboardSection } from '@/components/ScoreboardSection';
import {
  ApiClientError,
  checkStudentStatus,
  fetchLiveResults,
  submitCricketVote,
} from '@/lib/api';
import type { AggregateResults, VoteChoice } from '@/lib/validation';

type FlowStage = 'verify' | 'vote' | 'animating' | 'scoreboard';

export default function HomePage() {
  const [stage, setStage] = useState<FlowStage>('verify');
  const [rollNumber, setRollNumber] = useState('');
  const [votingToken, setVotingToken] = useState('');
  const [userChoice, setUserChoice] = useState<VoteChoice | null>(null);
  const [receiptToken, setReceiptToken] = useState<string | null>(null);
  const [results, setResults] = useState<AggregateResults | null>(null);

  const [isChecking, setIsChecking] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittingChoice, setSubmittingChoice] = useState<VoteChoice | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshScoreboard = useCallback(async () => {
    if (!receiptToken) return;
    setIsRefreshing(true);
    try {
      const fresh = await fetchLiveResults(receiptToken);
      setResults(fresh);
    } catch {
      // Keep last known scoreboard on transient refresh error
    } finally {
      setIsRefreshing(false);
    }
  }, [receiptToken]);

  // Periodic scoreboard refresh ONLY after vote is recorded and scoreboard is unlocked
  useEffect(() => {
    if (stage !== 'scoreboard' || !receiptToken) return;
    const id = window.setInterval(() => {
      void refreshScoreboard();
    }, 10000);
    return () => window.clearInterval(id);
  }, [stage, receiptToken, refreshScoreboard]);

  const handleVerify = async (roll: string, token: string) => {
    setIsChecking(true);
    setVerifyError(null);
    setVoteError(null);

    try {
      const res = await checkStudentStatus(roll, token);
      setRollNumber(roll);
      setVotingToken(token);

      if (res.hasVoted) {
        setUserChoice(res.choice ?? null);
        setReceiptToken(res.receiptToken ?? null);
        setResults(res.results ?? null);
        setStage('scoreboard');
        return;
      }

      setStage('vote');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setVerifyError(err.message);
      } else {
        setVerifyError('Could not connect to server. Please try again.');
      }
    } finally {
      setIsChecking(false);
    }
  };

  const handleVote = async (choice: VoteChoice) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmittingChoice(choice);
    setVoteError(null);

    try {
      const res = await submitCricketVote(rollNumber, votingToken, choice);
      // Only trigger celebration animation AFTER database confirms vote!
      setUserChoice(res.choice);
      setReceiptToken(res.receiptToken);
      setResults(res.results);
      setStage('animating');
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.payload.error === 'ALREADY_VOTED' && err.payload.results) {
          setUserChoice(err.payload.choice ?? null);
          setReceiptToken(err.payload.receiptToken ?? null);
          setResults(err.payload.results);
          setStage('scoreboard');
          return;
        }
        setVoteError(err.message);
      } else {
        setVoteError('Vote could not be recorded. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
      setSubmittingChoice(null);
    }
  };

  const handleAnimationComplete = () => {
    setStage('scoreboard');
    window.setTimeout(() => {
      document.getElementById('scoreboard')?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  return (
    <div className="relative min-h-screen">
      <StadiumBackground />

      <main className="relative z-10 pb-20">
        {/* 1. Opening Section (exact Telugu message) */}
        <HeroOpening />

        {/* 2. Event Rules Box */}
        <EventRulesBox />

        {/* 3. Roll-Number Authentication, Voting, and Post-Vote Scoreboard */}
        <section
          id="vote-section"
          className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16"
        >
          {stage === 'verify' && (
            <RollNumberInput
              onVerify={handleVerify}
              isChecking={isChecking}
              serverError={verifyError}
              onClearError={() => setVerifyError(null)}
            />
          )}

          {stage === 'vote' && (
            <VotingSection
              rollNumber={rollNumber}
              onVote={handleVote}
              isSubmitting={isSubmitting}
              submittingChoice={submittingChoice}
              errorMessage={voteError}
              onChangeRoll={() => {
                setStage('verify');
                setVoteError(null);
              }}
            />
          )}

          {stage === 'scoreboard' && results && (
            <ScoreboardSection
              results={results}
              userChoice={userChoice}
              isRefreshing={isRefreshing}
              onRefresh={() => void refreshScoreboard()}
            />
          )}

          {stage === 'scoreboard' && !results && (
            <div className="bracket-frame mx-auto max-w-lg border border-stadium-neon/40 bg-stadium-charcoal p-6 text-center">
              <h2 className="font-display text-3xl text-stadium-lime">
                VOTE RECORDED
              </h2>
              <p className="mt-2 text-sm text-stadium-muted">
                The scoreboard is currently hidden by the organizer.
              </p>
            </div>
          )}
        </section>

        {/* Minimal Footer */}
        <footer className="mt-8 border-t border-white/10 px-4 pt-8 text-center">
          <p className="font-condensed text-xs font-semibold uppercase tracking-[0.24em] text-stadium-muted">
            JNTUH College of Engineering, Manthani • Student Cricket Series Poll
          </p>
          <p className="mt-1.5 text-xs text-stadium-muted/65">
            The decision is yours. Let&apos;s see where this innings goes.
          </p>
        </footer>
      </main>

      {/* Full-screen YES (SIX) / NO (OUT Umpire) confirmation animations */}
      <AnimatePresence>
        {stage === 'animating' && userChoice && (
          <VoteAnimationOverlay
            choice={userChoice}
            onComplete={handleAnimationComplete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
