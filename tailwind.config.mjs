/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pb: {
          bg: '#FFFFFF',
          base: '#FAFAFA',
          alt1: '#E4E4E7',
          alt2: '#D4D4D8',
          alt3: '#A1A1AA',
          alt4: '#71717A',
          text: '#18181B',
          hint: '#52525B',
          disabled: '#A1A1AA',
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
            bg: '#09090B',
            surface: '#111113',
            card: '#111113',
            elevated: '#18181B',
            border: '#26262A',
            text: '#FAFAFA',
            muted: '#A1A1AA',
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
