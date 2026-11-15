/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        pb: {
          bg: '#ffffff',
          base: '#f6f7f9',
          alt1: '#e8eaee',
          alt2: '#dfe2e7',
          alt3: '#d9dde2',
          alt4: '#d1d6dc',
          text: '#25272d',
          hint: '#617079',
          disabled: '#a0a6ac',
          // Iconic Go Blue
          goblue: {
            DEFAULT: '#00add8',
            hover: '#0090b4',
            dark: '#007d9c',
            alt: '#bae8f5',
            subtle: '#e6f7fb',
            deep: '#0b253a',
          },
          // Alias for backward compatibility
          mint: {
            DEFAULT: '#00add8',
            hover: '#0090b4',
            alt: '#bae8f5',
            subtle: '#e6f7fb',
          },
          dark: {
            bg: '#10141d',
            card: '#181d2a',
            border: '#252d40',
            text: '#f2f4f8',
            muted: '#8c95a5',
          },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      boxShadow: {
        pb: '0 2px 10px rgba(0, 0, 0, 0.05)',
        'pb-lg': '0 8px 25px rgba(0, 173, 216, 0.10)',
      },
    },
  },
  plugins: [],
};
