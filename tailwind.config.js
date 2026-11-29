/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './context/**/*.{js,ts,jsx,tsx,mdx}',
    './hooks/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    screens: {
      xs: '400px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        wave: {
          bg: 'var(--ui-bg)',
          surface: 'var(--ui-surface)',
          elevated: 'var(--ui-elevated)',
          border: 'var(--ui-border)',
          text: 'var(--ui-text)',
          muted: 'var(--ui-muted)',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans:    ['var(--font-sans)',    'sans-serif'],
        mono:    ['var(--font-mono)',    'monospace'],
      },
      keyframes: {
        wavePulse: {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%':      { transform: 'scaleY(1.5)' },
        },
      },
      animation: {
        'wave-pulse': 'wavePulse 1.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}