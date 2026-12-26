'use client';

import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import type { VoteChoice } from '@/lib/validation';

interface VoteAnimationOverlayProps {
  choice: VoteChoice;
  onComplete: () => void;
}

const YES_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 10 + ((i * 53) % 82),
  y: 18 + ((i * 37) % 62),
  size: 4 + (i % 4) * 2,
  delay: 0.95 + (i % 6) * 0.08,
  driftY: -30 - (i % 5) * 14,
}));

const NO_PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: 15 + ((i * 47) % 72),
  y: 14 + ((i * 29) % 68),
  size: 3 + (i % 3) * 2,
  delay: 0.55 + (i % 5) * 0.12,
}));

function SixCelebrationScene({ onComplete }: { onComplete: () => void }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Vote recorded: SHOT! THAT'S A SIX"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#040905] px-4 py-8"
    >
      {/* Stadium green floodlight atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 50% at 50% 0%, rgba(34,197,94,0.38) 0%, rgba(22,163,74,0.12) 45%, transparent 78%)',
        }}
      />

      {/* Brief stadium floodlight flash on ball impact & boundary crossing */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-emerald-300"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 0.34, 0, 0.2, 0] }}
          transition={{ duration: 2.1, times: [0, 0.28, 0.33, 0.48, 0.72, 1] }}
        />
      )}

      {/* Subtle green celebration particles */}
      {!prefersReduced &&
        YES_PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full bg-stadium-lime shadow-[0_0_12px_#4ADE80]"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            initial={{ opacity: 0, scale: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], scale: [0, 1.3, 0.4], y: p.driftY }}
            transition={{ duration: 1.3, delay: p.delay, ease: 'easeOut' }}
          />
        ))}

      {/* Central SVG Scene: Batsman hits ball powerfully across screen beyond boundary */}
      <div className="relative w-full max-w-3xl">
        <svg
          viewBox="0 0 800 380"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label="Cricket batsman hitting a massive six over the stadium boundary rope"
        >
          <defs>
            <linearGradient id="turfGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14532D" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#050B06" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="boundaryRope" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="50%" stopColor="#86EFAC" />
              <stop offset="100%" stopColor="#22C55E" />
            </linearGradient>
            <radialGradient id="impactGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#DCFCE7" stopOpacity="1" />
              <stop offset="50%" stopColor="#4ADE80" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="sixBallGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FCA5A5" />
              <stop offset="45%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </radialGradient>
            <filter id="greenGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Stadium stands silhouette in distance */}
          <path
            d="M0 245 Q400 185 800 245 L800 295 L0 295 Z"
            fill="#0D1F13"
            opacity="0.85"
          />
          {/* Stadium floodlight towers */}
          <g opacity="0.7">
            <rect x="640" y="55" width="6" height="165" fill="#1F2937" />
            <rect x="625" y="45" width="36" height="16" rx="2" fill="#4ADE80" filter="url(#greenGlow)" />
            <rect x="120" y="75" width="5" height="145" fill="#1F2937" />
            <rect x="108" y="66" width="30" height="14" rx="2" fill="#4ADE80" filter="url(#greenGlow)" />
          </g>

          {/* Turf & Pitch */}
          <rect x="0" y="275" width="800" height="105" fill="url(#turfGrad)" />
          <line x1="0" y1="275" x2="800" y2="275" stroke="#22C55E" strokeOpacity="0.4" strokeWidth="2" />

          {/* Crease & Stumps behind batsman */}
          <g transform="translate(88, 224)">
            <rect x="0" y="10" width="5" height="62" rx="2" fill="#D1D5DB" />
            <rect x="11" y="10" width="5" height="62" rx="2" fill="#D1D5DB" />
            <rect x="22" y="10" width="5" height="62" rx="2" fill="#D1D5DB" />
            <rect x="-1" y="6" width="14" height="4" rx="1" fill="#FDE68A" />
            <rect x="14" y="6" width="14" height="4" rx="1" fill="#FDE68A" />
          </g>

          {/* Boundary line & glowing "6" rope */}
          <g transform="translate(592, 232)">
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="148"
              stroke="url(#boundaryRope)"
              strokeWidth="4"
              strokeDasharray="10 6"
              filter="url(#greenGlow)"
            />
            <rect
              x="-38"
              y="108"
              width="76"
              height="26"
              fill="#052E16"
              stroke="#4ADE80"
              strokeWidth="1.5"
            />
            <text
              x="0"
              y="125"
              textAnchor="middle"
              fill="#86EFAC"
              fontSize="11"
              fontWeight="700"
              letterSpacing="2"
              fontFamily="sans-serif"
            >
              BOUNDARY
            </text>
          </g>

          {/* Ball flight arc trail (appears as ball flies) */}
          {prefersReduced ? (
            <path
              d="M 218 228 Q 415 -40 770 96"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="3.5"
              strokeDasharray="9 8"
              strokeLinecap="round"
              opacity={0.7}
              filter="url(#greenGlow)"
            />
          ) : (
            <motion.path
              d="M 218 228 Q 415 -40 770 96"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="3.5"
              strokeDasharray="9 8"
              strokeLinecap="round"
              filter="url(#greenGlow)"
              initial={{ opacity: 0, strokeDashoffset: 700 }}
              animate={{ opacity: [0, 0.9, 0.55], strokeDashoffset: [700, 0] }}
              transition={{ duration: 1.05, delay: 0.55, ease: 'easeOut' }}
            />
          )}

          {/* Batsman Character — preparing then swinging powerfully */}
          <g transform="translate(152, 162)">
            {/* Shadow */}
            <ellipse cx="14" cy="146" rx="44" ry="8" fill="#000" opacity="0.55" />

            {/* Back & Front Legs with batting pads */}
            <path d="M2 88 L-10 142 L6 142 L16 92 Z" fill="#1E293B" />
            <path d="M18 88 L36 142 L50 142 L32 88 Z" fill="#E5E7EB" />
            {/* Front Pad straps */}
            <rect x="26" y="106" width="16" height="5" rx="2" fill="#22C55E" />
            <rect x="30" y="122" width="16" height="5" rx="2" fill="#22C55E" />

            {/* Shoes */}
            <ellipse cx="-2" cy="144" rx="11" ry="5" fill="#F8FAFC" />
            <ellipse cx="45" cy="144" rx="12" ry="5" fill="#F8FAFC" />

            {/* Torso leaning into swing */}
            <motion.g
              style={{ transformOrigin: '16px 88px' }}
              initial={prefersReduced ? { rotate: 12 } : { rotate: -10 }}
              animate={prefersReduced ? { rotate: 12 } : { rotate: [-10, 14, 10] }}
              transition={{ duration: 0.75, delay: 0.25, times: [0, 0.55, 1], ease: 'easeInOut' }}
            >
              <path
                d="M-4 32 L34 32 L32 90 L0 90 Z"
                fill="#16A34A"
                stroke="#4ADE80"
                strokeWidth="1.5"
              />
              {/* Jersey stripe */}
              <path d="M2 55 L32 45 L32 58 L2 68 Z" fill="#052E16" opacity="0.55" />

              {/* Head + Helmet with grille */}
              <circle cx="16" cy="14" r="17" fill="#0F172A" stroke="#4ADE80" strokeWidth="1.5" />
              <path d="M16 14 L36 18 L34 26 L18 24 Z" fill="#94A3B8" opacity="0.85" />
              <line x1="25" y1="15" x2="34" y2="17" stroke="#E2E8F0" strokeWidth="1.5" />
              <line x1="24" y1="20" x2="34" y2="21" stroke="#E2E8F0" strokeWidth="1.5" />

              {/* Arms + Bat pivoting into lofted follow-through */}
              <motion.g
                style={{ transformOrigin: '24px 44px' }}
                initial={prefersReduced ? { rotate: -125 } : { rotate: 28 }}
                animate={prefersReduced ? { rotate: -125 } : { rotate: [28, -20, -132, -120] }}
                transition={{
                  duration: 0.85,
                  delay: 0.18,
                  times: [0, 0.28, 0.65, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {/* Forearm & Gloves */}
                <path d="M20 42 L48 56 L42 66 L14 52 Z" fill="#16A34A" />
                <rect x="40" y="54" width="14" height="12" rx="4" fill="#F8FAFC" />

                {/* Cricket Bat handle + blade */}
                <rect x="44" y="64" width="6" height="22" rx="2" fill="#1F2937" />
                <path
                  d="M38 84 L56 84 L58 148 Q47 156 36 148 Z"
                  fill="#EAB308"
                  stroke="#FEF08A"
                  strokeWidth="1.5"
                />
                <line x1="47" y1="86" x2="47" y2="149" stroke="#CA8A04" strokeWidth="2" />
              </motion.g>
            </motion.g>
          </g>

          {/* Sweet-spot impact burst */}
          {!prefersReduced && (
            <motion.circle
              cx="218"
              cy="228"
              r="34"
              fill="url(#impactGlow)"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.5, 0.2], opacity: [0, 0.95, 0] }}
              transition={{ duration: 0.45, delay: 0.52, ease: 'easeOut' }}
            />
          )}

          {/* Cricket Ball flying powerfully upwards, across screen, beyond boundary */}
          <motion.g
            initial={prefersReduced ? { x: 735, y: 84, scale: 0.85 } : { x: 218, y: 228, scale: 1 }}
            animate={
              prefersReduced
                ? { x: 735, y: 84, scale: 0.85 }
                : {
                    x: [218, 360, 520, 650, 770],
                    y: [228, 92, 34, 52, 98],
                    scale: [1, 1.15, 1.02, 0.85, 0.72],
                    rotate: [0, 220, 460, 720, 960],
                  }
            }
            transition={{
              duration: 1.05,
              delay: 0.55,
              times: [0, 0.28, 0.55, 0.8, 1],
              ease: [0.16, 0.84, 0.44, 1],
            }}
          >
            <circle cx="0" cy="0" r="13" fill="url(#sixBallGrad)" />
            <path
              d="M-6 -10 C2 -3, 2 3, -6 10"
              stroke="#FEF3C7"
              strokeWidth="1.8"
              strokeDasharray="3 2"
              fill="none"
            />
          </motion.g>

          {/* Big "6" badge popping above the boundary rope after crossing */}
          <motion.g
            transform="translate(690, 128)"
            initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 0.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, delay: 1.28, type: 'spring', stiffness: 260, damping: 16 }}
          >
            <circle cx="0" cy="0" r="34" fill="#052E16" stroke="#4ADE80" strokeWidth="3" filter="url(#greenGlow)" />
            <text
              x="0"
              y="14"
              textAnchor="middle"
              fill="#4ADE80"
              fontSize="44"
              fontWeight="900"
              fontFamily="var(--font-bebas), Impact, sans-serif"
            >
              6
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Confirmation Text */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: prefersReduced ? 0 : 1.15, ease: 'easeOut' }}
        className="relative z-10 mt-4 text-center"
      >
        <h2 className="font-display text-[clamp(2.8rem,10vw,5rem)] leading-[0.95] tracking-[0.05em] text-stadium-lime drop-shadow-[0_0_28px_rgba(34,197,94,0.65)]">
          SHOT! THAT&apos;S A SIX
        </h2>
        <p className="mt-2.5 text-lg font-medium text-stadium-chalk sm:text-xl">
          Your vote has been recorded, mama!
        </p>

        <button
          type="button"
          onClick={onComplete}
          className="mt-7 inline-flex items-center gap-2 border-2 border-stadium-lime bg-stadium-neon px-7 py-3 font-display text-2xl tracking-[0.08em] text-stadium-black shadow-neon-green transition-transform hover:scale-105 hover:bg-stadium-lime"
        >
          <BarChart3 className="h-5 w-5" />
          <span>VIEW THE SCOREBOARD</span>
        </button>
      </motion.div>
    </motion.div>
  );
}

