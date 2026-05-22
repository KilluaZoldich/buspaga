/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0d10',
        panel: '#15181d',
        panel2: '#1c2026',
        border: '#262b33',
        accent: '#3b82f6',
        accent2: '#22d3ee',
        good: '#22c55e',
        warn: '#f59e0b',
        bad: '#ef4444',
        muted: '#9ca3af',
      },
    },
  },
  plugins: [],
};
