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
    slug: 'frappe-erpnext',
    competitor: 'Frappe / ERPNext',
    shortName: 'Frappe / ERPNext',
    category: 'Open-Source ERP & App Framework',
    headline: 'HydroGo vs. Frappe / ERPNext',
    summary:
      'Compare a multi-process Python + MariaDB + Redis + Bench/Supervisor ERP framework against a single ~105 MB Go binary with declarative YAML ERP/CRM primitives, exact decimal rollups, and forced PostgreSQL RLS.',
    verdict:
      'Frappe / ERPNext wins when you need turnkey general accounting, manufacturing BOMs, payroll, or HR screens out of the box. HydroGo wins when agencies or teams want to ship custom CRM, ERP, CMS, and commerce portals on a tiny Go + Svelte 5 footprint with clean Go SDK extensibility and zero Bench/Python dependency drift.',
    rows: [
      {
        area: 'Runtime & Ops Footprint',
        competitor: 'Python workers + Gunicorn + Node/Socket.IO + Redis (cache/queue) + MariaDB + Bench CLI + Supervisor',
        hydrogo: 'One CGO-free Go binary (~105 MB idle RAM with Studio); SQLite WAL, Postgres RLS, or MySQL',
      },
      {
        area: 'Schema & ERP Modeling',
        competitor: 'DocTypes stored in JSON + MariaDB tables + Python controller hooks + client JS scripts',
        hydrogo: 'Git-reviewable content-types/*.yaml with master-detail lines, exact decimal rollups & immutable amend',
      },
      {
        area: 'Views & Workflows',
        competitor: 'List, Kanban, Calendar, Print Formats & Python/Server Scripts on the Frappe Desk UI',
        hydrogo: 'Saved tabs, drag Kanban, Resource Calendar with atomic slot locks, @media print & durable YAML workflows',
      },
      {
        area: 'Financial & Decimal Safety',
        competitor: 'Float / Currency fields with Python/MariaDB precision settings',
        hydrogo: 'Server-enforced fixed-point decimal arithmetic (*big.Rat aggregates, zero float64 drift)',
      },
      {
        area: 'Multi-Tenancy & Isolation',
        competitor: 'Site-per-database bench model or app-level permission checks',
        hydrogo: 'Native tenant scopes enforced at SQL level via PostgreSQL FORCE ROW LEVEL SECURITY',
      },
      {
        area: 'Custom Code & Upgrades',
        competitor: 'Custom Frappe apps must track major Frappe/ERPNext Python migrations cleanly via bench migrate',
        hydrogo: 'github.com/hydrohq/hydrogo Go SDK (hooks, routes, App.RegisterMigration) + Ed25519 binary updates & 60s .prev rollback',
      },
      {
        area: 'Headless Storefront & Commerce',
        competitor: 'Separate webshop app alongside Desk; Jinja SSR or third-party headless bindings',
        hydrogo: 'Built-in catalog, variants, atomic delta stock ledger, idempotent checkout & @hydrohq/client TypeScript SDK',
      },
    ],
    whenCompetitorWins: [
      'You want complete double-entry accounting, multi-warehouse manufacturing MRP, and localized payroll modules ready out of the box.',
      'Your engineering team specializes in Python and already operates Frappe Bench infrastructure.',
    ],
    whenHydroGoWins: [
      'You want to unify public websites, headless commerce, CRM pipelines, and custom ERP operations in one fast Go binary.',
      'You care about low VPS memory usage (~105 MB vs. several GBs), Postgres RLS tenant isolation, and signed zero-downtime upgrades.',
      'You build bespoke modern frontends (SvelteKit, Next.js, Astro) or want native MCP AI agent workflows without Bench complexity.',
    ],
    migrationSteps: [
      {
        title: 'Translate DocTypes into declarative YAML',
        detail:
          'Model parent/child tables with kind: lines, exact decimal rollups, read_permission/write_permission, and amend state machines in content-types/*.yaml.',
        command: 'hydro new ops --preset erp-lite',
      },
      {
        title: 'Import records cleanly with Dry-Run CSV/XLSX',
        detail:
          'Export DocType rows to XLSX or CSV and validate every row via POST /_import?dry_run=1 (plus GET /_template for a starter sheet) before committing idempotently to /_import/commit.',
      },
      {
        title: 'Attach specialized Go business logic',
        detail:
          'Keep core clean by adding external ERP hooks, custom routes, or App.RegisterMigration SQL tables via a Go plugin compiled with hydro build.',
        command: 'hydro build',
      },
    ],
  },
  {
    slug: 'odoo-community',
    competitor: 'Odoo Community',
    shortName: 'Odoo Community',
    category: 'Legacy ERP / CRM Monolith',
    headline: 'HydroGo vs. Odoo Community',
    summary:
      'Compare a heavy Python + OWL/XML legacy ERP monolith (and its Enterprise license boundary) against a lean single-binary engine built for open-core CRM, ERP, CMS, and headless commerce.',
    verdict:
      'Odoo Community wins if your company wants Odoo’s vast accounting, POS, or manufacturing ecosystem (often upgrading into paid Odoo Enterprise). HydroGo fits when you want full ownership of your stack, modern headless APIs, no per-user licensing trap, and deployments that fit on a single VPS without Python dependency jungles.',
    rows: [
      {
        area: 'Licensing & Feature Gates',
        competitor: 'LGPL Community strips key ERP/accounting/studio UI behind paid Odoo Enterprise per-user tiers',
        hydrogo: 'Full declarative Studio, CRM/ERP primitives, commerce & compliance tooling in one open core (PolyForm Shield)',
      },
      {
        area: 'Architecture & Stack',
        competitor: 'Large Python ORM + XML views + OWL JS frontend + PostgreSQL + cron worker processes',
        hydrogo: 'One compiled Go binary with embedded Svelte 5 Studio; zero Python or Node runtime in production',
      },
      {
        area: 'Customization Model',
        competitor: 'Python model inheritance + XML XPath overrides that frequently break across major Odoo releases',
        hydrogo: 'Stable YAML schemas + Go SDK hooks/migrations + sandboxed Svelte extension slots with strict CSP/SRI',
      },
      {
        area: 'Upgrades & Migrations',
        competitor: 'Major Odoo upgrades require complex OpenUpgrade scripts or paid Odoo migration services',
        hydrogo: 'Forward-only SQL expand/contract migrations, pre-update snapshots, and 60s .prev binary rollback',
      },
      {
        area: 'Security & Air-Gapped Ops',
        competitor: 'Python codebase; air-gapped mirrors and egress policies require custom infrastructure wrappers',
        hydrogo: 'Outbound egress firewall, Admin CIDR/GeoIP fence, AES-256-GCM field encryption & file:// update mirrors built in',
      },
      {
        area: 'Headless API & SDKs',
        competitor: 'XML-RPC / JSON-RPC conventions centered around Odoo models',
        hydrogo: 'OpenAPI 3.1 JSON REST, SSE/WebSocket realtime, MCP server & generated zero-dependency TypeScript SDK',
      },
    ],
    whenCompetitorWins: [
      'You want an off-the-shelf vertical App Store ERP (POS, MRP, fleet, multi-country fiscal localization) out of the box.',
      'Your organization already employs Odoo functional consultants and is budget-committed to Odoo Enterprise.',
    ],
    whenHydroGoWins: [
      'You are building tailored SaaS/CRM/ERP products or client portals and refuse per-seat licensing or XML XPath upgrade pain.',
      'You need tiny server bills, PostgreSQL RLS, air-gapped deployability, and modern headless commerce + CMS under one roof.',
    ],
    migrationSteps: [
      {
        title: 'Extract custom models into content-types/*.yaml',
        detail:
          'Define deals, quotes, work orders, and schedules cleanly with Kanban, Resource Calendar, and master-detail lines.',
      },
      {
        title: 'Move custom automation into YAML Workflows or Go plugins',
        detail:
          'Replace brittle ir.actions/automated actions with crash-recoverable YAML durable workflows or Go Runtime.TriggerWorkflow hooks.',
      },
      {
        title: 'Serve modern web portals over REST + SSE',
        detail:
          'Connect Next.js, SvelteKit, or Astro frontends directly using @hydrohq/client instead of QWeb templates.',
      },
    ],
  },
  {
    slug: 'directus',
    competitor: 'Directus',
    shortName: 'Directus',
    category: 'Headless Data Platform & Internal Apps',
    headline: 'HydroGo vs. Directus',
    summary:
      'Compare a Node.js database-mirroring data platform (BSL license above revenue caps) against a compiled Go backend bundling CMS, CRM/ERP workflows, commerce stock ledgers, and compliance in ~105 MB RAM.',
    verdict:
      'Directus shines when you must drop an instant admin and API onto an existing, complex legacy SQL schema with dozens of pre-existing tables. HydroGo fits when you are building a greenfield CMS, CRM, ERP, or store and want zero Node.js server attack surface, native commerce/delta stock, stronger SQL tenant RLS, and predictable deployment.',
    rows: [
      {
        area: 'Server Runtime & Security',
        competitor: 'Node.js runtime executing JS/TS server + Flow VM + extensions in memory',
        hydrogo: 'Zero server-side JS/Node runtime; compiled Go binary + strict-escaped Svelte 5 client SPA',
      },
      {
        area: 'Schema Ownership',
        competitor: 'Introspects existing external SQL tables dynamically at runtime',
        hydrogo: 'Git-tracked YAML schemas generating versioned tables, exact decimals, and OpenAPI contracts cleanly',
      },
      {
        area: 'Commerce & Stock Ledger',
        competitor: 'No built-in e-commerce engine, stock reservations, or checkout state machine',
        hydrogo: 'Native catalog, variants, atomic delta stock ledger (+N/-N + CAS counts), carts, coupons & checkout',
      },
      {
        area: 'Durable Workflows & Crons',
        competitor: 'Directus Flows triggered inside the Node process lifecycle',
        hydrogo: 'SQL-persisted crash-recoverable YAML workflows with lease claiming, delays, retries & failed-step replay',
      },
      {
        area: 'Compliance & Field Privacy',
        competitor: 'Enterprise SSO/audit retention features gated under BSL/commercial plans',
        hydrogo: 'AES-256-GCM encrypted fields, HMAC blind index, legal holds, DSAR exports & live compliance reports built in',
      },
      {
        area: 'Memory Footprint',
        competitor: 'Typically 250–600+ MB Node.js baseline plus Redis under load',
        hydrogo: 'Single ~105 MB idle binary including Admin Studio and background job runners',
      },
    ],
    whenCompetitorWins: [
      'You already run a pre-existing production SQL database whose schema you cannot change and need instant introspection over those exact tables.',
      'Your team wants Node.js/Vue extension authoring natively in JavaScript.',
    ],
    whenHydroGoWins: [
      'You want an all-in-one Go engine for CMS, CRM, ERP, and headless commerce with one deploy artifact.',
      'Security teams require zero Node.js server runtime, outbound egress firewalls, air-gapped mirrors, and forced Postgres RLS.',
    ],
    migrationSteps: [
      {
        title: 'Export Directus collections into content-types/*.yaml',
        detail:
          'Map collections, relations, read/write field permissions, and Kanban/Calendar views into clean YAML definitions.',
      },
      {
        title: 'Convert Flows into workflows/*.yaml',
        detail:
          'Turn Directus webhook/record triggers into SQL-backed durable workflows validated by hydro workflow validate.',
      },
      {
        title: 'Switch TypeScript clients cleanly',
        detail:
          'Replace @directus/sdk calls with generated zero-dependency types from hydro sdk generate or @hydrohq/client.',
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
    slug: 'laravel-go',
    competitor: 'Laravel Go',
    shortName: 'Laravel Go',
    category: 'Code-First Go Framework vs. Turnkey Engine',
    headline: 'HydroGo vs. Laravel Go',
    summary:
      'Compare Laravel’s official net/http code-first Go framework (models, policies, Inertia UI, and code workflows) against a single-binary backend shipping a 13-language Admin Studio, YAML schemas, commerce, and native MCP out of the box.',
    verdict:
      'Laravel Go wins when your Go engineers want to build bespoke applications from scratch with idiomatic Go structs, generic queries, Inertia.js views, and code-first durable workflows. HydroGo wins when teams want an instant 13-language Admin Studio, YAML-driven CMS and ERP-lite operations, headless commerce, and database-enforced Postgres RLS without hand-rolling backoffice plumbing.',
    rows: [
      {
        area: 'Architecture & Starting Point',
        competitor: 'Official Laravel net/http full-stack Go framework where routes, models, and UI are written in Go code',
        hydrogo: 'Single compiled Go binary ready in 10 seconds with embedded Svelte 5 Admin Studio & OpenAPI 3.1',
      },
      {
        area: 'Admin UI & Backoffice',
        competitor: 'Build custom admin panels yourself with Inertia.js (React, Vue, or Svelte) in your repo',
        hydrogo: 'Built-in 13-language Admin Studio with Editable Dashboard Studio, Compound Filters, Saved Views, Kanban, Resource Calendar & Approval Inbox',
      },
      {
        area: 'Data Modeling & Migrations',
        competitor: 'Plain Go structs with generic model.Query[T]() builders and code-authored migrations',
        hydrogo: 'Git-reviewable content-types/*.yaml with master-detail lines, exact-decimal *big.Rat rollups & 3-dialect expand-and-contract migrations',
      },
      {
        area: 'Durable Workflows & Approvals',
        competitor: 'Code-first durable workflows using run.Do, run.Sleep, workflow.Resume, and run.Inbox primitives',
        hydrogo: 'Declarative workflows/*.yaml (single source of truth) + Visual DAG Studio, built-in /admin/approvals inbox & Go go.handler escape hatch',
      },
      {
        area: 'CMS, Media & Headless Commerce',
        competitor: 'Write editorial CMS, media transforms, catalogs, carts, and inventory locking yourself',
        hydrogo: 'Built-in pages, news & WebP/S3 media plus opt-in commerce (delta stock ledger) and opt-in double-entry ledger primitives',
      },
      {
        area: 'Multi-Tenancy & Security Boundaries',
        competitor: 'Session auth, policies, and database-querying abilities enforced in Go application code',
        hydrogo: 'RBAC + per-field read_permission/write_permission, PostgreSQL FORCE ROW LEVEL SECURITY, hash-chained audit logs, egress firewall & field encryption',
      },
      {
        area: 'AI Agents & Extensibility',
        competitor: 'Ships bundled docs and framework skills so coding agents edit, migrate, and recompile Go source',
        hydrogo: 'Native stdio/HTTP MCP server edits schemas & content live without recompile, plus hydro build Go plugins for bespoke Go logic',
      },
      {
        area: 'Operations & Upgrades',
        competitor: 'Compile and deploy a standard Go binary alongside your Inertia frontend bundle and DB',
        hydrogo: 'Zero-config SQLite WAL to Postgres/MySQL, standalone Auto-TLS (--ssl=auto), Ed25519 signed updates & 60s .prev rollback',
      },
    ],
    whenCompetitorWins: [
      'You are engineering a custom-domain Go application where bespoke business logic and an Inertia.js frontend are the core product.',
      'Your team loves Laravel conventions—expressive routing, policy classes, queues, and code-first run.Do durable workflows—directly in Go.',
      'You prefer authoring every database table, query, and admin screen as compiled Go code rather than declarative YAML and an embedded Studio.',
    ],
    whenHydroGoWins: [
      'You want an immediate 13-language Admin Studio, CMS, CRM/ERP-lite operational views, and headless commerce ready on day one.',
      'Non-engineering operators and editors need a turnkey UI while developers build customer frontends or small Go plugins cleanly.',
      'Compliance and operations require SQL-enforced Postgres FORCE RLS, tamper-evident audit chains, native MCP, and signed updates with .prev rollback.',
    ],
    migrationSteps: [
      {
        title: 'Bootstrap the domain preset instead of wiring boilerplate',
        detail:
          'Generate your baseline config, starter schemas, dashboards, and approval workflows in one command without writing CRUD handlers.',
        command: 'hydro new app --preset saas # or erp-lite',
      },
      {
        title: 'Express models and workflows declaratively in YAML',
        detail:
          'Capture content types in content-types/*.yaml and durable event/cron automations in workflows/*.yaml (keeping YAML as the single source of truth).',
      },
      {
        title: 'Drop into Go plugins only for bespoke logic',
        detail:
          'Use hydro plugin new to register custom routes, Before*/After* hooks, or go.handler workflow steps and compile cleanly via hydro build.',
        command: 'hydro plugin new billing && hydro build',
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
  {
    slug: 'wordpress-woocommerce',
    competitor: 'WordPress + WooCommerce',
    shortName: 'WordPress + Woo',
    category: 'Legacy Monolith & Plugin Stack',
    headline: 'HydroGo vs. WordPress + WooCommerce',
    summary:
      'Compare a legacy PHP + MySQL plugin stack (WooCommerce, ACF, Yoast, caching, 2FA, backups) against one CGO-free Go binary with CMS, commerce, Studio, and updates built in.',
    verdict:
      'WordPress + WooCommerce wins on sheer third-party theme and plugin breadth. HydroGo fits when you want a modern headless or operational app backend, fewer separately updated parts, and signed updates with automatic rollback in a single binary.',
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
];

export function getComparison(slug: string): ComparisonEntry | undefined {
  return comparisons.find((c) => c.slug === slug);
}
