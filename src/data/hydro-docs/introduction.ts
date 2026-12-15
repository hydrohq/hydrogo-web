import { type DocSection, page, p, h2, h3, code, note, tip, warn, table, ul, ol, cards, diagram } from './types';

export const introduction: DocSection = {
  id: 'introduction',
  title: 'Introduction',
  pages: [
    page(
      'what-is-hydrogo',
      'What is HydroGo',
      "A single-binary Go CMS & commerce engine with customizable presets, selectable storefront themes, an external storefront bridge for SSR frontends, and a full headless REST/SSE API.",
      p("HydroGo manages **pages, news, media, members** and your own **content types**, and exposes all of it over a unified REST API. It ships as one self-contained executable that embeds the Svelte 5 admin panel and can front your own SvelteKit, Next.js or Astro storefront through the external storefront bridge."),
      p("Choose the workflow that fits: start immediately with **12 customizable YAML presets**, and **selectable storefront themes**, then bring your own frontend (optionally fronted by HydroGo's **external storefront bridge**), or run HydroGo purely **headless** as a JSON/SSE backend for Next.js, Astro, Nuxt, or mobile apps."),
      h2('What you get'),
      ul(
        "**Pages, type-aware blocks, and themes.** Pages use a type-aware block editor (`hero`, `carousel`, `testimonials`, `faq`, `pricing_table`, `stats`, `trust_bar`) paired with selectable storefront themes and design tokens.",
        "**Customizable presets.** Start from 12 YAML presets (`minimal`, `blog`, `corporate`, `news`, `tr-news`, `crm`, `erp-lite`, `docs`, `commerce`, `boutique`, `restaurant`, `saas`) and edit every field or layout.",
        "**Media library.** Uploads are converted to WebP, get focal-point crops and BlurHash placeholders, and can live on disk or S3.",
        "**Content types.** Declare FAQs, team members, events or products in one YAML file and get admin screens and a public API without writing Go or Svelte.",
        "**Members.** Optional sign-up and sign-in for your visitors, with a token API for mobile apps.",
        "**Admin panel & single-binary storefront.** An embedded Svelte 5 admin studio with roles, revisions, an audit trail, MFA and English/Turkish UI, plus optional embedded SvelteKit storefront serving.",
        "**Operations.** Migrations with rollback snapshots, signed self-updates (`hydro upgrade`), backups and restore, health and readiness probes, Prometheus metrics, optional Redis and S3.",
      ),
      h2('Two ways to run your frontend'),
      table(
        ['Mode', 'How it works'],
        ['Presets + your own frontend', 'Start from a preset and **Site -> Themes**, write your storefront in any framework, and let HydroGo serve its static assets and proxy SSR through `storefront.external`.'],
        ['Pure headless API', 'Keep Go serving JSON & SSE only; build your frontend with Next.js, Astro, Nuxt, or mobile apps via `@hydrohq/client`.'],
        ['Zero build on content publish', 'Publishing in the admin is live on the next request without rebuilding your backend or frontend. See [Zero build on publish](doc:introduction/architecture#zero-build-on-publish).'],
      ),
      h2('Is it a fit?'),
      p("HydroGo suits marketing sites, blogs, documentation portals, e-commerce storefronts, mobile app backends, and **internal operations tools such as CRM and ERP-Lite**."),
      ul(
        "**CRM (`hydro new --preset crm`):** Ships with `companies`, `contacts`, `deals`, and `activities` schemas plus full request-body audit logging.",
        "**ERP-Lite (`hydro new --preset erp-lite`):** Ships with `products`, `warehouses`, `accounts`, `sales_orders`, `order_lines`, `invoices`, `invoice_lines`, `payments`, and `period_closings`, backed by hash-chained audit logs (`hydro audit verify`), RBAC, PostgreSQL RLS, and CSV/XLSX import/export.",
      ),
      tip("For SMB CRM, dealer/inventory tracking, and order workflows, start directly with the `crm` or `erp-lite` YAML presets. For heavy statutory double-entry accounting or MRP manufacturing, add custom Go modules or regional e-invoicing bridges."),
      h2('Where to go next'),
      cards(
        { title: 'Install', text: 'Windows installer, install script, Docker or build from source.', href: '#/docs/getting-started/install' },
        { title: 'Quick start', text: 'Scaffold a project and see the admin and API in a minute.', href: '#/docs/getting-started/quick-start' },
        { title: 'Content types', text: 'Model your own data in YAML.', href: '#/docs/content-types/overview' },
        { title: 'REST API', text: 'Envelope, auth, endpoints and curl examples.', href: '#/docs/rest-api/overview' },
      ),
    ),

    page(
      'architecture',
      'Architecture',
      "How the binary, the admin panel, the API and the storage layers fit together, and why publishing never needs a rebuild.",
      diagram('architecture'),
      h2('One binary, three surfaces'),
      p("`hydro serve` starts a single HTTP server that exposes three things:"),
      ul(
        "`/api/v1` the REST API your frontends call. JSON only, every response uses the same envelope.",
        "`/admin` the embedded admin panel (a Svelte 5 SPA compiled into the binary).",
        "`/media`, `/sitemap.xml`, `/healthz`, `/readyz` and `/metrics` for media delivery, SEO helpers and operational probes.",
      ),
      h2('Modules and shared core'),
      p("Content and commerce features live in modules under `modules/` (`pages`, `news`, `members`, `site`, `seo`, `commerce`). Cross-cutting capabilities live in `internal/` (auth, database, media, search, security, jobs, webhooks, caching). Which modules run is configured with the `modules` list in `config.yaml`; an inactive module adds no routes, migrations, workers or admin navigation entries."),
      table(
        ['Layer', 'Responsibility'],
        ['Transport (`transport/http.go`)', 'Decode requests, call a service, write the JSON envelope. No SQL, no HTML.'],
        ['Service', 'Business rules: validation, publishing, revisions, permissions.'],
        ['Repository (`repository/sqlstore`)', 'All SQL and dialect differences for SQLite, PostgreSQL and MySQL.'],
        ['Content types (YAML)', 'Declarative collections: storage, validation, admin screens and public API are derived from the schema.'],
        ['Commerce module (`modules/commerce`)', 'Cart, stock reservation, checkout and orders, with provider interfaces for payment gateways, shipping and invoicing.'],
      ),
      h2('Core and optional extensions'),
      p("HydroGo is licensed under the PolyForm Shield License 1.0.0. It is a core plus optional add-ons."),
      ul(
        "**HydroGo Core:** The standalone, PolyForm Shield licensed engine containing the complete CMS, embedded Svelte 5 admin studio, YAML content engine, and commerce core.",
        "**Add-on modules:** Optional commercial extensions (payment gateways, shipping carriers, e-invoicing) distributed separately and applied at build time. Core works without them.",
        "**Hydro Cloud (coming soon):** Managed multi-tenant hosting. It is not available yet.",
      ),
      h2('Zero build on publish', 'zero-build-on-publish'),
      diagram('publish-flow'),
      p("The public API reads straight from the database. When an editor publishes, retracts or edits a page, a news article or a content record, the next request already returns the new state. This is a hard rule of the project: **content changes never require a frontend rebuild, a static pre-rendering pipeline or a CI/CD redeploy.**"),
      p("For frontends this means server-side rendering (or client-side fetching) against the API, optionally behind a short cache you control. If you do choose a static frontend, use [webhooks](doc:frontends/caching-and-webhooks) to trigger a rebuild; that is your choice, not a requirement of HydroGo."),
      h2('Databases and optional services'),
      table(
        ['Component', 'Default', 'Alternatives'],
        ['Database', 'SQLite file (`data/hydro.db`)', 'PostgreSQL, MySQL / MariaDB'],
        ['Media storage', 'Local directory (`data/media`)', 'S3-compatible bucket, optional CDN base URL'],
        ['Rate limits and caches', 'In process', 'Redis or Valkey, shared by several instances'],
        ['Errors', 'Logs', 'Sentry / GlitchTip via `observability.sentry_dsn`'],
      ),
      note("Design decisions are recorded as short ADRs in the repository's `docs/decisions/` folder: CMS focus, content types, the Svelte admin SPA and the template distribution model."),
    ),

    page(
      'concepts',
      'Core concepts',
      "The vocabulary used throughout the docs: modules, content types, locales, roles, drafts and revisions.",
      h2('Content'),
      table(
        ['Concept', 'Meaning'],
        ['Page', 'A document with a slug, a locale, a body and blocks. Has draft and published states and revisions.'],
        ['News article', 'Like a page, plus categories, tags, scheduled publishing and retraction.'],
        ['Content type', 'A collection you define in YAML, for example `faq` or `team`. Records get admin screens and, if `public: true`, a read API.'],
        ['Media', 'Uploaded files with derivatives (WebP, thumbnails), alt text and focal points.'],
        ['Member', 'A visitor account of your site, separate from admin users.'],
        ['Site settings', 'Business profile, navigation, redirects, forms, maintenance mode and translations.'],
      ),
      h2('Publishing states'),
      p("Pages and news have a draft and a published state. Content types opt in with `drafts: true`; new records then start as drafts and the public API never returns drafts. With `revisions: true` HydroGo keeps the last 50 versions of each record so editors can compare and restore."),
      h2('Locales'),
      p("HydroGo supports several content locales per site (`i18n` config). Pages and news are per-locale documents; content type fields marked `localized: true` hold a value per locale and fall back to the default locale. This is separate from the **admin interface language**. See [Multi-language](doc:multi-language/content-locales)."),
      h2('People'),
      table(
        ['Role', 'Can'],
        ['`admin`', 'Everything, including users, roles, settings and system tools.'],
        ['`editor`', 'Create and edit content within granted permissions.'],
        ['`viewer`', 'Read-only access to the admin.'],
      ),
      p("Fine-grained permissions can be granted per user on top of the role. Members (site visitors) never see the admin. Read more in [Security](doc:security/accounts-and-access)."),
      h2('Credentials'),
      p("Three kinds of credential work against admin endpoints through the same middleware: a **session cookie** with a CSRF header (the admin SPA), a **Bearer token**, or an **API key**. See [Authentication](doc:rest-api/authentication)."),
      warn("Keep brand names, menus, dates and demo credentials out of the core codebase; they belong in seed data, config or your own frontend. This is a rule contributors follow, and a good habit in your own projects too."),
    ),

    page(
      'whats-new',
      'What shipped in v0.15–v0.18',
      'Operational ERP-lite primitives, Editable Dashboard Studio, Compound Filtering, Visual Workflow Studio, Approvals, and opt-in Ledger.',
      p("HydroGo v0.18 keeps the single binary and expands the declarative ERP-lite operations layer: Editable Dashboard Studio, Compound Filter Builder & Saved Views, Visual Workflow Studio, Approvals, opt-in Ledger primitives, and mobile client foundations. Every SQL addition is an expand-and-contract migration, so `hydro migrate` upgrades older installs in place."),
      h2('v0.18.0 & v0.18.1: Editable Dashboard Studio, Saved Views & Onboarding'),
      ul(
        '**Compound Filter Builder, Saved Views & Column Picker (`#202`, `#211`):** Multi-rule filtering (including `contains`), 3-dialect RLS `admin_saved_views` persistence, column visibility presets, and an `All Workspaces` header switcher.',
        '**Editable Dashboard Studio (`#202`, `#211`):** Drag-and-drop card layout, Add Card drawer, multi-series line/donut/funnel/column/KPI widgets, tabs, and permission-aware data fetches.',
        '**QA Hardening & Clearer Boundaries (`#203`–`#210`, `v0.18.1`):** Action `when` condition gating on forms, record-targeted audit timelines for revisionless collections, active-module OpenAPI route filtering, `--config` support on `hydro workflow list/validate`, explicit opt-in module comments in `config.example.yaml`, and unambiguous **ERP-lite primitive** positioning.',
      ),
      h2('v0.17.0: Visual Workflow Studio & Collection Polish'),
      ul(
        '**Visual DAG Workflow Studio (`#189`, `#190`):** Interactive node-and-branch canvas (`/admin/workflows/:id`) with `if_else` / `filter` branching, Draft/Publish history, and 3-pane test traces. Declarative YAML files in `workflows/` remain the single source of truth.',
        '**Collection KPI Strip, Calculate Footer & Stepper (`#191`, `#192`):** Exact-rational `*big.Rat` aggregate strip + persistent footer calculations (`Count`, `Sum`, `Avg`, `Min`, `Max`), clickable `FormStateStepper`, and one-click `Run workflow` actions.',
      ),
      h2('v0.16.0: operations, mobile and finance'),
      table(
        ['Feature', 'Module', 'What you get'],
        ['Approval inbox', '`workflows`', 'A workflow step with `action: approval` pauses the run until an approver decides. Approve and reject from `/admin/approvals` or the API.'],
        ['Declarative dashboards', 'core', 'YAML dashboards in `dashboards_dir` (or `admin_app.dashboards`) render KPI cards plus bar, line and donut charts on top of the exact-decimal Aggregate API, filtered by field and role permissions.'],
        ['Double-entry ledger', '`ledger`', '`ledger_accounts`, `ledger_journals` and `ledger_lines` with exact balances, immutable reversal entries, statements and daily cash reconciliation (primitive only; tax, e-invoice and bank sync live in external modules).'],
        ['Mobile auth', '`auth`', 'Short-lived JWT access tokens plus rotating, reuse-detected refresh tokens for native apps.'],
        ['Push devices', '`push`', 'One registry for FCM, APNs and Web Push tokens, including a `privacy_mode` toggle and admin revocation of active devices.'],
      ),
      h3('Approval endpoints'),
      code('bash', `GET  /api/v1/admin/approvals             # pending and decided approvals
GET  /api/v1/admin/approvals/{id}
POST /api/v1/admin/approvals/{id}/approve
POST /api/v1/admin/approvals/{id}/reject`),
      h3('Ledger endpoints'),
      code('bash', `GET  /api/v1/admin/ledger/accounts
POST /api/v1/admin/ledger/accounts
POST /api/v1/admin/ledger/journals
GET  /api/v1/admin/ledger/journals/{id}
POST /api/v1/admin/ledger/journals/{id}/reverse
GET  /api/v1/admin/ledger/accounts/{id}/balance
GET  /api/v1/admin/ledger/accounts/{id}/statement
GET  /api/v1/admin/ledger/reconcile`),
      h3('Mobile auth and push devices'),
      code('bash', `POST /api/v1/auth/mobile/login      # {email, password, device_id, device_name, platform}
POST /api/v1/auth/mobile/refresh    # rotating refresh token
POST /api/v1/auth/mobile/logout
GET  /api/v1/push/config            # public web push key
POST /api/v1/push/devices           # register an FCM / APNs / Web Push token
GET  /api/v1/push/devices
DELETE /api/v1/push/devices/{id}
POST /api/v1/admin/push/broadcast`),
      note("Mobile clients send the access token as `Authorization: Bearer ...` and never need a CSRF header. Refresh tokens rotate on every use, and a replayed token revokes the whole device family."),
      h2('v0.15.0: the declarative ERP-lite / CRM layer'),
      ul(
        "**Master-detail `lines`** with server-computed row totals and parent `rollup` fields in exact fixed-point arithmetic.",
        "**Saved tabs, Kanban and calendar views** (`views.tabs`, `views.kanban`, `views.calendar`) with live badge counts and double-booking protection.",
        "**Record and bulk actions, `related_lists` and `amend`** for immutable records that change through `-v2` / `-v3` revisions.",
        "**Aggregate API** on the public list (`?aggregate=&group_by=&date_trunc=`) and at `GET /api/v1/admin/content/{type}/aggregate`, using exact rational maths.",
        "**Server-side print engine** (`A4`, `A5`, `80mm`) with an optional PDF sidecar, and dry-run CSV/XLSX import plus downloadable templates.",
        "**Search synonyms** globally (`search.synonyms`) and per collection (`search_synonyms`), mirrored into SQLite FTS5, PostgreSQL `tsvector`, MySQL `FULLTEXT` and Meilisearch.",
        "**Field encryption with blind indexes**, retention windows, legal holds, DSAR bundles and non-production PII masking.",
        "**Residency metadata, compliance reports, an outbound egress firewall and admin network fencing.**",
        "**Air-gapped update mirrors**, release tracks, plugin SQL migrations, private attachments, `hydro pack`, notification providers with consent checks, and the typed `@hydrohq/client` SDK.",
      ),
      tip("Read the [Changelog](https://github.com/hydrohq/hydrogo/blob/main/CHANGELOG.md) for the full list, including the fixes in each patch release."),
    ),
  ],
};
