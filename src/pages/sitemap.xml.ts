import type { APIRoute } from 'astro';
import { comparisons } from '../data/comparisons';
import { deployGuides } from '../data/deployGuides';
import { blogPosts } from '../data/blogPosts';

const STATIC_ROUTES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/cms', priority: '0.9', changefreq: 'weekly' },
  { path: '/commerce', priority: '0.9', changefreq: 'weekly' },
  { path: '/mcp', priority: '0.9', changefreq: 'weekly' },
  { path: '/integrations', priority: '0.9', changefreq: 'weekly' },
  { path: '/security', priority: '0.8', changefreq: 'weekly' },
  { path: '/updates', priority: '0.8', changefreq: 'weekly' },
  { path: '/changelog', priority: '0.7', changefreq: 'weekly' },
  { path: '/compare', priority: '0.8', changefreq: 'weekly' },
  { path: '/deploy', priority: '0.8', changefreq: 'weekly' },
  { path: '/blog', priority: '0.8', changefreq: 'weekly' },
  { path: '/docs', priority: '0.9', changefreq: 'weekly' },
  { path: '/llms.txt', priority: '0.8', changefreq: 'weekly' },
  { path: '/llms-full.txt', priority: '0.8', changefreq: 'weekly' },
  { path: '/privacy', priority: '0.5', changefreq: 'monthly' },
  { path: '/terms', priority: '0.5', changefreq: 'monthly' },
];

export const GET: APIRoute = async () => {
  const now = new Date().toISOString();
  const entries = [
    ...STATIC_ROUTES,
    ...comparisons.map((c) => ({ path: `/compare/${c.slug}`, priority: '0.8', changefreq: 'monthly' })),
    ...deployGuides.map((g) => ({ path: `/deploy/${g.slug}`, priority: '0.8', changefreq: 'monthly' })),
    ...blogPosts.map((p) => ({ path: `/blog/${p.slug}`, priority: '0.7', changefreq: 'monthly' })),
  ];

  const urlsXml = entries
    .map(
      (item) => `  <url>
    <loc>https://hydrogo.dev${item.path === '/' ? '' : item.path}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
