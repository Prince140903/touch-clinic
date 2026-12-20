import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: '#b79052',
        gold2: '#d7b77d',
        brown: '#4a2305',
        deep: '#241205',
        cream: '#fcfaf6',
        sand: '#f5ecdd',
        ink: '#211b16',
        muted: '#70675e',
        line: '#e4dbcf',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};

export default config;
