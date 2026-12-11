export interface ComparisonRow {
  area: string;
  competitor: string;
  hydrogo: string;
}

export interface ComparisonEntry {
  slug: string;
  competitor: string;
  shortName: string;
  category: string;
  headline: string;
  summary: string;
  verdict: string;
  rows: ComparisonRow[];
  whenCompetitorWins: string[];
  whenHydroGoWins: string[];
  migrationSteps: { title: string; detail: string; command?: string }[];
}

export const comparisons: ComparisonEntry[] = [
  {
    slug: 'wordpress-woocommerce',
    competitor: 'WordPress + WooCommerce',
    shortName: 'WordPress + Woo',
    category: 'Monolith & Plugin Stack',
    headline: 'HydroGo vs. WordPress + WooCommerce',
    summary:
      'Compare a PHP + MySQL plugin stack (WooCommerce, ACF, Yoast, caching, 2FA, backups) against one CGO-free Go binary with CMS, commerce, Studio, and updates built in.',
    verdict:
      'WordPress + WooCommerce wins on sheer third-party theme and plugin breadth. HydroGo fits when you want a headless frontend, fewer separately updated parts, and signed updates with automatic rollback in a single binary.',
    rows: [
      {
        area: 'Runtime & Deployment',
        competitor: 'PHP-FPM + nginx/Apache + MariaDB/MySQL + Redis + cron',
        hydrogo: 'One static Go binary; zero-config SQLite WAL, Postgres RLS, or MySQL',
      },
      {
        area: 'Content Modeling',
        competitor: 'Requires ACF / Pods plugins + PHP registration hooks',
        hydrogo: 'Native YAML schemas & Admin Studio; live table/route generation',
      },
      {
        area: 'E-Commerce Core',
        competitor: 'WooCommerce plugin: coupons, refunds and REST API in core; many advanced features as extensions',
        hydrogo: 'Variants, atomic stock holds, coupons, returns & idempotent checkout in core',
      },
      {
        area: 'Frontend Architecture',
        competitor: 'PHP theme coupling by default (headless adds extra REST plugins)',
        hydrogo: 'Clean REST, OpenAPI 3.1, SSE streams & @hydrohq/client TypeScript SDK',
      },
      {
        area: 'Admin Security',
        competitor: 'Login at a well-known URL; 2FA and login rate limiting usually added with plugins',
        hydrogo: 'Argon2id, RBAC + RLS, SHA-256 tamper-evident audit chain, CSRF & rate limits',
      },
      {
        area: 'Updates & Rollback',
        competitor: 'Core, theme and each plugin update separately; rollback depends on host backups or plugins',
        hydrogo: 'Single Ed25519-signed binary release with automatic 60s health rollback',
      },
      {
        area: 'AI / MCP Readiness',
        competitor: 'Third-party AI adapter plugins',
        hydrogo: 'Built-in stdio & Streamable HTTP MCP server with OAuth 2.1 consent',
      },
    ],
    whenCompetitorWins: [
      'Your team relies on thousands of off-the-shelf visual themes (Elementor, Divi) and non-developer site assembly without touching SvelteKit or React.',
      'You need niche WooCommerce marketplace extensions (bookings, multi-vendor) ready today with zero custom integration.',
      'Your agency editors already know wp-admin inside out and build theme-driven brochure sites.',
    ],
    whenHydroGoWins: [
      'You build modern SvelteKit, Next.js, or Astro storefronts and want a fast, predictable Go backend with zero PHP overhead.',
      'You want core, commerce, admin and security to ship as one signed release instead of many separately updated plugins.',
      'You want Postgres Row-Level Security, atomic inventory reservations, signed auto-updates, and live MCP control in one binary.',
    ],
    migrationSteps: [
      {
        title: 'Declare your content & product schemas',
        detail:
          'Map custom post types and ACF fields directly into content-types/*.yaml or create them in Admin Studio.',
        command: 'hydro serve --dev',
      },
      {
        title: 'Import catalog and content via REST or CSV',
        detail:
          'Use Admin Studio CSV import or the typed @hydrohq/client SDK to seed products, variants, categories, and redirects.',
      },
      {
        title: 'Cut over behind Caddy / Cloudflare',
        detail:
          'Preserve existing slugs and register 301/302 redirect rules under Site Settings so SEO equity stays intact.',
      },
    ],
  },
  {
    slug: 'strapi-medusa',
    competitor: 'Strapi + Medusa + Redis',
    shortName: 'Strapi + Medusa',
    category: 'Multi-Service Headless Stack',
    headline: 'HydroGo vs. Strapi + Medusa',
    summary:
      'Two Node.js services with two admin dashboards, compared with a single Go binary that runs content and commerce together.',
    verdict:
      'Strapi + Medusa shines for large Node/TypeScript teams dividing CMS and ERP engineering. HydroGo fits lean teams and agencies who want CMS, commerce, auth, media transforms and TLS in one process.',
    rows: [
      {
        area: 'Process Count',
        competitor: 'Strapi server + Medusa server + worker + Redis + Postgres + S3',
        hydrogo: 'One Go binary (API + Admin Studio + workers + scheduler + TLS)',
      },
      {
        area: 'Admin UX for Operators',
        competitor: 'Two separate admin dashboards & two user directories',
        hydrogo: 'One Svelte 5 Admin Studio for pages, content types, products, orders & stock',
      },
      {
        area: 'Idle Memory Footprint',
        competitor: 'Depends on your setup: several Node.js processes plus supporting services',
        hydrogo: '~105 MB RSS measured on ARM64 with Admin Studio and commerce active (see benchmarks)',
      },
      {
        area: 'Schema Edits',
        competitor: 'In development Strapi restarts after model changes; Medusa modules are TypeScript code that is rebuilt',
        hydrogo: 'YAML or Studio edits update DB schema and OpenAPI routes live',
      },
      {
        area: 'Database & Hosting',
        competitor: 'Strapi supports SQLite but recommends PostgreSQL or MySQL in production; Medusa uses PostgreSQL',
        hydrogo: 'SQLite WAL, PostgreSQL or MySQL; also runs under CGI/FastCGI hosting',
      },
      {
        area: 'Enterprise Features',
        competitor: 'Strapi custom roles are free (since v4.8); SSO and audit logs are paid',
        hydrogo: 'OAuth 2.1, custom RBAC, Postgres RLS & SHA-256 audit log ship in core',
      },
    ],
    whenCompetitorWins: [
      'Your organization is standardized strictly on TypeScript/Node.js microservices and wants independent scaling of Strapi and Medusa teams.',
      'You already depend on Medusa community plugins or Strapi Market integrations tailored to Node workflows.',
    ],
    whenHydroGoWins: [
      'You want editors and merchandisers in one fast Studio where products link cleanly to rich editorial content.',
      'You run on a modest VPS or a single server and want one process and one deploy instead of several services.',
      'You need atomic inventory holds, deterministic backups, and automatic updates without Kubernetes.',
    ],
    migrationSteps: [
      {
        title: 'Consolidate content types and product attributes',
        detail:
          'Define editorial collections alongside custom product fields in content-types/*.yaml in a single repository.',
      },
      {
        title: 'Switch storefront SDK calls to one base URL',
        detail:
          'Point your Next.js or SvelteKit app to HydroGo REST/OpenAPI routes instead of merging Strapi and Medusa tokens.',
      },
      {
        title: 'Deploy one binary + Postgres (or SQLite)',
        detail:
          'Replace multi-container Compose stacks with one systemd service or standalone --ssl=auto binary.',
        command: 'hydro serve --config config.yaml',
      },
    ],
  },
  {
    slug: 'pocketbase',
    competitor: 'PocketBase',
    shortName: 'PocketBase',
    category: 'Single-Binary Go BaaS',
    headline: 'HydroGo vs. PocketBase',
    summary:
      'Both ship as a single Go executable with an embedded admin and realtime subscriptions. They differ in database choice, CMS and commerce features, and operations.',
    verdict:
      'PocketBase is an excellent, lean MIT-licensed choice for apps that fit a single SQLite database, and it embeds as a Go library. HydroGo adds PostgreSQL row-level security, editorial CMS features, headless commerce and a built-in MCP server.',
    rows: [
      {
        area: 'Database Support',
        competitor: 'SQLite only',
        hydrogo: 'SQLite WAL (zero-config), PostgreSQL (forced RLS), MySQL/MariaDB',
      },
      {
        area: 'Multi-Tenancy & Audit',
        competitor: 'API rule expressions on SQLite tables',
        hydrogo: 'Postgres forced Row-Level Security (NOBYPASSRLS) + SHA-256 audit chain',
      },
      {
        area: 'Headless Commerce',
        competitor: 'None built in (custom tables & Stripe webhooks required)',
        hydrogo: 'Products, variants, inventory holds, coupons, refunds & checkout pipelines',
      },
      {
        area: 'CMS Primitives',
        competitor: 'Generic collections + RichText field',
        hydrogo: 'Pages, news, multi-language i18n, block editor, SEO, redirects, media GC',
      },
      {
        area: 'MCP / Coding Agents',
        competitor: 'Not built in (community projects exist)',
        hydrogo: 'First-class stdio + Streamable HTTP MCP server + OAuth 2.1 + agent skills',
      },
      {
        area: 'Self-Updates & Recovery',
        competitor: 'Built-in `update` command; scheduling and rollback are up to you',
        hydrogo: 'Ed25519-signed updates, maintenance windows & 60s health-check rollback',
      },
      {
        area: 'Workflows & Extensibility',
        competitor: 'Go library embedding + Goja JS hooks (`pb_hooks`); no built-in durable multi-step runner',
        hydrogo: 'Public Go SDK (`hydro build --with`) + opt-in durable YAML workflows (`delay`, retry & Replay UI)',
      },
    ],
    whenCompetitorWins: [
      'You want an ultra-minimal MIT-licensed SQLite BaaS to embed as a Go library for mobile/SPA side projects.',
      'You strictly do not need PostgreSQL, commerce, localization, or structured CMS publishing.',
    ],
    whenHydroGoWins: [
      'Your project outgrows single-file SQLite or requires PostgreSQL compliance, staging branches, and forced RLS tenant isolation.',
      'You need commerce (SKUs, variant pricing, inventory locking) or multilingual editorial workflows built in rather than written as hooks.',
      'You want AI coding agents and production operators to manage schemas safely via MCP and signed rollbacks.',
    ],
    migrationSteps: [
      {
        title: 'Run hydro serve to bootstrap zero-config SQLite',
        detail:
          'Start with the same frictionless single-file SQLite experience locally in 5 seconds.',
        command: 'hydro serve',
      },
      {
        title: 'Graduate to PostgreSQL without code changes',
        detail:
          'Switch HYDRO_DATABASE_DIALECT=postgres when traffic or compliance demands connection pooling and RLS.',
      },
    ],
  },
  {
    slug: 'payload',
    competitor: 'Payload CMS',
    shortName: 'Payload CMS',
    category: 'TypeScript Code-First CMS',
    headline: 'HydroGo vs. Payload CMS',
    summary:
      'Payload embeds CMS collections inside a Node/Next.js codebase. HydroGo runs CMS, commerce, and Admin Studio cleanly as a standalone Go binary decoupled from your frontend.',
    verdict:
      'Payload is ideal when your team wants everything in TypeScript inside a single Next.js repo with React field components. HydroGo fits when you want a separate compiled backend with low memory use, no Node.js runtime on the server, built-in commerce, and schema changes without rebuilding your frontend.',
    rows: [
      {
        area: 'Language & Runtime',
        competitor: 'TypeScript / Node.js (typically coupled inside Next.js)',
        hydrogo: 'Compiled CGO-free Go binary; zero runtime dependencies',
      },
      {
        area: 'Frontend Choice',
        competitor: 'Strongest with Next.js App Router',
        hydrogo: 'Framework-agnostic REST + OpenAPI + SSE (SvelteKit, Next, Astro, mobile)',
      },
      {
        area: 'Live Schema Updates',
        competitor: 'Edit TS config, run migrations, rebuild/redeploy app',
        hydrogo: 'YAML or Studio updates database schema & REST routes without recompiling',
      },
      {
        area: 'Commerce Engine',
        competitor: 'Through templates/plugins or an external platform such as Medusa or Shopify',
        hydrogo: 'Native catalog, variants, stock locks, cart & orders included',
      },
      {
        area: 'Hosting Cost & Footprint',
        competitor: 'Node + Next server memory + Postgres/MongoDB',
        hydrogo: '~105 MB idle RAM; runs cleanly even on shared CGI or entry ARM64 VPS',
      },
    ],
    whenCompetitorWins: [
      'Your team lives exclusively in Next.js/TypeScript and wants to import React admin custom components directly from your monorepo.',
      'You want complex TypeScript hooks inline with your SSR page server components.',
    ],
    whenHydroGoWins: [
      'You want the backend operational plane (auth, commerce, media, backups, TLS, MCP) isolated in a fast Go binary.',
      'You maintain multiple client sites or storefronts (SvelteKit, Astro, mobile) on lean infrastructure.',
    ],
    migrationSteps: [
      {
        title: 'Export collection definitions to YAML',
        detail:
          'Translate Payload collection configs into declarative content-types/*.yaml files.',
      },
      {
        title: 'Point Next.js / SvelteKit to HydroGo REST',
        detail:
          'Use @hydrohq/client or generated OpenAPI types in your frontend without hosting Node for the CMS backend.',
      },
    ],
  },
  {
    slug: 'go-frameworks',
    competitor: 'Code-First Go Frameworks (Gin, Echo, Chi)',
    shortName: 'Go frameworks',
    category: 'Code-First Framework vs. Engine',
    headline: 'HydroGo vs. Code-First Go Frameworks',
    summary:
      'Code-first frameworks give Go programmers clean primitives to write an app from scratch. HydroGo gives teams and AI agents a turnkey, declarative backend that already runs on day one.',
    verdict:
      'Choose a code-first Go framework (such as Gin, Echo or Chi) when you are engineering bespoke non-CMS business systems in Go code. Choose HydroGo when you want an instant Admin Studio, YAML content modeling, RBAC, headless commerce, and MCP without writing boilerplate.',
    rows: [
      {
        area: 'Starting Point',
        competitor: 'Empty Go codebase — write models, auth, views, and admin yourself',
        hydrogo: 'Working binary in 10 seconds with Studio, setup wizard & REST API',
      },
      {
        area: 'Admin Interface',
        competitor: 'Not included; hand-roll with Inertia/React or templates',
        hydrogo: 'Complete Svelte 5 Admin Studio embedded in the binary',
      },
      {
        area: 'Commerce & Catalog',
        competitor: 'Build products, carts, stock reservations & promos from scratch',
        hydrogo: 'Catalog, variants, stock holds & checkout built in',
      },
      {
        area: 'Toolchain Requirements',
        competitor: 'Go toolchain, plus whatever frontend tooling your admin UI needs',
        hydrogo: 'One binary only (Go and Node are optional even for operators)',
      },
      {
        area: 'AI Agent Workflow',
        competitor: 'Agents edit Go source files, run migrations & recompile',
        hydrogo: 'Native MCP server edits schemas, media & content live without recompile',
      },
    ],
    whenCompetitorWins: [
      'You are building an unconventional, custom-domain Go application where a CMS/commerce admin would just get in the way.',
      'Your engineering team wants full ownership over custom Go structs, ORM queries, and multi-day workflow code.',
    ],
    whenHydroGoWins: [
      'You want most backend plumbing (content, auth, commerce, media, audit logs, TLS, updates) solved on day one.',
      'Non-engineering editors need an immediate Admin Studio while AI agents wire the frontend cleanly.',
    ],
    migrationSteps: [
      {
        title: 'Keep custom Go services small',
        detail:
          'Let HydroGo handle CMS, members, media, commerce, and RBAC while delegating specialized domain webhooks via signed outbox events.',
      },
      {
        title: 'Embed or extend cleanly',
        detail:
          'Connect custom services over REST, webhooks, or side-service binaries as documented in our SDK guides.',
      },
    ],
  },
];

export function getComparison(slug: string): ComparisonEntry | undefined {
  return comparisons.find((c) => c.slug === slug);
}
