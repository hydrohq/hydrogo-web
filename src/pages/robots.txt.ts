import type { APIRoute } from 'astro';

export const GET: APIRoute = async () => {
  return new Response(
`User-Agent: *
Allow: /

Sitemap: https://hydrogo.dev/sitemap.xml
`,
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    }
  );
};
