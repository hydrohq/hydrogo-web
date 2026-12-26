export interface ChangelogEntry {
  version: string;
  date: string;
  highlights: string[];
}

export const changelog: ChangelogEntry[] = [
  {
    version: 'v0.23.0',
    date: 'December 26, 2026',
    highlights: [
      '**Semantic CRM/ERP Field Formats (`#240`):** Added `format` (`email`, `phone`, `url` on `text`; `currency`, `percent`, `rating` with 0–5 default bounds on `number`), `currency`, and `currency_field` across schema validation, OpenAPI enrichment, CSV/XLSX import templates, `hydro verify --live` negative probes, Studio modal, and smart table/form rendering (`mailto:`, `tel:`, safe `http(s)` links, copy buttons, star ratings).',
      '**Spreadsheet Inline Table Editing & `PATCH` API (`#240`–`#241`):** Added `PATCH /api/v1/admin/content/{type}/{id}` (`{"fields": {...}, "version": N}`) with optimistic `version` CAS, `Idempotency-Key`, conditional `read_only_when`, field-level `permission`/`write_permission`, and `Access.Owner` enforcement. Upgraded `ListTableView` with double-click/`Enter`/`F2` cell editing, `Tab`/`Shift+Tab`/arrow grid navigation, 220ms debounced row preview, sticky first data column, and persistent drag-resizable columns.',
      '**30-Day Collection Soft-Delete (`Trash`, `#241`):** Added 3-dialect RLS migration `202612260001_collection_trash_favorites_comms` and `/api/v1/admin/content-trash/{type}` (`GET`, `POST /{trash_id}/restore`, `DELETE /{trash_id}`) preserving encrypted fields at rest and respecting `on_delete: restrict`, `Access.Owner`, `PeriodLock`, and GDPR retention cleanup, paired with `CollectionTrashModal` guarded by `ConfirmDialog`.',
      '**Personal Sidebar `Favorites` (`#241`):** Added `/api/v1/admin/favorites` scoped per `(tenant_id, user.ID)` so operators can pin collections, saved views, and records right inside the sidebar.',
      '**Inbound Comms Ingest & Unified Timeline (`#241`):** Added `POST /api/v1/admin/comms/inbound` with RFC 5322 `"Name <email>"` parsing, auto-matching against `format: email`/`phone` fields, `message_id` deduplication, masked sender display, and unified chronological merging in `Comms` and `All` activity timelines. Also fixed an SQLite nested-audit deadlock on atomic CSV/XLSX imports and `_batch` transactions.',
    ],
  },
  {
    version: 'v0.22.0',
    date: 'December 26, 2026',
    highlights: [
      '**Exhaustive Live Route Matrix & `confirmguard` (`#235`):** Added `tools/confirmguard` static CI gate enforcing confirmation dialogs on destructive admin mutations, and `TestExhaustiveRouteSecurityAndResilienceMatrix` executing **3,267 real HTTP cases** across **386 live routes × 6 actors** (`anonymous`, `member`, `viewer`, `editor`, `scoped_sa`, `admin`). Fixed two real `500` errors: `POST /auth/me/mfa/enroll` & `/enable` (`ErrMFAUnavailable` → `503`) and `POST /api/v1/admin/media/{id}/ready` (`sql.ErrNoRows` → `404`).',
      '**`hydro verify` Static+Live Audit & `hydro generate tests --ui/--check` (`#236`):** Added `internal/verify` + `hydro verify [--config] [--dir] [--live] [--strict] [--json]` covering static checks (`security.public_pii`, `ux.danger_without_confirm`, `states.unreachable`, missing i18n) and live API execution (`erp-lite` 76/76, `crm-core` 58/58). Extended `hydro generate tests` with `--ui` Playwright specs, `--check` drift exit, and state-guard tests.',
      '**Concurrency Invariants, Go Native Fuzzing, 120-Render UI Matrix & Nightly QA (`#237`):** Added `tests/contract/exhaustive_invariants_test.go` (20-way double-entry ledger + 5 reversals, 10-way `Idempotency-Key` storm, 20-way gap-free sequences, 25-way chained audit verification), native Go fuzz targets (`FuzzParseExpr`, `FuzzConfirmPromptYAML`, `FuzzDefinitionYAML` — 228k+ smoke execs, 0 panics), `e2e/journeys/exhaustive-ui-audit.spec.ts` (120 renders across desktop/mobile × light/dark × EN/TR/AR RTL), and `.github/workflows/nightly-qa.yml`.',
    ],
  },
  {
    version: 'v0.21.0',
    date: 'December 25, 2026',
    highlights: [
      '**Declarative YAML Confirmations (`confirm:`):** Added shorthand (`true`/`false`) and full mapping support (`title`/`titles`, `message`/`messages`, `button`/`buttons`, `style`, `require_text`) on `actions`, `states.transitions`, and `conversions` with strict YAML key validation and typed `requireText` gating across all 13 locales.',
      '**Semantic Styles, Field UX & `bulk_actions` (`#233`):** Added `style` (`default`/`primary`/`danger`) and localized `labels`, field `help`/`helps`, `placeholder`/`placeholders`, and validated `default` values, `ListBulkToolbar` `bulk_actions` support, and extended `hydro i18n check` auditing.',
    ],
  },
  {
    version: 'v0.20.1',
    date: 'December 25, 2026',
    highlights: [
      '**Admin Confirmation Guardrails (`#231`):** Added consistent confirmation prompts across 12 unconfirmed admin actions (member disable/enable, workflow toggles/delete, active device/session revokes, OAuth toggle, saved view/attachment/note/tab deletes, demo reset, discount re-enable) across all 13 locales.',
    ],
  },
  {
    version: 'v0.20.0',
    date: 'December 25, 2026',
    highlights: [
      '**Elevated Admin UI & Responsive 12-Col Dashboards (`#229`):** Refined light/dark surface tokens, full-width responsive views, balanced 12-column declarative dashboard grids with gradient charts and activity heatmap, compact Header `● Demo` pill, `My Week` hub, 4-tab CRM activity timeline (`All`/`Notes`/`History`/`Comms`), calendar resource swimlanes, and radial relation graph.',
      '**Multi-Language Schemas, `hydro i18n check` & Extension i18n:** Added YAML locale maps across dashboards, content types, and workspaces; database-free `hydro i18n check --strict`; and `registerMessages` / `tKey` / `AdminExtension.messages` across all 13 locales (including Arabic RTL).',
    ],
  },
  {
    version: 'v0.19.0',
    date: 'December 25, 2026',
    highlights: [
      '**CRM & ERP-Lite Core Primitives (`#223`–`#227`):** Added declarative `conversions:` document chains (`Quote → Order → Delivery → Invoice → Receipt`), record notes/`@mentions`/attachments/follow-up tasks (`202612160001_record_notes`), transactional bulk field edit & atomic record merge (`/_bulk-update`, `/_merge`), unified record communication timeline (`202612160002_notify_outbox_record_ref`), Trial Balance & AR/AP Aging financial statements, and starter packs `examples/packs/crm-core` & `erp-lite`.',
    ],
  },
  {
    version: 'v0.18.1',
    date: 'December 16, 2026',
    highlights: [
      '**ERP-Lite Positioning & Opt-In Clarity:** Clarified core ERP-lite operational primitives (double-entry ledger primitive vs. external tax/e-invoice modules), YAML `workflows/` as the single workflow source of truth, and Early Access status for enterprise add-on roadmap connectors.',
      '**Zero-Config Onboarding Docs & `config.example.yaml`:** Documented opt-in module toggles (`workflows`, `ledger`, `push`, `commerce`) cleanly in `config.example.yaml` and replaced stale credential references in `docs/DOCS.md` with first-run setup + Live Admin Sandbox links.',
    ],
  },
  {
    version: 'v0.18.0',
    date: 'December 15, 2026',
    highlights: [
      '**Compound Filter Builder, Saved Views & Column Picker (`#202`, `#211`):** Added 3-dialect RLS `admin_saved_views` persistence, `contains` filtering, team-shared Saved Views, Column Visibility Picker, `All Workspaces` header switcher, and interactive 13-locale **Editable Dashboard Studio** (sparkline KPIs, multi-series charts, drag-and-drop Edit Cards mode, Add Card drawer, and tabs).',
      '**Runtime QA Hardening & Starter Presets (`#203`–`#210`):** Enforced action `when` conditions on record forms, emitted record-targeted audit events for revisionless activity timelines, added `--config` to `hydro workflow list/validate`, omitted disabled-module routes from `/api/v1/openapi.json`, exposed every scaffold preset safely, and shipped starter dashboards/workflows across presets.',
    ],
  },
  {
    version: 'v0.17.0',
    date: 'December 15, 2026',
    highlights: [
      '**Visual DAG Workflow Backend & Draft/Publish Lifecycle (#189):** Added `workflow_definitions` 3-dialect RLS migrations, graph cycle/branch validation (`if_else` and `filter` steps), draft-safe `StartDraftRun` test execution, and Admin CRUD / Publish / Toggle / Version Restore HTTP endpoints.',
      '**Visual DAG Workflow Studio (#190):** Added the interactive `/admin/workflows/:id` node-and-branch canvas with SVG connectors, Inspector, live validation badges (`N to fix`), Draft/Publish versioning (`v1`, `v2`, Restore), YAML export, and 3-pane Test-Run trace viewer.',
      '**Collection KPI Strip & Exact-Decimal Calculate Footer (#191):** Added a live Aggregate API KPI summary strip above collection tables (`Total records`, exact sum/avg, leading filterable group) and a persistent `Calculate` table footer (`Count`, `Sum`, `Average`, `Min`, `Max`) powered by server-side `*big.Rat` math.',
      '**Record State Stepper, One-Click Workflow Trigger & `⌘K` Filter Chips (#192):** Added clickable state-machine progression (`FormStateStepper`), record-level `Run workflow` action (`RecordWorkflowMenu`), `‹ i of N ›` Prev/Next record stepper, category filter chips in Command Search, and disabled-module search guards.',
    ],
  },
  {
    version: 'v0.16.0',
    date: 'December 14, 2026',
    highlights: [
      '**Human-in-the-Loop Workflow Approval Inbox (#174):** Added `action: approval` steps inside `internal/workflows`, 3-dialect RLS `workflow_approvals` migrations, approve/reject endpoints with `Idempotency-Key` protection, SSE/WebSocket updates, and `/admin/approvals` Approval Inbox.',
      '**Declarative YAML Dashboards & SVG Charts (#175):** Added `views.dashboard` / `admin_app.dashboards` powered by the exact-decimal Aggregate API, rendering KPI summary cards plus bar, line, and donut charts with `admin_theme` support and field/role permission filtering.',
      '**Opt-In Double-Entry Ledger & Cash Reconciliation (#176):** Added the opt-in ledger module (`ledger_accounts`, `ledger_journals`, `ledger_lines`) with exact balances, immutable `ReverseJournal` compensating entries, statements, and daily cash close reconciliation.',
      '**Mobile-First Auth & Push Device Registry (#177):** Added short-lived JWT + rotating reuse-detected refresh tokens (`/api/v1/auth/mobile/*`), CSRF-free Bearer authentication, unified `push_devices` registration (FCM, APNs, and Web Push with `privacy_mode`), and active-device revocation.',
      '**Admin Studio Polish & v0.16.0 Live Sandbox (#178–#182):** Fixed fresh collection mounting (`LazyView`), bilingual labels, Dark Mode preset specificity, schema-gated Store/Settings navigation, `SearchCommandModal` route guards, zero `svelte-check` warnings, and upgraded the client-side `/demo/` sandbox.',
    ],
  },
  {
    version: 'v0.15.1',
    date: 'December 14, 2026',
    highlights: [
      '**Zero-Checkout `hydro build` Fix (`cmd/hydro/build_cmd.go`):** Stage a clean writable build workspace when `core` lives inside `GOMODCACHE`, fixing Go `-overlay` errors on external plugin builds.',
      '**Actionable `hydro doctor` Remediation (`cmd/hydro/ops_cmd.go`):** Explain cleanly to run `hydro serve` or `hydro migrate` when inspecting an empty uninitialized database.',
      '**Zero-Script `@hydrohq/client@0.15.1`:** Moved `tsc` compilation explicitly to release packaging so `npm`/`pnpm` install without lifecycle-script warnings.',
    ],
  },
  {
    version: 'v0.15.0',
    date: 'December 14, 2026',
    highlights: [
      '**Admin Studio App Shell, Themes & Workspaces (#72, #151, #158):** Added `admin_theme` presets (`default`, `soft-app`, `minimal-rail`), `app_mode` UI chrome hiding, hybrid `admin_app.workspaces[]` switcher across CMS/CRM/ERP surfaces, extension `ctx.ui` + `hydro dev` watch reload, live sidebar queues, and config-pinned indicators.',
      '**Declarative ERP/CRM Primitives (#85–#92, #118):** Added master-detail `lines` with exact decimal rollups, saved filter tabs & drag-and-drop Kanban boards, Resource Calendar with atomic slot guards, immutable cancel/amend (`-v2`) workflows, parameterized record/bulk actions, backlink related lists & activity timeline, exact rational Aggregate API, server-enforced `read_permission`/`write_permission`, and mandatory optimistic locking.',
      '**Print Templates, Dry-Run Import, Delta Stock & Search Synonyms (#75–#77, #93, #94, #111):** Added `html/template` `@media print` engine + Admin preview modal, zero-dependency CSV/XLSX dry-run import + templates, atomic delta stock ledger (`commerce_stock_movements`) + `StockView`, and `search_synonyms` across SQLite FTS5, PostgreSQL `tsvector`, MySQL `FULLTEXT`, and Meilisearch.',
      '**Enterprise Security, Compliance, AI & Air-Gapped Operations (#78–#82, #98, #104–#112):** Added outbound egress firewall & Admin CIDR/GeoIP fence, AES-256-GCM field encryption + blind indexes, retention policies/legal holds/DSAR/PII masking, `residency` metadata + `hydro compliance report`, on-prem OpenAI-compatible AI adapters with token budget ledger, `App.RegisterMigration` + private attachments, release tracks (`stable`/`beta`/`alpha`), and internal `file://`/mirror signed updates (`update.manifest_url`).',
    ],
  },
  {
    version: 'v0.14.1',
    date: 'December 12, 2026',
    highlights: [
      'TypeScript Client SDK (`@hydrohq/client@0.14.1`): `client.search(query)` for `/api/v1/search` (collections, locale, paging, draft visibility with a bearer token) and `client.realtime.subscribe(channels, cb, { transport: "sse" | "ws" })` with `Last-Event-ID` replay and automatic exponential-backoff reconnects.',
      'Admin Studio live notifications: workflow engine failures publish structured `workflow.failed` events to `staff:workflows`, and the notification bell subscribes to `staff:commerce` (`order.paid`) and `staff:workflows` over SSE with a live indicator and clickable toasts.',
    ],
  },
  {
    version: 'v0.14.0',
    date: 'December 12, 2026',
    highlights: [
      'Declarative full-text and pluggable collection search (#41): `search_weight` (1–10) on searchable fields, a three-dialect index migration (SQLite FTS5, PostgreSQL `tsvector` + GIN + forced RLS, MySQL `FULLTEXT`), pluggable `search.IndexDriver` (built-in SQL plus Meilisearch via `search.driver` / `HYDRO_SEARCH_*`), public `GET /api/v1/search`, and `hydro search reindex`.',
      'Auth-aware realtime SSE and pure-Go WebSockets (#42): channel policies across `public:*`, `member:<id>`, `staff:*` and `content:<type>`, `GET /api/v1/realtime/events` with `Last-Event-ID` replay, RFC 6455 `/api/v1/realtime/ws` with Origin defense, automatic `order.paid` broadcasts, and `rt.Publish` plus `hydrotest.RealtimeSpy`.',
    ],
  },
  {
    version: 'v0.13.0',
    date: 'December 2026',
    highlights: [
      'Admin Studio **AI Access & MCP** screen (`/admin/ai-access`, #45): live Streamable HTTP MCP URL, 1-click copy tabs (`Antigravity`, `Cursor`, `Claude Code`, `Claude Desktop`), exposed MCP tools catalog, active API token management with instant revocation, and filterable AI write audit log.',
      'Public `github.com/hydrohq/hydrogo/hydrotest` testing package (#43): isolated in-memory test harness (`hydrotest.New(t)`, `MemoryRecordStore`, `WorkflowSpy`, `DoRoute` with `AsMember`/`AsStaff`/`WithTenant`, hook triggers, `RunWorkflowAction`, and `RunCron`) used by `hydro plugin new`.',
    ],
  },
  {
    version: 'v0.12.0',
    date: 'December 2026',
    highlights: [
      'Zero-checkout `hydro build` & `hydro.build.yaml`: build custom binaries in any project directory by downloading `github.com/hydrohq/hydrogo@<version>` via `go mod download`, with `--core`, `--manifest`, and cross-compilation (`--goos`, `--goarch`).',
      'Custom edition safety & plugin metadata (`edition=custom`): custom binaries stamp `edition=custom` and compiled plugin paths (`hydro version --json`), while `hydro upgrade` blocks stock overwrites and points operators to `hydro.build.yaml` + `hydro build`.',
      'Added `hydro plugin new <name>` scaffolding, `hydro plugin list`, and automatic `hydro dev` plugin builds when `hydro.build.yaml` is present (`--no-build` to opt out).',
    ],
  },
  {
    version: 'v0.11.0',
    date: 'December 2026',
    highlights: [
      'Conditional YAML workflow steps (`when:`): safe, bounded boolean evaluator supporting `==`, `!=`, `>`, `>=`, `<`, `<=`, `&&`, `||`, `!`, `contains`, parentheses, and `steps.<id>.skipped` chaining with zero DB migration required.',
      'Admin Studio `/admin/workflows` step inspector renders a dedicated `Skipped` (`Atlandı`) badge for skipped steps alongside synced multi-locale translations.',
      'Direct `rt.TriggerWorkflow(ctx, workflowID, payload)` on public `hydrogo.Runtime` so Go hooks, custom HTTP routes, cron jobs, and `go.handler` steps can enqueue durable workflows in one line.',
    ],
  },
  {
    version: 'v0.10.0',
    date: 'December 2026',
    highlights: [
      'Declarative durable workflows (`workflows/*.yaml`, opt-in `workflows` module): event (`member.registered`, `content.*`, `order.paid`), distributed cron (`cron`), and manual triggers persisted in SQL.',
      'Crash-recoverable execution engine (`internal/workflows`): lease-based claiming, step checkpoints, exponential backoff retries, durable `delay` suspension/resumption, SSRF-protected `http.request/post/get`, `mail.send`, `record.create/update`, and Go `go.handler` actions.',
      'Three-dialect migrations (`workflow_runs`, `workflow_steps`) for SQLite, PostgreSQL (fail-closed forced RLS), and MySQL.',
      'Admin Studio `/admin/workflows` dashboard with run inspector & one-click failed-step Replay, `hydro workflow validate|list|runs` CLI, and `workflow_list` / `workflow_runs` MCP tools.',
    ],
  },
  {
    version: 'v0.9.0',
    date: 'December 2026',
    highlights: [
      'Public Go Extensibility SDK (`github.com/hydrohq/hydrogo`, ADR 0039): attach synchronous `Before*` validation/enrichment hooks (`OnBeforeMemberRegister`, `OnBeforeRecordCreate/Update/Delete`) and post-commit `After*` hooks (`OnAfterOrderPaid`, etc.) without forking core.',
      'Authenticated custom HTTP routes (`PublicAccess`, `RequireMember`, `RequireStaff`, optional `CSRFExempt`), distributed cron jobs (`App.Cron`), and named `App.WorkflowAction` handlers.',
      '`hydro build --with <module-or-dir>` CLI compiles external Go plugin modules into a single static binary alongside `examples/custom-backend` and `member.registered` outbox/workflow events.',
      'Fail-closed error boundary (`hydrogo.HTTPError` for controlled 4xx field errors; arbitrary internal errors remain sanitized).',
    ],
  },
  {
    version: 'v0.8.0',
    date: 'December 2026',
    highlights: [
      'Opt-out anonymous installation heartbeat telemetry (ADR 0038): disabled by `HYDRO_TELEMETRY=0` / `DO_NOT_TRACK=1`, dev/CI excluded, with live toggle & past-record deletion in Admin Studio.',
    ],
  },
  {
    version: 'v0.7.9',
    date: 'December 2026',
    highlights: [
      'Go 1.27.5 toolchain and CI matrix upgrade across build, security, resilience, and release workflows.',
      'Aligned docs and starter examples with zero-step `hydro serve` and the pre-built `@hydrohq/client` tarball.',
    ],
  },
  {
    version: 'v0.7.8',
    date: 'December 2026',
    highlights: [
      '`hydro new` + `hydro serve` just works: a new project\'s empty SQLite database is migrated on first serve outside production, so the admin setup link opens straight away.',
      'Frontend CORS out of the box: new projects allow the local Next.js, Vite/SvelteKit and Astro dev origins.',
      '`hydro serve` prints the Admin and API/OpenAPI addresses on start.',
      '`@hydrohq/client` ships as a pre-built tarball on every release: `npm install https://github.com/hydrohq/hydrogo/releases/latest/download/hydrohq-client.tgz`.',
    ],
  },
  {
    version: 'v0.7.7',
    date: 'December 2026',
    highlights: [
      'English first run: zero-config `hydro serve` and `hydro new` start with the `en` content locale (`tr-*` presets stay Turkish); existing `config.yaml` projects are unchanged.',
      'Translated content type labels: optional `labels: {tr: ...}` on content types and fields, applied by the admin for its active language.',
      'Complete OpenAPI: `/api/v1/openapi.json` and `hydro sdk generate` include Pages and News for active modules, without a repository checkout.',
      'Getting-started card on an empty dashboard: create, read from the API, connect a frontend.',
    ],
  },
  {
    version: 'v0.7.6',
    date: 'December 2026',
    highlights: [
      'Zero-flag CLI ergonomics: `hydro serve`, `doctor`, `validate`, and `migrate` auto-detect `./config.yaml` and zero-config `./hydro_data/hydro.db`.',
      'Headless CORS defaults for `/api/v1/content/*`, `/api/v1/openapi.json`, and `/api/v1/site/themes` with local dev ports allowed out of the box.',
      'Improved `hydro mcp config` absolute project paths, listed `hydro mcp` in `--help`, removed empty `.bak-*` snapshots during `hydro new`, and fixed TypeScript SDK union-array syntax.',
    ],
  },
  {
    version: 'v0.7.5',
    date: 'December 2026',
    highlights: [
      'Generic `paymentAddon` registration hook powering official external payment modules such as `hydrohq/hydro-stripe` (`v0.1.0`).',
      'Calmer zero-config local dev boot log (`INFO` summary instead of warning spam) and explicit `$HOME/.local/bin` PATH instructions in `install.sh`.',
      '640px automatic PDF cover thumbnails, updater migration DSN collision fix, and commerce `base_price` override fallback fix.',
    ],
  },
  {
    version: 'v0.7.4',
    date: 'December 2026',
    highlights: [
      'Zero-config `hydro serve` startup with auto-created SQLite WAL directory + `/admin/setup` 3-step onboarding wizard.',
      'Streamable HTTP MCP protocol negotiation (2025-03-26) + `hydro mcp config` for Antigravity, Cursor, Claude Code, and Codex.',
      'Signed self-update migration reliability fix (forwards `--config` cleanly without duplicate DSN collision) + sidebar amber update dot.',
      'Embedded OAuth 2.1 consent UI, OpenAPI Preview Drawer inside Content Types editor, and variant price-override fallback warnings.',
    ],
  },
  {
    version: 'v0.7.3',
    date: 'December 2026',
    highlights: [
      'Schema-driven `ProductRelationTab` for managing product-to-product and custom related collections directly in the product editor.',
      'Built-in un-attended auto-update scheduler (`off` / `patch` / `minor`) with configurable maintenance hours and 6h failure backoff.',
      'Admin Studio update availability checks, changelog viewer, and transparent anonymous telemetry controls (today on by default and opt-out via Admin or `HYDRO_TELEMETRY=0`).',
    ],
  },
  {
    version: 'v0.7.2',
    date: 'November 2026',
    highlights: [
      '60-second post-update readiness watchdog with automatic `.prev` binary rollback on boot or health timeout.',
      'Pre-update SQLite snapshot protection before running signed release migrations.',
      'Hardened update gateway manifest verification with Ed25519 signatures and domain pinning.',
    ],
  },
  {
    version: 'v0.7.0',
    date: 'November 2026',
    highlights: [
      'Standalone HTTPS via `--ssl=auto --domain` (ACME / Let’s Encrypt) alongside shared-hosting CGI/FastCGI support.',
      'Commerce order lifecycle hardening: idempotent outbox events, atomic last-item inventory locks, and unresolved refund tracking.',
      'Svelte 5 Admin Studio visual refresh with grouped navigation, dark mode, and mobile drawer responsiveness.',
    ],
  },
];
