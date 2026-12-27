/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pb: {
          bg: '#FFFFFF',
          base: '#F8F9FB',
          alt1: '#E4E6EC',
          alt2: '#D4D8E1',
          alt3: '#A1A6B3',
          alt4: '#6E7382',
          text: '#141518',
          hint: '#525663',
          disabled: '#A1A6B3',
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
            bg: '#0B0B0E',
            surface: '#121216',
            card: '#121216',
            elevated: '#18181D',
            border: '#25262C',
            text: '#FAFAFA',
            muted: '#A1A1AA',
          },
        },
      },
      fontFamily: {
        sans: ['"Geist Variable"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        pb: '0 2px 10px -2px rgba(11, 18, 32, 0.06)',
        'pb-lg': '0 18px 44px -18px rgba(11, 18, 32, 0.14)',
      },
    },
  },
  plugins: [],
};
