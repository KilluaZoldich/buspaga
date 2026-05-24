/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Geist"', '-apple-system', 'BlinkMacSystemFont', 'Inter', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // warm noir base
        ink: {
          950: '#0c0a09',
          900: '#13110f',
          800: '#1a1715',
          700: '#26211e',
          600: '#332d29',
          500: '#574e47',
          400: '#857769',
          300: '#a89889',
        },
        // ivory / cream text family
        bone: {
          50:  '#faf6ef',
          100: '#f3ede2',
          200: '#e8dfcf',
          300: '#cfc3ad',
          400: '#a89883',
        },
        // single accent: champagne / brushed gold
        champagne: {
          300: '#e8c89a',
          400: '#d4a574',
          500: '#b88a5a',
          600: '#8a6440',
        },
        // semantic, desaturated
        sage: '#7a8c6a',   // positive
        rust: '#b4624d',   // negative / warning
      },
      letterSpacing: {
        tightest: '-0.045em',
        'extra-tight': '-0.03em',
      },
      boxShadow: {
        glass: '0 1px 0 0 rgba(255,245,225,0.06) inset, 0 -1px 0 0 rgba(0,0,0,0.4) inset, 0 30px 60px -20px rgba(0,0,0,0.55)',
        'glass-sm': '0 1px 0 0 rgba(255,245,225,0.05) inset, 0 12px 28px -12px rgba(0,0,0,0.5)',
        ring: '0 0 0 1px rgba(212,165,116,0.4), 0 8px 24px -8px rgba(212,165,116,0.35)',
      },
      backdropBlur: {
        xl2: '28px',
      },
    },
  },
  plugins: [],
};
