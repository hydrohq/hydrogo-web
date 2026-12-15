import { type DocSection, page, p, h2, h3, code, tabs, note, tip, warn, table, ul, ol } from './types';

export const gettingStarted: DocSection = {
  id: 'getting-started',
  title: 'Getting started',
  pages: [
    page(
      'install',
      'Install',
      "Get the hydro command on Windows, Linux, macOS, in Docker, or build it from source.",
      p("Every method gives you one executable named `hydro`. Releases are published on GitHub for Linux, macOS and Windows (amd64 and arm64) together with a `SHA256SUMS` file; the install scripts verify the checksum for you."),
      h2('Choose a method'),
      table(
        ['Platform', 'How'],
        ['Windows (installer)', 'Download and run `HydroGo-Setup-<version>-windows-amd64.exe` (or `arm64`). It installs `hydro` and adds it to PATH. Open a new terminal afterwards.'],
        ['Windows (PowerShell)', '`irm .../install.ps1 | iex`, see below.'],
        ['Linux and macOS', '`curl -fsSL .../install.sh | sh`, see below.'],
        ['Docker', '`ghcr.io/hydrohq/hydrogo` for linux/amd64 and arm64.'],
        ['From source', '`go build -o bin/hydro ./cmd/hydro` with Go 1.27.0 or newer.'],
      ),
      h2('Windows'),
      p("Download the Setup executable from the [latest release](https://github.com/hydrohq/hydrogo/releases/latest) and run it. Leave **Add hydro to PATH** ticked. No administrator rights are needed: it installs per user, and you can choose to install for all users to use Program Files instead."),
      p("Without the installer, use PowerShell:"),
      code('powershell', "irm https://github.com/hydrohq/hydrogo/releases/latest/download/install.ps1 | iex"),
      h2('Linux and macOS'),
      code('bash', "curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh"),
      p("Pin a specific version with the `HYDRO_VERSION` environment variable:"),
      code('bash', "HYDRO_VERSION=v0.16.0 sh install.sh"),
      h2('Docker'),
      code('bash', 'docker run -p 8080:8080 -e HYDRO_HTTP_ADDRESS=0.0.0.0:8080 -v "$PWD/config.yaml:/app/config.yaml:ro" -v hydro-data:/app/data ghcr.io/hydrohq/hydrogo:latest'),
      p("Mount your own `config.yaml` at `/app/config.yaml` and keep the data directory on a volume. A complete Compose file with Caddy is described in [Docker deployment](doc:deployment/docker). To run without managing a server, see [Managed platforms](doc:deployment/managed-platforms)."),
      h2('From source'),
      p("You need Go 1.27.0 or newer (the toolchain is pinned in `go.mod`). The admin panel is committed pre-built, so Node.js is not required to build the binary."),
      code('bash', "git clone https://github.com/hydrohq/hydrogo.git\ncd hydrogo\ngo build -o bin/hydro ./cmd/hydro"),
      h2('Verify the install'),
      code('bash', "hydro version\nhydro version --json\nhydro help"),
      tip("`hydro help` prints every command. The full list is also on the [CLI reference](doc:reference/cli) page."),
    ),

    page(
      'quick-start',
      'Quick start',
      "From nothing to a running admin panel and API in about a minute.",
      h2('1. Create a project'),
      code('bash', "hydro new mysite --preset blog\ncd mysite"),
      p("`hydro new` creates the folder and writes a `config.yaml` and the preset's `content-types/`."),
      h2('2. Start the server'),
      code('bash', "hydro serve"),
      p("`hydro serve` auto-loads `config.yaml`, migrates the empty SQLite database in development, and prints a one-time `/admin/setup?token=...` link to create your admin account in the browser."),
      table(
        ['URL', 'What'],
        ['`http://127.0.0.1:8080/admin/setup?token=...`', 'One-time browser setup wizard to create your admin account.'],
        ['`http://127.0.0.1:8080/admin`', 'Admin studio after setup.'],
        ['`http://127.0.0.1:8080/api/v1`', 'REST API and `/api/v1/openapi.json`.'],
        ['`http://127.0.0.1:8080/healthz`', 'Liveness probe.'],
      ),
      note("For headless or CI provisioning, pass `--admin-email you@example.com` (and optionally `--admin-password-stdin` or `HYDRO_ADMIN_PASSWORD`) to `hydro new` to migrate the SQLite database and create the admin user up front:"),
      code('bash', "printf '%s' \"$ADMIN_PASSWORD\" | hydro new mysite --preset blog \\\n  --admin-email you@example.com --admin-password-stdin"),
      h2('3. Create content and read it back'),
      p("In the admin, create and publish a news article (or a page), then read it through the API:"),
      code('bash', "curl 'http://127.0.0.1:8080/api/v1/news?locale=en&limit=5'"),
      code('json', `{
  "data": [
    {
      "id": "…",
      "locale": "en",
      "slug": "hello-world",
      "title": "Hello world",
      "status": "published"
    }
  ],
  "metadata": { "limit": 5, "has_more": false }
}`),
      h2('4. Add your own content type'),
      code('bash', "hydro content-type new recipes\n# edit content-types/recipes.yaml, then:\nhydro content-type validate\nhydro serve"),
      p("The admin now has screens at `/admin/content/recipes` and, with `public: true`, the API serves `/api/v1/content/recipes`. See [Content types](doc:content-types/overview)."),
      h2('5. Build your site'),
      p("Use the API from any frontend. Every scaffolded project includes an `AGENTS.md` guide for AI coding assistants, and you can pair it with [`@hydrohq/client`](doc:frontends/client) or the [SSR frontend guide](doc:frontends/ssr-frontends)."),
      h2('Use it in the current directory'),
      p("`hydro init` does the same as `hydro new` but scaffolds into the current directory and accepts the same options."),
      code('bash', "mkdir mysite && cd mysite\nhydro init --preset corporate --admin-email you@example.com"),
      warn("Run `hydro new` and `hydro init` on a fresh folder. They write `config.yaml` and `content-types/` and are meant for a new project, not for overwriting one that is already in use."),
    ),

    page(
      'presets',
      'Presets',
      "The twelve starting points for hydro new, which modules they enable and which content types they copy into your project.",
      p("A preset is a starting point: a list of enabled modules and a set of stock content types copied into your project's `content-types/` folder. Everything is plain files afterwards, so you can delete types you do not need and add your own."),
      note("`commerce`, `blog`, and `news` enable dedicated domain modules (`commerce` for storefront orders/carts; `news` and `members` for `blog` and `news`). `crm`, `erp-lite`, `boutique`, `restaurant`, and `saas` are **starter YAML schema packs** built on `collections` (with `audit.log_request_bodies` enabled on `crm`, and hash-chained `audit.chain` enabled on `erp-lite`) so you can customize or extend them without fixed module logic."),
      code('bash', "hydro new --list-presets"),
      table(
        ['Preset', 'For', 'Content types copied'],
        ['`minimal`', 'Pages and media only', '`site_settings`, `site_navigation`'],
        ['`blog`', 'News or blog posts, pages, comments, galleries', '+ `comments`, `galleries`, `faq`'],
        ['`corporate`', 'Company site', '+ `team`, `testimonials`, `faq`'],
        ['`news`', 'News portal', '+ `homepage_sections`, `masthead`, `columnists`, `official_announcements`, `ads`, `polls`, `videos`, `galleries`, `comments`'],
        ['`tr-news`', 'Regional Turkish news portal', 'Same stock types as `news`'],
        ['`docs`', 'Documentation site', '+ `faq`'],
        ['`crm`', 'Customer relationship management', '`crm/companies`, `crm/contacts`, `crm/deals`, `crm/activities`'],
        ['`erp-lite`', 'Light ERP (orders, invoices, payments)', '`erp/*` (9 collection schemas)'],
        ['`commerce`', 'Storefront catalog + cart/checkout/orders', '`commerce/categories`, `commerce/products`, `commerce/variants`, `commerce/product_images`'],
        ['`boutique`', 'Digital boutique catalog & orders', '`boutique/*` (4 schemas)'],
        ['`restaurant`', 'Restaurant/cafe QR menu & reservations', '`restaurant/*` (4 schemas)'],
        ['`saas`', 'SaaS product landing & waitlist leads', '`saas/*` (5 schemas)'],
      ),
      h2('Enabled modules per preset'),
      table(
        ['Preset', 'Modules'],
        ['`minimal`, `corporate`, `docs`', 'core, auth, pages, media, site, collections'],
        ['`blog`, `news`, `tr-news`', 'core, auth, members, pages, media, site, news, collections, analytics'],
        ['`crm`, `erp-lite`, `boutique`, `restaurant`, `saas`', 'core, auth, media, collections'],
        ['`commerce`', 'core, auth, media, collections, commerce'],
      ),
      h2('Changing your mind later'),
      ul(
        "To add a stock type, copy its YAML from the repository's `content-types/` folder into your project and restart.",
        "To turn a module on or off, edit the `modules` list in `config.yaml` and run `hydro migrate`. An inactive module adds no routes, migrations or admin navigation.",
        "Delete any content type file you do not need. Run `hydro content-type validate` afterwards.",
      ),
      note("Stock content types are examples. Fields, labels and options are meant to be edited to fit your project."),
    ),

    page(
      'project-layout',
      'Project layout',
      "What hydro new writes to disk, what is safe to commit, and where each kind of change belongs.",
      h2('A scaffolded project'),
      code('text', `mysite/
├── config.yaml          # runtime configuration (see Configuration)
├── content-types/       # one YAML file per content type
│   ├── site_settings.yaml
│   └── faq.yaml
├── data/                # created at first start: SQLite database and media
│   ├── hydro.db
│   └── media/
├── .gitignore
└── README.md`),
      table(
        ['Path', 'Commit it?', 'Notes'],
        ['`config.yaml`', 'Yes, without secrets', 'Put DSNs, keys and passwords in `HYDRO_*` environment variables or a protected secret file.'],
        ['`content-types/`', 'Yes', 'Your data model. Review changes like code.'],
        ['`data/`', 'No', 'Database and uploaded media. Back it up instead.'],
      ),
      h2('Layout of the HydroGo repository'),
      p("Useful if you build from source or contribute."),
      table(
        ['Path', 'What lives there'],
        ['`cmd/hydro`', 'The CLI and HTTP server entrypoint.'],
        ['`admin/`', 'Svelte 5 + TypeScript + Tailwind admin panel (embedded into the binary).'],
        ['`internal/`', 'Core packages: auth, database, media, collections, search, security, scaffolding.'],
        ['`modules/`', 'Content and domain modules: `pages`, `news`, `members`, `site`, `seo`, `commerce`.'],
        ['`content-types/`', 'Stock YAML content types.'],
        ['`migrations/`', 'SQL migrations for SQLite, PostgreSQL and MySQL.'],
        ['`packages/client`', '`@hydrohq/client`, the typed API client.'],
        ['`examples/`', 'Benchmark and side-service examples.'],
        ['`deploy/`, `scripts/`', 'Docker, Caddy, nginx, hosting examples, install scripts, Windows installer.'],
        ['`docs/`', 'Guides, API baselines, JSON Schema and decision records.'],
      ),
      h2('Where a change goes'),
      table(
        ['You are adding…', 'Put it in'],
        ['A simple content type (FAQ, team, events)', 'One YAML file in `content-types/`. No Go, no Svelte.'],
        ['Content module logic', '`modules/<name>/` with `model.go`, a service, `repository/sqlstore/` and `transport/http.go`.'],
        ['A shared capability', '`internal/<name>/`.'],
        ['An admin screen', '`admin/src/routes/<module>/`.'],
        ['A database change', 'A new directory in `migrations/` with SQL for all three dialects.'],
        ['A CLI command', 'Its own file in `cmd/hydro/<name>_cmd.go`.'],
      ),
      tip("Use `hydro dev` (alias of `hydro run`) or the repository's `go run ./tools/devserver` while working on HydroGo itself. It rebuilds on save and seeds disposable demo data."),
    ),

    page(
      'coming-from-pocketbase',
      'Coming from PocketBase',
      "Concept mapping, developer workflow, and how to graduate from embedded SQLite to PostgreSQL forced RLS or MySQL/MariaDB without rewriting your frontend.",
      p("If you already know PocketBase, HydroGo feels immediately familiar: one Go executable, SQLite WAL out of the box, row-level access expressions (`@auth.id == author_id`), realtime SSE subscriptions, and an embedded Admin Studio. The difference is that HydroGo is designed to stay git-reviewable and scale smoothly into PostgreSQL forced Row-Level Security or MySQL without changing application code."),
      h2('Concept mapping'),
      table(
        ['PocketBase', 'HydroGo', 'Notes'],
        ['`pb_data/data.db`', '`hydro_data/hydro.db`', 'Zero-config `hydro serve` creates `./hydro_data/hydro.db` (SQLite WAL), `./hydro_data/media`, and `./content-types` automatically.'],
        ['Admin UI Collections', '`content-types/*.yaml` + Studio', 'Create schemas visually in Studio **Content Types** or edit plain YAML files in git; both stay in sync and migrate live.'],
        ['API Rules (`@request.auth.id`)', '`access_rules` (`@auth.id`, `public`, `member`, `admin`)', 'Row-level expressions work identically in YAML and in the Studio visual rule selector.'],
        ['`pb.collection("posts").getList(...)`', '`client.collection("posts").list(...)`', '`@hydrohq/client` supports `filter`, `expand`, keyset cursor `after`, `iterate()`, and `subscribe()`.'],
        ['Realtime SSE', '`GET /api/v1/content/{type}/subscribe`', 'Built-in SSE event stream with `Last-Event-ID` resume and automatic reconnect in `@hydrohq/client`.'],
        ['SQLite only', 'SQLite WAL, PostgreSQL (forced RLS), or MySQL', 'Start on SQLite locally and switch `database.dialect` to `postgres` or `mysql` when you need multi-instance concurrency, shared hosting MySQL, or tenant RLS.'],
        ['`pocketbase.New()` Go extension', '`github.com/hydrohq/hydrogo` + `hydro build --with`', 'Attach `Before*`/`After*` hooks, custom auth routes, distributed cron jobs, and Go workflow actions without forking core.'],
        ['Custom background queues / `pb_hooks`', 'Opt-in Durable YAML Workflows (`workflows/*.yaml`)', 'Multi-step `delay` waits, SSRF-protected HTTP calls, exponential retries, and step-level `/admin/workflows` Replay UI backed by SQL.'],
        ['`pocketbase update` command', 'Ed25519 updates + 60s `.prev` rollback', 'Signed binary updates verify checksums, snapshot SQLite, and roll back automatically if `/healthz` fails within 60 seconds.'],
      ),
      h2('1. Five-second zero-config boot'),
      p("Run `./hydro serve` in an empty folder. HydroGo initializes `./hydro_data/hydro.db`, applies all migrations, and prints a single-use browser setup link (`/admin/setup?token=...`) plus `/api/v1/openapi.json`."),
      code('bash', `./hydro serve
# Prints:
# Admin setup: http://127.0.0.1:8080/admin/setup?token=...
# API & Docs:  http://127.0.0.1:8080/api/v1/openapi.json`),
      h2('2. Migrate client code to @hydrohq/client'),
      tabs(
        {
          label: 'Before (PocketBase JS)',
          lang: 'typescript',
          code: `import PocketBase from 'pocketbase';
const pb = new PocketBase('https://api.example.com');

const page = await pb.collection('articles').getList(1, 20, {
  filter: 'status = "published"',
  expand: 'author',
});`,
        },
        {
          label: 'After (@hydrohq/client)',
          lang: 'typescript',
          code: `import { createHydroGoClient } from '@hydrohq/client';
const client = createHydroGoClient('https://api.example.com');

const page = await client.collection<Article>('articles').list({
  limit: 20,
  filter: { status: 'published' },
  expand: ['author'],
});`,
        },
      ),
      h2('3. Moving from SQLite to PostgreSQL RLS or MySQL'),
      ol(
        "Export existing content cleanly with `hydro portable export --path export.json --config config.yaml`.",
        "Point `database.dialect: postgres` (PostgreSQL 15+ with a `NOSUPERUSER NOBYPASSRLS` role) or `database.dialect: mysql` (MySQL 8+ / MariaDB) and `HYDRO_DATABASE_DSN` at your target database.",
        "Run `hydro migrate --config config.yaml` and verify isolation with `hydro portable import --path export.json --dry-run` followed by `--confirm`.",
      ),
      tip("Open **Content Types → API Preview** inside the Studio at any time to copy tailored `cURL`, `@hydrohq/client`, and MCP snippets for each collection."),
    ),
  ],
};
