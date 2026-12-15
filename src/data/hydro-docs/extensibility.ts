import { type DocSection, page, p, h2, h3, code, note, tip, table, ul } from './types';

export const extensibility: DocSection = {
  id: 'extensibility',
  title: 'Workflows & Go SDK',
  pages: [
    page(
      'architecture-guide',
      'Extensibility lifecycle, modules & deploy',
      'The complete mental model: how to choose between YAML rules, Go plugins, and side services — plus local dev, module management, production builds, and upgrades.',
      p("HydroGo keeps simple projects **zero-code** while giving teams full Go extensibility when custom business rules demand it — **without ever forking core**."),
      h2('1. Choose the right extension level'),
      table(
        ['Level', 'When to use', 'Tools / Files', 'Rebuild binary?'],
        ['**Level 1: Declarative YAML**', 'Schemas, RBAC rules, conditional drips (`when:`), delays, webhooks, CRM pushes, email drips', '`content-types/*.yaml`, `workflows/*.yaml`', 'No (hot reload / restart)'],
        ['**Level 2: Compiled Go Plugins**', 'Synchronous `4xx` gates (`OnBefore*`), custom REST endpoints, custom auth/pricing logic, `go.handler` actions', '`plugins/<name>/*.go` + `hydro.build.yaml`', 'Yes (`hydro build` / `hydro dev`)'],
        ['**Level 3: Side Services / Frontends**', 'Heavy ML/PDF workers, separate queues, SvelteKit / Next.js / Astro storefronts', 'TypeScript SDK (`@hydrohq/client`), webhooks, MCP', 'Independent deploy'],
      ),
      h2('2. Built-in modules vs. Go plugins'),
      ul(
        "**Built-in modules (`modules:` in `config.yaml`):** First-party capabilities already shipped inside HydroGo (`core`, `auth`, `members`, `pages`, `news`, `media`, `site`, `seo`, `collections`, `commerce`, `workflows`, `tenancy`). Turn them on/off in `config.yaml` and run `hydro migrate`.",
        "**Go plugins (`plugins:` in `hydro.build.yaml`):** External or local Go packages importing `github.com/hydrohq/hydrogo` (such as your own business rules or third-party modules like `github.com/acme/hydro-erp@v1.2.0`). They register at startup via `hydrogo.Register(...)` and compile into your single binary via `hydro build`.",
      ),
      h2('3. Day-to-day local development'),
      code('bash', `# 1. Start a project and scaffold a Go plugin (auto-creates hydro.build.yaml)
hydro new myshop --preset commerce --admin-email dev@example.com
cd myshop
hydro plugin new vip-rules

# 2. Run unit tests on your plugin logic directly
(cd plugins/vip-rules && go mod tidy && go test ./...)

# 3. Start the dev server (hydro dev auto-builds hydro.build.yaml first!)
hydro dev            # pass --no-build to skip rebuilding plugins on fast content edits`, 'local workflow'),
      h2('4. Production builds & deployments'),
      p("Because `hydro` is a single pure-Go static binary (SQLite uses pure-Go `modernc.org/sqlite`), you can cross-compile on your Mac/CI and ship one binary to any Linux VPS — or package a multi-stage Docker image:"),
      code('bash', `# Cross-compile from macOS/Windows to a Linux VPS:
hydro build --goos linux --goarch amd64 --output dist/hydro-linux-amd64

# Deploy on VPS:
hydro backup sqlite --destination backups/ --config config.yaml
sudo systemctl stop hydrogo && sudo install -m 0755 dist/hydro-linux-amd64 /usr/local/bin/hydro
hydro migrate --config config.yaml && hydro doctor --config config.yaml
sudo systemctl start hydrogo`, 'VPS deploy'),
      h2('5. How upgrades work (stock vs. custom binary)'),
      ul(
        "**Stock binary (`edition=core`):** Update with one click in **Admin → System → System Updates** or `hydro upgrade apply --yes` (Ed25519-verified + automatic rollback watchdog).",
        "**Custom binary (`edition=custom`):** `hydro build` automatically stamps `edition=custom` and your compiled plugin list (`hydro version --json`). In-place stock auto-updates are **safely blocked** so your plugins cannot be accidentally overwritten. To upgrade HydroGo core, bump `core:` in `hydro.build.yaml`, run `hydro build`, back up, and run `hydro migrate`.",
      ),
      tip("Run `hydro plugin list` and `hydro version --json` in any environment to verify exactly which core version and Go plugins are compiled into the running binary."),
    ),
    page(
      'durable-workflows',
      'Durable Workflows (YAML)',
      'Build crash-recoverable multi-step automations in YAML with delays, retries, SSRF-protected HTTP calls, email, collection writes, and Admin Studio replay.',
      p("When you want background automations that survive server restarts — welcome email drips, 24-hour waits, webhook retries, or post-checkout fulfilment — enable the opt-in `workflows` module (`v0.10.0+`). No Go code or external queue broker is required."),
      note("`workflows` is strictly opt-in. When it is not listed under `modules:` in `config.yaml`, HydroGo creates zero routes, zero background workers, and zero Admin navigation entries."),
      h2('1. Enable the module & run migrations'),
      code('yaml', `modules: [core, auth, members, pages, media, site, news, collections, workflows]
workflows_dir: workflows # default (override with HYDRO_WORKFLOWS_DIR)`, 'config.yaml'),
      code('bash', `hydro migrate --config config.yaml
hydro serve --config config.yaml`),
      h2('2. Write a YAML workflow'),
      p("Drop `.yaml` files inside `workflows/`. Safe dot-path interpolation (`{{ event.* }}`, `{{ steps.<id>.* }}`, `{{ run.id }}`) passes data between steps without arbitrary code execution:"),
      code('yaml', `id: welcome-member
name: New Member Drip
description: Send welcome email, wait 24h, push to CRM, and record onboarding note
trigger:
  event: member.registered
  manual: true
steps:
  - id: welcome_mail
    action: mail.send
    when: "event.total_cents >= 50000 && !(event.tags contains 'suppress_email')"
    to: "{{ event.email }}"
    subject: "Welcome aboard"
    text: "Your account is ready."

  - id: fallback_note
    action: record.create
    when: "steps.welcome_mail.skipped == true"
    collection: onboarding_logs
    data:
      email: "{{ event.email }}"
      status: "skipped_mail"

  - id: wait_one_day
    action: delay
    duration: 24h

  - id: crm_push
    action: http.post
    url: "https://crm.example.com/api/leads"
    body:
      email: "{{ event.email }}"
      member_id: "{{ event.id }}"
    retry:
      max_attempts: 5
      backoff: 30s

  - id: log_note
    action: record.create
    collection: onboarding_logs
    data:
      email: "{{ event.email }}"
      status: "completed"

  - id: custom_erp
    action: go.handler
    handler: erp.sync
    input:
      member_id: "{{ event.id }}"`, 'workflows/welcome-member.yaml'),
      h2('Conditional steps (`when:`)'),
      p("Guard any step with a safe, bounded `when:` expression (`v0.11.0+`) evaluated against `event.*`, `steps.*`, and `run.*`. Supported operators: `==`, `!=`, `>`, `>=`, `<`, `<=`, `&&`, `||`, `!`, `contains`, parentheses, and optional `{{ path }}` wrappers:"),
      ul(
        "**Fail-fast validation:** Malformed `when:` expressions fail immediately on startup or `hydro workflow validate`.",
        "**Non-destructive skipping:** Unmet conditions record a durable `skipped` step execution (`steps.<id>.skipped == true`) with a `Skipped` / `Atlandı` badge in Admin Studio instead of failing the run.",
        "**No code execution:** Non-Turing-complete parser bounded to 512 chars, 64 tokens, and nesting depth 16.",
      ),
      h2('Triggers & built-in actions'),
      table(
        ['Trigger / Action', 'Kind', 'Details'],
        ['`member.registered`', 'Event', 'Fires after web, OAuth, or mobile member signup (`email`, `id`, `created_at`).'],
        ['`content.created` / `updated` / `deleted`', 'Event', 'Fires after collection record mutations (`collection`, `id`, `version`, `data`).'],
        ['`order.paid`', 'Event', 'Fires when commerce payment settles (`order_id`, `order_number`, `total_cents`, `customer_email`).'],
        ['`cron`', 'Schedule', 'Standard 5-field cron coordinated across instances via atomic `TryClaimCronSlot`.'],
        ['`manual: true`', 'Manual / API', 'Triggered from Admin Studio `/admin/workflows` or `POST /api/v1/admin/workflows/{id}/trigger`.'],
        ['`delay`', 'Action', 'Suspends the run (`waiting`) in SQL until `next_run_at`; resumes cleanly after restarts.'],
        ['`http.request` / `http.post` / `http.get`', 'Action', 'Outbound HTTP with SSRF protection (blocks loopback/metadata IPs unless `allow_internal: true`) and exponential retries.'],
        ['`mail.send`', 'Action', 'Sends email through the configured SMTP or Resend/Postmark mailer.'],
        ['`record.create` / `record.update`', 'Action', 'Creates or updates records in any dynamic YAML collection.'],
        ['`if_else` / `filter`', 'DAG Logic (`v0.17.0+`)', 'Visual canvas branching (`Yes` / `No` paths) and bounded filter gates evaluated safely without scripting runtimes.'],
        ['`approval`', 'Human Gate', 'Pauses execution until approved or rejected from `/admin/approvals` or the API.'],
        ['`go.handler`', 'Action', 'Calls a Go `app.WorkflowAction` handler registered via the public Go SDK.'],
      ),
      h2('Visual Workflow Studio, Draft/Publish & Replay'),
      ul(
        "**Visual DAG Workflow Builder (`/admin/workflows/:id`, `v0.17.0+`):** Edit triggers, `if_else` branches, delays, approvals, and actions on an interactive canvas with live validation counters (`N to fix`), Draft/Publish version history, instant rollbacks, YAML export, and a 3-pane **Test run** inspector.",
        "**Admin Studio (`/admin/workflows`):** Filter runs (`pending`, `running`, `waiting`, `completed`, `failed`), view step outputs/errors (`skipped` steps show a dedicated badge), trigger manual runs directly or from any record detail form, and click **Replay** to resume failed steps cleanly.",
        "**CLI validation & inspection:** Run `hydro workflow validate`, `hydro workflow list`, and `hydro workflow runs --status failed --json`.",
        "**MCP tools:** When `workflows` is active, AI coding agents see `workflow_list` and `workflow_runs` over stdio and HTTP MCP.",
        "**PostgreSQL RLS:** `workflow_runs` and `workflow_steps` enforce `hydrogo_tenant_isolation` row-level security identically to core collections.",
      ),
    ),

    page(
      'go-extensibility',
      'Extending with Go (hydro build)',
      'Attach synchronous validation hooks, authenticated HTTP routes, distributed cron jobs, and workflow handlers in Go without cloning or forking HydroGo.',
      p("When YAML workflows are not enough — for example, blocking uninvited registrations with a `403`, computing fields before record writes, adding a custom checkout/ERP endpoint, or binding Go code to a `go.handler` workflow step — scaffold a Go plugin using `github.com/hydrohq/hydrogo` (`v0.12.0+`)."),
      p("Just like `xcaddy`, you **never need a HydroGo git checkout or fork**: `hydro build` resolves `core:` from `hydro.build.yaml` via the Go module proxy automatically."),
      h2('1. Scaffold a plugin & hydro.build.yaml'),
      code('bash', `hydro plugin new erp-sync
# Creates plugins/erp-sync/{go.mod,plugin.go,plugin_test.go}
# Registers ./plugins/erp-sync in hydro.build.yaml`, 'terminal'),
      code('yaml', `core: v0.12.0
output: ./bin/hydro
plugins:
  - ./plugins/erp-sync
  # Remote community or private Go modules work the same way:
  # - github.com/your-org/hydro-invoice@v1.0.0`, 'hydro.build.yaml'),
      h2('2. Implement hooks, routes, cron & workflow actions'),
      code('go', `package myplugin

import (
	"context"
	"net/http"

	"github.com/hydrohq/hydrogo"
)

func init() {
	hydrogo.Register(func(app *hydrogo.App) {
		// 1. Synchronous hook: fail closed or return controlled 4xx errors
		app.OnBeforeMemberRegister(func(_ context.Context, e *hydrogo.MemberRegisterEvent) error {
			if e.Email == "" {
				return hydrogo.Forbidden("invite required")
			}
			return nil
		})

		// 2. Validate or enrich collection records before DB write
		app.OnBeforeRecordCreate("orders", func(_ context.Context, e *hydrogo.RecordEvent) error {
			if e.Data["code"] == "INVALID" {
				return hydrogo.Unprocessable("invalid order code", map[string]string{"code": "blocked"})
			}
			e.Data["source"] = "custom-backend"
			return nil
		})

		// 3. Authenticated custom route (PublicAccess, RequireMember, or RequireStaff)
		if err := app.Route("GET /api/v1/custom/member-me", hydrogo.RequireMember(), func(w http.ResponseWriter, r *http.Request) {
			rt, _ := hydrogo.RuntimeFromContext(r.Context())
			m, _ := hydrogo.MemberFromContext(r.Context())
			_, _ = rt.TriggerWorkflow(r.Context(), "welcome-member", map[string]any{"email": m.Email})
			hydrogo.WriteData(w, http.StatusOK, m, nil)
		}); err != nil {
			panic(err)
		}

		// 4. Distributed cron job (runs once per minute across all nodes)
		if err := app.Cron("nightly-audit", "0 3 * * *", func(ctx context.Context, rt *hydrogo.Runtime) error {
			rt.Logger().InfoContext(ctx, "running custom nightly job")
			return nil
		}); err != nil {
			panic(err)
		}

		// 5. Named handler invoked by YAML workflows (action: go.handler, handler: erp.sync)
		if err := app.WorkflowAction("erp.sync", func(ctx context.Context, rt *hydrogo.Runtime, input map[string]any) (map[string]any, error) {
			return map[string]any{"synced": true, "member_id": input["member_id"]}, nil
		}); err != nil {
			panic(err)
		}
	})
}`, 'plugins/erp-sync/plugin.go'),
      h2('3. Compile & inspect your custom single binary'),
      p("Run `hydro build` in your project directory (or `hydro dev` to auto-build and start the dev server). Cross-compile for Linux production servers directly with `--goos` / `--goarch`:"),
      code('bash', `hydro build
./bin/hydro version --json   # shows "edition": "custom" and "plugins": [...]
./bin/hydro serve --config config.yaml

# Cross-compile for a Linux VPS:
hydro build --goos linux --goarch amd64 --output dist/hydro-linux-amd64`),
      tip("Check `examples/custom-backend` in the repository for a full working module with Go race tests."),
      h2('4. Plugin SQL migrations (`RegisterMigration`)'),
      p("Most business data belongs in YAML collections, which need no migration. When a plugin needs its own relational tables (a double-entry ledger, stock reservations, strict foreign-key joins), register versioned SQL for all three dialects with `App.RegisterMigration`. `hydro migrate` applies the steps in order and records a checksum per step, so re-running is idempotent and editing an already-applied step fails closed."),
      code('go', `func init() {
	hydrogo.Register(func(app *hydrogo.App) {
		if err := app.RegisterMigration("billing", []hydrogo.MigrationStep{
			{
				ID:       "0001_init",
				SQLite:   "CREATE TABLE ext_billing_ledger (id TEXT PRIMARY KEY, amount INTEGER NOT NULL);",
				Postgres: "CREATE TABLE ext_billing_ledger (id TEXT PRIMARY KEY, amount BIGINT NOT NULL); " +
					"ALTER TABLE ext_billing_ledger ENABLE ROW LEVEL SECURITY; " +
					"ALTER TABLE ext_billing_ledger FORCE ROW LEVEL SECURITY;",
				MySQL:    "CREATE TABLE ext_billing_ledger (id VARCHAR(64) PRIMARY KEY, amount BIGINT NOT NULL);",
			},
		}); err != nil {
			panic(err)
		}
	})
}`, 'plugins/billing/migrations.go'),
      ul(
        "**Namespace** must match `^[a-z][a-z0-9_]{1,24}$` and is unique per app; a second registration of the same namespace is rejected.",
        "**Table prefix:** every table a step creates must start with `ext_<namespace>_`, so plugin tables cannot collide with core tables.",
        "**PostgreSQL:** each created table must `ENABLE` and `FORCE ROW LEVEL SECURITY`, matching core's fail-closed tenant policy.",
        "**Step IDs** match `^[0-9]{4}_[a-z][a-z0-9_]{1,48}$` (for example `0001_init`), run in registration order, and may not repeat.",
        "**All three dialects** (`SQLite`, `Postgres`, `MySQL`) are required for every step; validation fails on an empty one.",
        "**Immutability:** an applied step is checksummed. Change it by adding a new step, never by editing the old SQL.",
      ),
      note("Register migrations in Go code that is compiled into the binary. If the plugin is missing, `hydro migrate` cannot see its steps, so deploy the custom binary first, then migrate."),
      h2('Public SDK API surface'),
      table(
        ['API', 'Purpose'],
        ['`OnBeforeMemberRegister` / `OnAfterMemberRegister`', 'Gate signups synchronously (`hydrogo.Forbidden`) or react post-commit.'],
        ['`OnBeforeRecordCreate/Update/Delete` & `OnAfterRecord*`', 'Per-collection validation, field enrichment, and post-commit triggers.'],
        ['`OnAfterOrderPaid`', 'React immediately when a commerce order transitions to paid.'],
        ['`app.Route(pattern, access, handler, opts...)`', 'Mount routes with `PublicAccess()`, `RequireMember()`, `RequireStaff(perm)`, or `CSRFExempt()`.'],
        ['`app.Cron(name, spec, fn)`', 'Multi-node coordinated cron backed by atomic `ext_cron` DB slots.'],
        ['`app.WorkflowAction(name, fn)`', 'Expose Go functions with `*hydrogo.Runtime` (`DB()`, `Records()`, `Logger()`) to YAML workflows.'],
        ['`app.RegisterMigration(namespace, steps)`', 'Add versioned plugin tables for SQLite, PostgreSQL and MySQL under the `ext_<namespace>_` prefix (applied by `hydro migrate`).'],
        ['`app.RegisterAdminExtension(ext)`', 'Serve prebuilt admin ESM views, nav items and widgets from an embedded `fs.FS` under `/admin/ext/<id>/`.'],
        ['`app.AdminSidebarProvider(name, fn)`', 'Feed live badge counts and KPI queue widgets to `GET /api/v1/admin/sidebar-data`.'],
        ['`rt.TriggerWorkflow(ctx, id, payload)`', 'Enqueue any YAML durable workflow run directly from hooks, custom routes, cron jobs, or `go.handler` steps (`v0.11.0+`).'],
        ['`rt.Publish(ctx, channel, payload)`', 'Broadcast JSON events to authorized SSE and RFC 6455 WebSocket subscribers (`public:*`, `member:<id>`, `staff:*`, `v0.14.0+`).'],
        ['`app.RegisterMigration(m)`', 'Register plugin SQL migrations sharing the core unit-of-work transaction and forced RLS safety checks (`v0.15.0+`).'],
        ['`hydrogo.HTTPError` (`BadRequest`, `Forbidden`, `Unprocessable`)', 'Safely surface `400..499` messages and field errors; plain `error` stays redacted as `400`/`500`.'],
      ),
    ),

    page(
      'testing-plugins',
      'Testing Go Plugins (hydrotest)',
      'Fast, isolated, race-safe Go unit testing for HydroGo plugins using in-memory fakes with zero database or network setup.',
      p("The `github.com/hydrohq/hydrogo/hydrotest` package (`v0.13.0+`) gives Go plugin authors an isolated `*hydrogo.App` and `*hydrogo.Runtime` backed by thread-safe in-memory fakes — with zero `internal/*` imports and zero test databases required."),
      h2('1. Scaffolded automatically by hydro plugin new'),
      p("Every plugin created with `hydro plugin new <name>` includes a runnable `plugin_test.go` wired to `hydrotest.New(t)`."),
      code('go', `package erpsync

import (
	"net/http"
	"testing"

	"github.com/hydrohq/hydrogo/hydrotest"
)

func TestErpSyncPlugin(t *testing.T) {
	h := hydrotest.New(t)
	h.MustRegister(t, Register)

	// 1. Verify RequireMember authentication enforcement and JSON route response
	if res := h.DoRoute(t, http.MethodGet, "/api/v1/custom/erp-sync/ping", nil); res.Code != http.StatusUnauthorized {
		t.Fatalf("unauthenticated status = %d, want 401", res.Code)
	}
	authed := h.DoRoute(t, http.MethodGet, "/api/v1/custom/erp-sync/ping", nil,
		hydrotest.AsMember("mem_1", "ada@example.com"),
		hydrotest.WithTenant("t_main"),
	)
	if authed.Code != http.StatusOK {
		t.Fatalf("authenticated status = %d", authed.Code)
	}

	// 2. Assert side effects on in-memory Records, Workflows spy, and WorkflowAction handlers
	out, err := h.RunWorkflowAction(t, "erp_sync.handle", map[string]any{"hello": "world"})
	if err != nil || out["ok"] != true {
		t.Fatalf("out=%v err=%v", out, err)
	}
}`, 'plugins/erp-sync/plugin_test.go'),
      h2('2. Available test harness helpers'),
      table(
        ['Helper / Fake', 'Purpose'],
        ['`hydrotest.New(t)`', 'Returns a `Harness` (`App`, `Runtime`, `Records`, `Workflows`, `Realtime`, `Logs`) ready for `t.Parallel()`.'],
        ['`h.Records` (`MemoryRecordStore`)', 'In-memory `hydrogo.RecordStore` with `Seed`, `All`, `Count`, and `AssertCount(t, col, want)`.'],
        ['`h.Workflows` (`WorkflowSpy`)', 'Captures `rt.TriggerWorkflow(...)` payloads; supports `AssertTriggered(t, id)` and `FailNext(err)`.'],
        ['`h.Realtime` (`RealtimeSpy`)', 'Captures `rt.Publish(ctx, channel, payload)` broadcasts (`v0.14.0+`); exposes `Events()` and `Reset()`.'],
        ['`h.DoRoute(t, method, path, body, opts...)`', 'Invokes custom routes through `AsMember`, `AsStaff`, `WithTenant`, and `WithHeader`.'],
        ['`h.TriggerBefore*` / `h.TriggerAfterOrderPaid`', 'Runs lifecycle hooks directly and returns mutated `*hydrogo.RecordEvent` / errors.'],
        ['`h.RunWorkflowAction` / `h.RunCron`', 'Executes registered Go workflow steps and scheduled cron handlers against `h.Runtime`.'],
      ),
    ),
  ],
};
