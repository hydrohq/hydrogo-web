import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import fs from 'node:fs';
import path from 'node:path';

export default defineConfig({
  site: 'https://hydrogo.dev',
  compressHTML: true,
  integrations: [react()],
  output: 'static',
  vite: {
    plugins: [
      {
        name: 'hydro-demo-spa-fallback',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const url = req.url?.split('?')[0] ?? '';
            if (url === '/demo' || url === '/demo/' || (url.startsWith('/demo/') && !path.extname(url))) {
              const demoHtml = path.resolve(process.cwd(), 'public/demo/index.html');
              if (fs.existsSync(demoHtml)) {
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.end(fs.readFileSync(demoHtml, 'utf-8'));
                return;
              }
            }
            next();
          });
        },
      },
    ],
  },
});
