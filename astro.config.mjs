import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://hydrogo.dev',
  compressHTML: true,
  integrations: [
    react(),
  ],
  output: 'static',
});
