import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        stadium: {
          black: '#050705',
          night: '#0A0D0A',
          charcoal: '#111612',
          slate: '#181F1A',
          pitch: '#16A34A',
          neon: '#22C55E',
          lime: '#4ADE80',
          red: '#EF4444',
          crimson: '#DC2626',
          chalk: '#F2F5F1',
          muted: '#94A398',
          amber: '#F59E0B',
        },
      },
      fontFamily: {
        display: ['var(--font-bebas)', 'Impact', 'sans-serif'],
        condensed: ['var(--font-barlow-condensed)', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'neon-green': '0 0 24px rgba(34, 197, 94, 0.45), 0 0 60px rgba(34, 197, 94, 0.18)',
        'neon-green-lg': '0 0 36px rgba(34, 197, 94, 0.65), 0 0 90px rgba(34, 197, 94, 0.28)',
        'neon-red': '0 0 24px rgba(239, 68, 68, 0.45), 0 0 60px rgba(239, 68, 68, 0.18)',
        'neon-red-lg': '0 0 36px rgba(239, 68, 68, 0.6), 0 0 85px rgba(239, 68, 68, 0.25)',
      },
    },
  },
  plugins: [],
};

export default config;
