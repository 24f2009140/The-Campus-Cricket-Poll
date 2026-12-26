'use client';

import { motion } from 'framer-motion';

interface CricketLoaderProps {
  label?: string;
}

export function CricketLoader({ label = 'Checking the pitch...' }: CricketLoaderProps) {
  return (
    <div className="inline-flex items-center gap-3 text-stadium-lime">
      <motion.svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1" />
        <path
          d="M6.5 4.8C10 9 10 15 6.5 19.2"
          stroke="#FDE68A"
          strokeWidth="1.2"
          strokeDasharray="2 1.8"
          strokeLinecap="round"
        />
        <path
          d="M17.5 4.8C14 9 14 15 17.5 19.2"
          stroke="#FDE68A"
          strokeWidth="1.2"
          strokeDasharray="2 1.8"
          strokeLinecap="round"
        />
      </motion.svg>
      <span className="font-condensed uppercase tracking-[0.16em] text-sm font-semibold">
        {label}
      </span>
    </div>
  );
}