function UmpireOutScene({ onComplete }: { onComplete: () => void }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Vote recorded: Next innings lo kaluddam mama."
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#080404] px-4 py-8"
    >
      {/* Stadium red neon lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 52% at 50% 15%, rgba(239,68,68,0.28) 0%, rgba(185,28,28,0.1) 46%, transparent 78%)',
        }}
      />

      {/* Subtle ambient red particles */}
      {!prefersReduced &&
        NO_PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            aria-hidden="true"
            className="pointer-events-none absolute rounded-full bg-red-400/75 shadow-[0_0_10px_#EF4444]"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 0.75, 0], scale: [0.4, 1.1, 0.4] }}
            transition={{ duration: 1.8, delay: p.delay, repeat: Infinity, repeatDelay: 0.8 }}
          />
        ))}

      {/* Central SVG Scene: Cricket Umpire raising ONE arm with INDEX FINGER extended vertically (OUT) */}
      <div className="relative w-full max-w-md">
        <svg
          viewBox="0 0 360 390"
          className="mx-auto h-auto w-full max-w-[300px] sm:max-w-[340px]"
          role="img"
          aria-label="Cricket umpire standing upright raising one arm with index finger extended to signal OUT"
        >
          <defs>
            <filter id="redGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle glowing ring behind raised hand */}
          <motion.circle
            cx="236"
            cy="72"
            r="38"
            fill="none"
            stroke="#EF4444"
            strokeWidth="2"
            filter="url(#redGlow)"
            initial={prefersReduced ? { opacity: 0.55, scale: 1 } : { opacity: 0, scale: 0.4 }}
            animate={prefersReduced ? { opacity: 0.55, scale: 1 } : { opacity: [0, 0.7, 0.35], scale: [0.4, 1.25, 1.05] }}
            transition={{ duration: 0.7, delay: 0.78, ease: 'easeOut' }}
          />

          {/* Ground shadow */}
          <ellipse cx="176" cy="360" rx="76" ry="11" fill="#000" opacity="0.7" />
          <line x1="60" y1="358" x2="292" y2="358" stroke="#EF4444" strokeOpacity="0.35" strokeWidth="2" />

          {/* Umpire standing upright */}
          <g transform="translate(116, 86)">
            {/* Trousers / Legs */}
            <rect x="30" y="166" width="26" height="98" rx="4" fill="#18181B" stroke="#3F3F46" strokeWidth="1.2" />
            <rect x="64" y="166" width="26" height="98" rx="4" fill="#18181B" stroke="#3F3F46" strokeWidth="1.2" />
            {/* Shoes */}
            <ellipse cx="42" cy="268" rx="17" ry="7" fill="#09090B" />
            <ellipse cx="78" cy="268" rx="17" ry="7" fill="#09090B" />

            {/* Umpire Coat / Torso */}
            <path
              d="M22 68 Q60 56 98 68 L104 170 Q60 176 16 170 Z"
              fill="#E5E7EB"
              stroke="#F87171"
              strokeWidth="1.5"
            />
            {/* Coat buttons & collar */}
            <path d="M48 64 L60 94 L72 64" fill="#18181B" />
            <circle cx="60" cy="112" r="2.6" fill="#27272A" />
            <circle cx="60" cy="130" r="2.6" fill="#27272A" />
            <circle cx="60" cy="148" r="2.6" fill="#27272A" />
            {/* Left arm resting down at side (NOT raised!) */}
            <path
              d="M24 72 L10 156 L26 160 L34 94 Z"
              fill="#D4D4D8"
              stroke="#A1A1AA"
              strokeWidth="1"
            />
            <circle cx="18" cy="164" r="9" fill="#925A3C" />

            {/* Head */}
            <rect x="50" y="42" width="20" height="24" rx="6" fill="#925A3C" />
            <ellipse cx="60" cy="34" rx="19" ry="22" fill="#A66B49" />
            {/* Umpire Sun Hat (classic wide brim) */}
            <ellipse cx="60" cy="22" rx="34" ry="7" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1" />
            <path d="M38 22 Q40 2 60 2 Q80 2 82 22 Z" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1" />
            {/* Red ribbon band on hat */}
            <rect x="38" y="16" width="44" height="5" fill="#DC2626" />

            {/* RAISED RIGHT ARM + EXTENDED VERTICAL INDEX FINGER (OUT SIGNAL) */}
            <motion.g
              style={{ transformOrigin: '96px 76px' }}
              initial={prefersReduced ? { rotate: 0 } : { rotate: 112 }}
              animate={prefersReduced ? { rotate: 0 } : { rotate: [112, -4, 0] }}
              transition={{
                duration: 0.72,
                delay: 0.25,
                times: [0, 0.78, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {/* Raised sleeve/arm */}
              <path
                d="M88 76 L108 76 L128 -10 L108 -14 Z"
                fill="#E5E7EB"
                stroke="#F87171"
                strokeWidth="1.5"
              />
              {/* Forearm wrist */}
              <rect x="110" y="-26" width="16" height="16" rx="4" fill="#A66B49" />

              {/* Hand: Fist curled + SINGLE INDEX FINGER raised straight up */}
              <g transform="translate(106, -42)">
                {/* Curled palm/fist */}
                <rect x="1" y="8" width="22" height="18" rx="6" fill="#A66B49" stroke="#7C472B" strokeWidth="1" />
                {/* Curled middle/ring/pinky fingers */}
                <line x1="12" y1="13" x2="21" y2="13" stroke="#7C472B" strokeWidth="1.5" />
                <line x1="12" y1="18" x2="21" y2="18" stroke="#7C472B" strokeWidth="1.5" />
                {/* Thumb across front */}
                <rect x="0" y="13" width="12" height="6" rx="3" fill="#B57855" stroke="#7C472B" strokeWidth="0.8" />
                {/* Extended vertical INDEX FINGER pointing straight up */}
                <motion.rect
                  x="4"
                  y="-28"
                  width="8"
                  height="38"
                  rx="4"
                  fill="#B57855"
                  stroke="#FCA5A5"
                  strokeWidth="1.2"
                  filter="url(#redGlow)"
                />
              </g>
            </motion.g>
          </g>

          {/* Subtle OUT pill near top right */}
          <motion.g
            transform="translate(268, 128)"
            initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: prefersReduced ? 0 : 0.85 }}
          >
            <rect
              x="-34"
              y="-16"
              width="68"
              height="32"
              fill="#450A0A"
              stroke="#EF4444"
              strokeWidth="2"
              filter="url(#redGlow)"
            />
            <text
              x="0"
              y="6"
              textAnchor="middle"
              fill="#FCA5A5"
              fontSize="18"
              fontWeight="800"
              letterSpacing="3"
              fontFamily="var(--font-bebas), Impact, sans-serif"
            >
              OUT
            </text>
          </motion.g>
        </svg>
      </div>

      {/* Confirmation Text */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: prefersReduced ? 0 : 0.95, ease: 'easeOut' }}
        className="relative z-10 mt-3 text-center"
      >
        <h2 className="font-display text-[clamp(2.3rem,8vw,4.1rem)] leading-[0.98] tracking-[0.04em] text-red-400 drop-shadow-[0_0_26px_rgba(239,68,68,0.65)]">
          Next innings lo kaluddam mama.
        </h2>
        <p className="mt-2.5 text-lg font-medium text-stadium-chalk sm:text-xl">
          Your vote has been recorded!
        </p>

        <button
          type="button"
          onClick={onComplete}
          className="mt-7 inline-flex items-center gap-2 border-2 border-red-400 bg-stadium-red px-7 py-3 font-display text-2xl tracking-[0.08em] text-white shadow-neon-red transition-transform hover:scale-105 hover:bg-red-500"
        >
          <BarChart3 className="h-5 w-5" />
          <span>VIEW THE SCOREBOARD</span>
        </button>
      </motion.div>
    </motion.div>
  );
}

export function VoteAnimationOverlay({ choice, onComplete }: VoteAnimationOverlayProps) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (choice === 'YES') {
    return <SixCelebrationScene onComplete={onComplete} />;
  }
  return <UmpireOutScene onComplete={onComplete} />;
}
