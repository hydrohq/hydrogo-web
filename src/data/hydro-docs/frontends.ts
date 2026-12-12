import { type DocSection, page, p, h2, h3, code, tabs, note, tip, warn, table, ul, ol } from './types';

export const frontends: DocSection = {
  id: 'frontends',
  title: 'Frontends',
  pages: [
    page(
      'client',
      '@hydrohq/client',
      "A typed, dependency-free fetch client for the public API. Works in browsers, Node 20+, Deno, Bun and edge runtimes.",
      p("`@hydrohq/client` wraps the public endpoints with TypeScript types, request timeouts, size-capped responses and a proper error class. You can also call the API with plain `fetch`; the client just removes boilerplate."),
      h2('Use from GitHub'),
      p("`@hydrohq/client` is not on npm yet. Every GitHub release carries a pre-built tarball; npm, pnpm, yarn and bun all install it from the URL:"),
      code('bash', 'npm install https://github.com/hydrohq/hydrogo/releases/latest/download/hydrohq-client.tgz'),
      p("Or generate a standalone typed SDK from your own instance's content types:"),
      code('bash', "hydro sdk generate --content-types-dir content-types --out ./sdk --lang typescript"),
      h2('Create a client'),
      code('ts', `import { createHydroGoClient } from '@hydrohq/client';

const hydro = createHydroGoClient({
  origin: 'https://cms.example.com',
  timeoutMs: 8000,        // default 15000, maximum 120000
  // fetch: customFetch,  // inject your own fetch (tests, edge runtimes)
});`),
      table(
        ['Option', 'Default', 'Meaning'],
        ['`origin`', 'required', 'Base URL of your HydroGo, without a trailing path.'],
        ['`timeoutMs`', '`15000`', 'Per-request timeout. Capped at 120000.'],
        ['`fetch`', 'global `fetch`', 'Custom fetch implementation.'],
        ['`signal`', 'none', 'An `AbortSignal` applied to every request.'],
      ),
      h2('Methods'),
      table(
        ['Method', 'Calls', 'Returns'],
        ['`getPage(locale, slug)`', '`GET /api/v1/pages/by-slug`', '`Page`'],
        ['`listPages(locale, limit = 20)`', '`GET /api/v1/pages`', '`PageSummary[]`'],
        ['`listNews(locale, limit = 20)`', '`GET /api/v1/news`', '`NewsItem[]`'],
        ['`getNews(locale, slug)`', '`GET /api/v1/news/by-slug`', '`NewsItem`'],
        ['`listContent<T>(type, query)`', '`GET /api/v1/content/{type}`', '`{ data: T[], metadata }`'],
        ['`getContent<T>(type, id, locale?)`', '`GET /api/v1/content/{type}/{id}`', '`T`'],
        ['`search(query)`', '`GET /api/v1/search`', '`CollectionSearchResponse` (`v0.14.1+`)'],
        ['`realtime.subscribe(channels, cb, opts?)`', '`GET /api/v1/realtime/events` (SSE) or `/ws`', 'Unsubscribe cleanup (`v0.14.1+`)'],
        ['`memberLogin`, `memberRegister`, `memberRefresh`, `memberLogout`, `memberDevices`, `memberMe`', '`/api/v1/mobile/member/*`', 'Token pairs, devices, profile'],
      ),
      p("Every method takes an optional last argument `{ signal }` for cancellation. The `query` for `listContent` accepts `limit`, `offset`, `sort`, `search`, `locale` and `filter`."),
      h2('Examples'),
      code('ts', `const page = await hydro.getPage('en', 'about');
const latest = await hydro.listNews('en', 5);

type Faq = { id: string; question: string; answer: string };
const faq = await hydro.listContent<Faq>('faq', { limit: 20, search: 'refund' });
const one = await hydro.getContent<Faq>('faq', faq.data[0].id);

// Full-text declarative search across collections (v0.14.1+)
const results = await hydro.search({ q: 'titanium bottle', collections: ['products'], limit: 10 });

// Live SSE / RFC 6455 WebSocket channel subscription with auto-reconnect (v0.14.1+)
const stop = hydro.realtime.subscribe(['public:alerts', 'member:mem_1'], (ev) => {
  console.log(ev.topic, ev.data);
}, { transport: 'ws', token: memberToken });`),
      h2('Error handling'),
      p("Failures throw `HydroGoError` with `status`, `code`, `message` and `requestId`. Quote the request id when you report a problem."),
      code('ts', `import { HydroGoError } from '@hydrohq/client';

try {
  await hydro.getPage('en', 'missing');
} catch (err) {
  if (err instanceof HydroGoError && err.status === 404) {
    // render your 404
  } else if (err instanceof HydroGoError) {
    console.error(err.code, err.message, err.requestId);
  } else {
    throw err;
  }
}`),
      ul(
        "Requests time out after 15 seconds by default.",
        "Response bodies are size-capped to protect your server from runaway responses.",
        "Member methods never send browser cookies (`credentials: 'omit'`).",
      ),
      h2('Generating a full SDK'),
      p("The client is hand-written for the public surface. For admin tooling and every OpenAPI type, generate an SDK:"),
      code('bash', "hydro sdk generate --lang typescript --out ./sdk\nhydro sdk generate --openapi docs/api/public-content-v1.openapi.json --lang all --out ./sdk"),
      h2('Without the client'),
      p("Plain `fetch` works everywhere. Unwrap `data` yourself:"),
      code('ts', `const res = await fetch('https://cms.example.com/api/v1/news?locale=en&limit=5');
if (!res.ok) throw new Error((await res.json()).request_id);
const { data } = await res.json();`),
    ),

    page(
      'ssr-frontends',
      'SSR frontends: SvelteKit, Next.js, Astro',
      "HydroGo ships no public frontend. Build yours in any framework, put it behind HydroGo with the external storefront bridge, and read theme tokens from the API.",
      p("HydroGo is a headless backend: it serves JSON and an admin panel, and you write the public site. There is no bundled frontend starter in HydroGo Core. Two setups work: run your frontend as a **separate service** that calls the API, or let HydroGo **front** it with the **external storefront bridge**. Publishing content or switching a theme in the admin takes effect on the next request without rebuilding."),
      h2('External storefront bridge'),
      p("With `storefront.external.enabled: true`, HydroGo serves your frontend's static client assets directly (precompressed, hashed assets cached as immutable, HTML always revalidated) and proxies dynamic SSR requests to your framework's server. If `command` is set, HydroGo also starts and supervises that process."),
      code('yaml', `storefront:
  external:
    enabled: true
    command: "node build/index.js"   # optional: HydroGo supervises this child process
    dir: "frontend"                  # working directory of the command
    upstream: "http://127.0.0.1:3000"
    static_dir: "frontend/build/client"
    env:
      HYDRO_API_ORIGIN: "http://127.0.0.1:8080"
      PORT: "3000"`, 'config.yaml'),
      table(
        ['Key', 'Meaning'],
        ['`enabled`', 'Turns the bridge on.'],
        ['`upstream`', 'Where the SSR server listens. Dynamic requests are proxied here.'],
        ['`static_dir`', 'Built client assets served directly by HydroGo.'],
        ['`command`, `dir`', 'Optional. Start the SSR server as a supervised child process, in `dir`.'],
        ['`env`, `env_file`', 'Environment passed to the child process.'],
        ['`static_cache_seconds`', 'Browser cache lifetime for static files that are neither hashed assets nor HTML, for example product photos. Default `3600`.'],
      ),
      p("When a separate storefront shares the domain with HydroGo, route every HydroGo path to HydroGo. See [Caching and webhooks](doc:frontends/caching-and-webhooks) for cache invalidation."),
      h2('Selectable storefront themes'),
      p("Storefronts can read the active theme, validated CSS design tokens, and live preview overrides (`?theme_preview=<id>`) from `GET /api/v1/site/themes`, and convert them into CSS custom properties with `themeTokensToStyleString` from `@hydrohq/client`:"),
      code('ts', `import { themeTokensToStyleString } from '@hydrohq/client';

const res = await fetch(\`\${HYDRO_API_ORIGIN}/api/v1/site/themes\`);
const { data } = await res.json();
// Apply data.tokens as inline CSS variables (--hydro-bg, --hydro-accent, ...)
const rootStyle = themeTokensToStyleString(data.tokens);`),
      h2('Quick setup with AI assistants'),
      p("Every project created with `hydro new` includes an `AGENTS.md` file describing your `content-types/*.yaml`, API endpoints, and CSRF rules. You can also feed `https://hydrogo.dev/llms-full.txt` or connect the HydroGo MCP server directly to your AI editor to scaffold your frontend."),
      table(
        ['Variable', 'Meaning'],
        ['`HYDRO_API_ORIGIN`', 'Where HydroGo runs. Server-side only, never sent to the browser.'],
        ['`PUBLIC_SITE_ORIGIN`', 'Public URL of this frontend, used for canonical links and the sitemap.'],
        ['`HYDRO_LOCALE`', 'Locale requested from the API (default `en`).'],
      ),
      h2('Mapping API errors to HTTP statuses'),
      p("A 404 from HydroGo should become a real 404 for visitors and crawlers; other failures should become a 502 that carries the request id. In SvelteKit:"),
      code('ts', `// src/lib/server/hydro.ts
import { error } from '@sveltejs/kit';
import { HydroGoError } from '@hydrohq/client';

export function toHttpError(err: unknown): never {
  if (err instanceof HydroGoError) {
    if (err.status === 404) error(404, 'Not found');
    error(502, \`Content API error\${err.requestId ? \` (request \${err.requestId})\` : ''}\`);
  }
  error(502, 'Content API unreachable');
}`, 'hydro.ts'),
      h2('Using another framework'),
      p("Nothing here is specific to SvelteKit. In Next.js, Nuxt, Astro, Remix or Express, fetch from server-side code on each request (or with a short revalidate window), render HTML and set cache headers as described in [Caching and webhooks](doc:frontends/caching-and-webhooks)."),
      code('ts', `// Next.js (app router): revalidate every 30 seconds
import DOMPurify from 'isomorphic-dompurify';

export default async function Page({ params }: { params: { slug: string } }) {
  const res = await fetch(
    \`\${process.env.HYDRO_API_ORIGIN}/api/v1/pages/by-slug?locale=en&slug=\${encodeURIComponent(params.slug)}\`,
    { next: { revalidate: 30 } },
  );
  const { data } = await res.json();
  return <article dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data.body) }} />;
}`),
    ),

    page(
      'seo',
      'SEO',
      "Canonical URLs, Open Graph, JSON-LD and sitemaps for a headless site.",
      p("HydroGo stores SEO fields and generates helpers, but your frontend emits the HTML. Because a server-rendered frontend renders on the server, crawlers see everything on first response."),
      h2('Canonical, title and description'),
      p("Pages and news carry `title`; news also has `seo_title` and `seo_description`. Prefer the SEO fields when present and always emit a canonical link based on your **public** origin, not the CMS origin."),
      code('svelte', `<svelte:head>
  <title>{data.item.seo_title ?? data.item.title}</title>
  <meta name="description" content={data.item.seo_description ?? data.item.excerpt} />
  <link rel="canonical" href={data.canonical} />
</svelte:head>`),
      h2('Open Graph and social images'),
      code('svelte', `<svelte:head>
  <meta property="og:type" content="article" />
  <meta property="og:title" content={data.item.title} />
  <meta property="og:url" content={data.canonical} />
  <meta property="og:image" content="{cms}/og/{data.item.locale}/{data.item.slug}" />
  <meta name="twitter:card" content="summary_large_image" />
</svelte:head>`),
      p("`GET /og/{locale}/{slug}` generates an Open Graph image for pages and articles. Configure fonts with `seo.fonts_dir` and the cache with `seo.og_cache_dir`."),
      h2('JSON-LD structured data'),
      code('ts', `const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'NewsArticle',
  headline: item.title,
  datePublished: item.created_at,
  dateModified: item.updated_at,
  mainEntityOfPage: canonical,
  author: item.author_name ? { '@type': 'Person', name: item.author_name } : undefined,
};
// <script type="application/ld+json">{@html JSON.stringify(jsonLd)}</script>`),
      h2('Sitemaps'),
      ul(
        "HydroGo serves `/sitemap.xml`, `/sitemap-index.xml`, `/sitemap-pages.xml` and `/sitemap-articles.xml`, built from published content.",
        "If your public site lives on another origin, generate the sitemap in your frontend from `listPages` and `listNews`, so the URLs match your routes.",
        "Use `updated_at` for `<lastmod>` and send `cache-control: public, max-age=0, s-maxage=300`.",
      ),
      h2('Redirects and 404s'),
      p("Fetch `GET /api/v1/site/redirects` at start-up or on a short cache and apply them in your frontend or edge. In the admin, the **Not found** tab lists URLs visitors requested that do not exist and converts them into redirects."),
      warn("Do not index preview routes or staging copies. Send `X-Robots-Tag: noindex` for them and keep `security` headers strict on the CMS origin."),
    ),

    page(
      'caching-and-webhooks',
      'Caching and webhooks',
      "Keep the API fast with shared caching, and notify other systems when content changes.",
      h2('Caching strategy'),
      p("Zero build on publish does not mean zero caching. Put a short cache between visitors and HydroGo and let freshness be a number you choose."),
      table(
        ['Layer', 'Setting', 'Effect'],
        ['Your frontend response', '`cache-control: public, max-age=0, s-maxage=30, stale-while-revalidate=60`', 'A CDN serves a response for 30 s, then refreshes in the background. Edits appear within about half a minute.'],
        ['Sitemap', '`s-maxage=300`', 'Crawlers rarely need fresher data.'],
        ['Media', 'Long cache lifetime at your CDN', 'Media objects are immutable: a replaced file gets a new id, so old URLs stay valid.'],
        ['Previews and admin', '`private, no-store`', 'Never cache.'],
      ),
      code('ts', `// SvelteKit load function
export async function load({ setHeaders }) {
  const news = await hydro.listNews('en', 10);
  setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=30, stale-while-revalidate=60' });
  return { news };
}`),
      tip("Need instant updates for a specific page? Skip the cache for it, or purge the CDN from a webhook (below)."),
      h2('Webhooks'),
      p("HydroGo can POST signed JSON events to your systems when content changes, for example to purge a CDN, trigger a static rebuild or notify a chat room. Internally, transactional outbox events (such as `content.updated` and `site.updated`) are mapped to the external webhook topics below (such as `page.*` and `news.*`)."),
      code('yaml', `webhooks:
  - id: frontend
    url: https://ci.example.com/hooks/hydrogo
    topics: [page.published, news.published, news.retracted]`, 'config.yaml'),
      code('bash', `# the secret never lives in YAML; it is read from the environment
HYDRO_WEBHOOK_SECRET=change-me
# shortcut for a single endpoint without any YAML
HYDRO_WEBHOOK_URL=https://ci.example.com/hooks/hydrogo
HYDRO_WEBHOOK_TOPICS=page.published,news.published,news.retracted`),
      table(
        ['Topic', 'Fires when'],
        ['`page.created`, `page.updated`, `page.published`', 'A page changes or is published.'],
        ['`news.created`, `news.updated`, `news.scheduled`, `news.published`, `news.retracted`', 'The news lifecycle.'],
        ['`user.invited`', 'A staff invitation is created (contains personal data and is only sent to endpoints with `allow_pii: true`).'],
        ['`order.created`, `tenant.provisioned`', 'Commerce and tenancy events.'],
      ),
      p("List the exact catalog your binary supports with `hydro events catalog`."),
      h3('Event payload'),
      code('json', `{
  "id": "evt_01",
  "topic": "news.published",
  "aggregate_id": "art_42",
  "payload_version": 1,
  "data": { }
}`),
      h3('Verify the signature'),
      p("Each request carries `X-Hydro-Event`, `X-Hydro-Timestamp`, `X-Hydro-Signature` and an `Idempotency-Key` (the event id). The signature is `sha256=` followed by the hex HMAC-SHA256 of `<timestamp>.<raw body>` using your secret. Reject requests with an old timestamp and de-duplicate by `Idempotency-Key`; deliveries are retried on failure."),
      code('ts', `import { createHmac, timingSafeEqual } from 'node:crypto';

export function verify(rawBody: string, headers: Headers, secret: string): boolean {
  const ts = headers.get('x-hydro-timestamp') ?? '';
  const sig = headers.get('x-hydro-signature') ?? '';
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const expected = 'sha256=' + createHmac('sha256', secret).update(\`\${ts}.\${rawBody}\`).digest('hex');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}`),
      h2('Static frontends'),
      p("If you deliberately use a static site generator, point a webhook at your CI provider's build trigger and subscribe to `page.published`, `news.published` and `news.retracted`. This is an option for your frontend, not a requirement of HydroGo: server rendering with a short cache avoids rebuilds entirely."),
      warn("Webhook URLs must be plain `http` or `https` URLs without embedded credentials, and redirects are validated again. Use HTTPS and always verify the signature."),
    ),
  ],
};
