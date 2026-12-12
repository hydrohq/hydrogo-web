import { type DocSection, page, p, h2, h3, code, note, tip, table, ul } from './types';

export const extensibility: DocSection = {
  id: 'extensibility',
  title: 'Workflows & Go SDK',
  pages: [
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
        ['`go.handler`', 'Action', 'Calls a Go `app.WorkflowAction` handler registered via the public Go SDK.'],
      ),
      h2('CLI, MCP & Admin Studio Replay'),
      ul(
        "**Admin Studio (`/admin/workflows`):** Inspect definitions, filter runs (`pending`, `running`, `waiting`, `completed`, `failed`), view step outputs/errors (`skipped` steps show a dedicated badge), trigger manual runs, and click **Replay** to resume a failed run from the exact step that failed without re-running earlier completed steps.",
        "**CLI validation & inspection:** Run `hydro workflow validate`, `hydro workflow list`, and `hydro workflow runs --status failed --json`.",
        "**MCP tools:** When `workflows` is active, AI coding agents see `workflow_list` and `workflow_runs` over stdio and HTTP MCP.",
        "**PostgreSQL RLS:** `workflow_runs` and `workflow_steps` enforce `hydrogo_tenant_isolation` row-level security identically to core collections.",
      ),
    ),

    page(
      'go-extensibility',
      'Extending with Go (hydro build)',
      'Attach synchronous validation hooks, authenticated HTTP routes, distributed cron jobs, and workflow handlers in Go without forking HydroGo.',
      p("When YAML workflows are not enough — for example, blocking uninvited registrations with a `403`, computing fields before record writes, adding a custom checkout/ERP endpoint, or binding Go code to a `go.handler` workflow step — write an ordinary Go module using `github.com/hydrohq/hydrogo` (`v0.9.0+`)."),
      p("No internal packages are imported and you never touch HydroGo's core tree: think of it like `xcaddy` for HydroGo."),
      h2('1. Write a plugin module'),
      code('go', `package myplugin

import (
	"context"
	"net/http"

	"github.com/hydrohq/hydrogo"
)

func init() {
	hydrogo.Register(func(app *hydrogo.App) error {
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
			return err
		}

		// 4. Distributed cron job (runs once per minute across all nodes)
		if err := app.Cron("nightly-audit", "0 3 * * *", func(ctx context.Context, rt *hydrogo.Runtime) error {
			rt.Logger().InfoContext(ctx, "running custom nightly job")
			return nil
		}); err != nil {
			return err
		}

		// 5. Named handler invoked by YAML workflows (action: go.handler, handler: erp.sync)
		return app.WorkflowAction("erp.sync", func(ctx context.Context, rt *hydrogo.Runtime, input map[string]any) (map[string]any, error) {
			return map[string]any{"synced": true, "member_id": input["member_id"]}, nil
		})
	})
}`, 'plugin.go'),
      h2('2. Compile a single binary with hydro build'),
      p("Package your custom module alongside HydroGo core into one static binary with zero changes to `hydrohq/hydrogo`:"),
      code('bash', `hydro build --with ./myplugin --output ./my-hydro
./my-hydro serve --config config.yaml`),
      tip("Check `examples/custom-backend` in the repository for a full working module with Go race tests."),
      h2('Public SDK API surface'),
      table(
        ['API', 'Purpose'],
        ['`OnBeforeMemberRegister` / `OnAfterMemberRegister`', 'Gate signups synchronously (`hydrogo.Forbidden`) or react post-commit.'],
        ['`OnBeforeRecordCreate/Update/Delete` & `OnAfterRecord*`', 'Per-collection validation, field enrichment, and post-commit triggers.'],
        ['`OnAfterOrderPaid`', 'React immediately when a commerce order transitions to paid.'],
        ['`app.Route(pattern, access, handler, opts...)`', 'Mount routes with `PublicAccess()`, `RequireMember()`, `RequireStaff(perm)`, or `CSRFExempt()`.'],
        ['`app.Cron(name, spec, fn)`', 'Multi-node coordinated cron backed by atomic `ext_cron` DB slots.'],
        ['`app.WorkflowAction(name, fn)`', 'Expose Go functions with `*hydrogo.Runtime` (`DB()`, `Records()`, `Logger()`) to YAML workflows.'],
        ['`rt.TriggerWorkflow(ctx, id, payload)`', 'Enqueue any YAML durable workflow run directly from hooks, custom routes, cron jobs, or `go.handler` steps (`v0.11.0+`).'],
        ['`hydrogo.HTTPError` (`BadRequest`, `Forbidden`, `Unprocessable`)', 'Safely surface `400..499` messages and field errors; plain `error` stays redacted as `400`/`500`.'],
      ),
    ),
  ],
};
