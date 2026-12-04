/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pb: {
          bg: '#F7F8FA',
          base: '#F0F2F6',
          alt1: '#E2E7EE',
          alt2: '#CFD7E3',
          alt3: '#BAC5D6',
          alt4: '#9AA8BD',
          text: '#0B1220',
          hint: '#4A5568',
          disabled: '#8D98A9',
          // Accessible Go Blue (4.9:1 with white text) + bright cyan for dark accents
          goblue: {
            DEFAULT: '#007699',
            hover: '#00617E',
            dark: '#00516B',
            alt: '#BCE7F5',
            subtle: '#EBF7FB',
            deep: '#0B253A',
          },
          cyan: '#00ADD8',
          mint: {
            DEFAULT: '#007699',
            hover: '#00617E',
            alt: '#BCE7F5',
            subtle: '#EBF7FB',
          },
          dark: {
            bg: '#090D14',
            surface: '#101622',
            card: '#101622',
            elevated: '#161F2E',
            border: '#222D40',
            text: '#E8EEF5',
            muted: '#94A3B8',
          },
        },
      },
      fontFamily: {
        sans: ['"Geist Variable"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"Geist Variable"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        pb: '0 2px 10px -2px rgba(11, 18, 32, 0.06)',
        'pb-lg': '0 18px 44px -18px rgba(11, 18, 32, 0.14)',
      },
    },
  },
  plugins: [],
};
