'use client';

import {
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { ArrowRight, KeyRound, Lock } from 'lucide-react';
import {
  EMPTY_DIGITS,
  parsePastedRoll,
  validateRollDigits,
  type RollDigits,
} from '@/lib/rollNumber';
import { CricketLoader } from './CricketLoader';

interface RollNumberInputProps {
  onVerify: (rollNumber: string, token: string) => Promise<void>;
  isChecking: boolean;
  serverError: string | null;
  onClearError: () => void;
}

const SLOT_LABELS = ['Y1', 'Y2', 'S', 'P1', 'P2', 'N1', 'N2'] as const;

export function RollNumberInput({
  onVerify,
  isChecking,
  serverError,
  onClearError,
}: RollNumberInputProps) {
  const [digits, setDigits] = useState<RollDigits>([...EMPTY_DIGITS] as RollDigits);
  const [token, setToken] = useState('');
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const validation = validateRollDigits(digits);

  const canSubmit = validation.isValid && token.trim().length > 0 && !isChecking;

  const focusSlot = (index: number) => {
    const clamped = Math.max(0, Math.min(6, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  };

  const handleChange = (index: number, rawValue: string) => {
    onClearError();

    if (rawValue.length > 1) {
      const parsed = parsePastedRoll(rawValue);
      if (parsed) {
        setDigits(parsed);
        const firstEmpty = parsed.findIndex((d) => d === '');
        focusSlot(firstEmpty === -1 ? 6 : firstEmpty);
      }
      return;
    }

    const upper = rawValue.toUpperCase();
    if (upper !== '' && !/^[0-9]$/.test(upper)) return;

    const next = [...digits] as RollDigits;
    next[index] = upper;
    setDigits(next);

    if (upper !== '' && index < 6) {
      focusSlot(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (digits[index] === '' && index > 0) {
        e.preventDefault();
        const next = [...digits] as RollDigits;
        next[index - 1] = '';
        setDigits(next);
        focusSlot(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusSlot(index - 1);
    } else if (e.key === 'ArrowRight' && index < 6) {
      e.preventDefault();
      focusSlot(index + 1);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    onClearError();
    const pasted = e.clipboardData.getData('text');
    const parsed = parsePastedRoll(pasted);
    if (parsed) {
      setDigits(parsed);
      const firstEmpty = parsed.findIndex((d) => d === '');
      focusSlot(firstEmpty === -1 ? 6 : firstEmpty);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    void onVerify(validation.rollNumber, token.trim());
  };

  const renderSlot = (slotIndex: number) => {
    const isInvalid = validation.invalidSlots[slotIndex];
    const hasValue = digits[slotIndex] !== '';

    return (
      <div key={slotIndex} className="flex flex-col items-center">
        <input
          ref={(el) => {
            inputRefs.current[slotIndex] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={10}
          value={digits[slotIndex]}
          onChange={(e) => handleChange(slotIndex, e.target.value)}
          onKeyDown={(e) => handleKeyDown(slotIndex, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          aria-label={`Roll number digit ${SLOT_LABELS[slotIndex]}`}
          aria-invalid={isInvalid}
          autoComplete="off"
          spellCheck={false}
          className={[
            'h-11 w-8 text-center font-mono text-base font-bold sm:h-13 sm:w-11 sm:text-xl md:h-14 md:w-12 md:text-2xl',
            'border bg-stadium-black outline-none transition-all duration-150 caret-stadium-neon',
            isInvalid
              ? 'border-stadium-red bg-red-950/25 text-red-400 shadow-[0_0_14px_rgba(239,68,68,0.45)]'
              : hasValue
                ? 'border-stadium-neon/75 text-white focus:border-stadium-lime focus:shadow-[0_0_14px_rgba(34,197,94,0.35)]'
                : 'border-white/20 text-white hover:border-white/40 focus:border-stadium-neon focus:shadow-[0_0_14px_rgba(34,197,94,0.3)]',
          ].join(' ')}
        />
      </div>
    );
  };

  const renderFixed = (text: string) => (
    <div
      aria-hidden="true"
      className="flex h-11 items-center justify-center border border-stadium-neon/30 bg-stadium-neon/10 px-2 font-mono text-sm font-bold tracking-[0.08em] text-stadium-lime select-none sm:h-13 sm:px-3 sm:text-lg md:h-14 md:text-xl"
    >
      {text}
    </div>
  );

  return (
    <div className="bracket-frame mx-auto w-full max-w-xl border border-stadium-neon/35 bg-stadium-charcoal/95 p-5 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-2">
        <div>
          <p className="font-condensed text-xs font-bold uppercase tracking-[0.24em] text-stadium-lime">
            Voter Check-In
          </p>
          <h3 className="font-display text-2xl tracking-[0.05em] text-white sm:text-3xl">
            Enter Roll Number &amp; Token
          </h3>
        </div>
        <Lock className="h-5 w-5 shrink-0 text-stadium-neon/80" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* CinePoll segmented 7-box roll number entry */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="font-condensed text-xs font-bold uppercase tracking-[0.18em] text-stadium-muted">
              Roll Number (e.g. 24VD1A6601)
            </label>
            {validation.branchLabel && (
              <span className="border border-stadium-neon/50 bg-stadium-neon/15 px-2 py-0.5 font-mono text-[11px] font-bold text-stadium-lime">
                {validation.branchLabel}
              </span>
            )}
          </div>
          <div
            role="group"
            aria-label="Segmented Roll Number Input"
            className="flex items-center justify-center gap-1 border border-white/10 bg-stadium-night/90 p-2.5 sm:gap-1.5 sm:p-3.5"
          >
            {renderSlot(0)}
            {renderSlot(1)}
            {renderFixed('VD')}
            {renderSlot(2)}
            {renderFixed('A')}
            {renderSlot(3)}
            {renderSlot(4)}
            {renderSlot(5)}
            {renderSlot(6)}
          </div>
        </div>

        {/* One-time voting token */}
        <div>
          <label
            htmlFor="voting-token"
            className="mb-2 flex items-center gap-1.5 font-condensed text-xs font-bold uppercase tracking-[0.18em] text-stadium-muted"
          >
            <KeyRound className="h-3.5 w-3.5 text-stadium-neon" />
            Unique Voting Token
          </label>
          <input
            id="voting-token"
            type="text"
            value={token}
            onChange={(e) => {
              onClearError();
              setToken(e.target.value);
            }}
            placeholder="Paste your one-time token"
            autoComplete="off"
            spellCheck={false}
            className="w-full border border-white/20 bg-stadium-black px-3.5 py-3 font-mono text-sm tracking-wider text-white placeholder:text-stadium-muted/50 outline-none transition-colors focus:border-stadium-neon focus:shadow-[0_0_16px_rgba(34,197,94,0.28)] sm:text-base"
          />
          <p className="mt-1.5 text-[11px] text-stadium-muted">
            One vote per roll number. Your token is verified server-side and redeemed once.
          </p>
        </div>

        {/* Validation / Server Error */}
        <div className="min-h-[22px]">
          {serverError ? (
            <p
              role="alert"
              className="border border-stadium-red/40 bg-red-950/30 px-3 py-2 text-xs font-medium text-red-300 sm:text-sm"
            >
              {serverError}
            </p>
          ) : validation.messages.length > 0 ? (
            <p role="alert" className="text-xs font-medium text-red-400">
              {validation.messages[0]}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={!canSubmit}
          className={[
            'flex w-full items-center justify-center gap-2.5 border px-6 py-3.5 font-display text-2xl tracking-[0.09em] transition-all duration-200',
            canSubmit
              ? 'cursor-pointer border-stadium-neon bg-stadium-neon text-stadium-black shadow-neon-green hover:bg-stadium-lime hover:border-stadium-lime'
              : 'cursor-not-allowed border-white/15 bg-white/5 text-white/30',
          ].join(' ')}
        >
          {isChecking ? (
            <CricketLoader label="Verifying pass..." />
          ) : (
            <>
              <span>STEP ONTO THE PITCH</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
