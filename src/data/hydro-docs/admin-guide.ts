import { type DocSection, page, p, h2, h3, code, note, tip, warn, table, ul, ol } from './types';

export const adminGuide: DocSection = {
  id: 'admin-guide',
  title: 'Admin panel',
  pages: [
    page(
      'overview',
      'Admin panel overview',
      "Sign in, find your way around the embedded admin at /admin, and understand what each role can see.",
      p("The admin panel is a Svelte 5 single-page application compiled into the `hydro` binary and served at `/admin`. It talks to the same REST API your frontends use, so there is nothing extra to deploy."),
      h2('Signing in'),
      ol(
        "Open `/admin` on your HydroGo origin (for a local project, `http://127.0.0.1:8080/admin`).",
        "Enter the e-mail and password of an admin user. The first one is created by `hydro new --admin-email …` or `hydro create-admin`.",
        "If your account has MFA enabled, enter the six-digit code from your authenticator app.",
        "Forgotten password? An administrator can send you a reset link from **Users and roles**.",
      ),
      code('bash', "printf '%s' \"$PASSWORD\" | hydro create-admin --email editor@example.com --password-stdin --config config.yaml"),
      h2('Layout'),
      table(
        ['Area', 'What it does'],
        ['Sidebar', 'Dashboard, Pages, News, Media Library, Members, your content types, Commerce (when `commerce` is active under `/admin/commerce`), Settings, Users and Roles, Telemetry, Audit Log. Supports `admin_theme` presets (`default`, `soft-app`, `minimal-rail`), `app_mode`, hybrid `admin_app.workspaces[]` switchers, and live queue counters (`v0.15.0+`).'],
        ['Quick Create', 'A button at the top of the sidebar for the most common new things: page, article, media upload.'],
        ['Search', 'Global admin search (`⌘K`) with category filter chips (`All`, `Collections`, `Commerce`, `Settings`, `Records`) and live matching across pages, news, commerce, and searchable content types.'],
        ['Notifications', 'In-app notices such as content awaiting attention, plus real-time SSE toast alerts when commerce orders are paid (`staff:commerce`) or durable workflows fail (`staff:workflows`, `v0.14.1+`). Daily digests can be switched on per user.'],
        ['User menu', 'My Account, theme (light, dark or system) and log out.'],
      ),
      note("The sidebar only shows what your role and permissions allow. The server is always the authority: hiding a button is a convenience, not security."),
      h2('Roles and permissions'),
      table(
        ['Role', 'Typical use', 'Access'],
        ['`admin`', 'Site owner', 'Everything, including users, settings and system tools.'],
        ['`editor`', 'Content team', 'Content work within the permissions granted to them.'],
        ['`viewer`', 'Stakeholders', 'Read-only.'],
      ),
      table(
        ['Permission', 'Allows'],
        ['`admin.content.read` / `admin.content.write`', 'Read, create, edit, publish and delete pages, news and collection records.'],
        ['`admin.media.manage`', 'Upload, delete and organise files in the media library.'],
        ['`admin.site.manage`', 'Change site settings, maintenance mode and redirects.'],
        ['`admin.users.manage`', 'Invite staff, assign roles and permissions.'],
        ['`admin.operations.manage`', 'Operate jobs, backups, retries and runtime tooling.'],
        ['`admin.members.manage`', 'Manage member accounts and their access.'],
        ['`admin.commerce.read` / `admin.commerce.write`', 'Read or change orders, stock and commerce configuration.'],
      ),
      tip("Interface language and theme are personal preferences. See [Admin interface language](doc:multi-language/admin-language)."),
    ),

    page(
      'content',
      'Dashboard, pages, news and media',
      "How editors create, review and publish content in the admin.",
      h2('Dashboard'),
      p("The landing screen summarises your site: counts of pages, news, media and members, recent activity, active modules, and runtime figures such as uptime and request counts for people with telemetry access."),
      h2('Pages'),
      p("Pages are documents made of blocks. The list supports search, status filters and bulk actions. A page belongs to one locale; use **Translate** to create the same page in another locale."),
      ul(
        "**Editor.** Title, slug, body and a block editor with the catalog of block types the server offers.",
        "**Save and publish.** Saving keeps the page as a draft. **Publish** makes the saved revision live on the next API request.",
        "**Revisions.** Every save creates a revision. Open the revisions dialog to compare and restore.",
        "**Preview.** Create a signed preview link to see the draft in your frontend, see [Draft previews](doc:rest-api/previews).",
        "**Presence.** When two editors open the same page, each sees who else is editing, and stale saves are rejected rather than overwriting.",
        "**Import.** Pages can be imported in bulk.",
      ),
      h2('News'),
      p("News articles add editorial fields to the page model."),
      ul(
        "**Taxonomy.** Create categories and tags from the taxonomy dialog; articles can be filtered by category in the public API.",
        "**Cover image, excerpt, author, SEO title and description.** Used by your frontend for cards and meta tags.",
        "**Featured.** Flag articles your frontend should highlight.",
        "**Scheduling.** Set a publish time (`scheduled_at`) and an optional expiry (`expires_at`). Scheduled items go live and expire on their own.",
        "**Retraction.** Retract a published article to remove it from the API immediately.",
      ),
      h2('Media library'),
      ul(
        "Drag and drop files onto the upload area; several files at once are fine.",
        "Images are converted to WebP, resized into derivatives and given a BlurHash placeholder.",
        "Set alt text and a **focal point** so crops keep the important part of the image.",
        "Open an item to see its details, usage and public URL (`/media/{id}`).",
        "Files can live on local disk or in S3; see [Databases and storage](doc:deployment/databases-and-storage).",
      ),
      tip("Press Publish only when you are ready: there is no build step, so the change is public right away."),
    ),

    page(
      'content-types-screens',
      'Content type screens',
      "The generic list and edit screens HydroGo generates from each YAML content type.",
      p("Every content type appears in the sidebar (grouped by its `group`) and opens `/admin/content/<id>`. These screens are generated from the schema, so a new YAML file gets a complete admin without writing UI code."),
      h2('List view'),
      ul(
        "Columns come from fields with `list: true`; click a heading to sort.",
        "The search box searches fields with `searchable: true`.",
        "Filters appear for fields with `filterable: true`.",
        "Types with `drafts` show a status column and a status filter (draft or published).",
        "**Collection KPI strip (`v0.17.0+`):** Dynamic content types display a compact 4-card summary strip (total records, exact-decimal sum/avg of the primary number field, and top filterable group) reflecting active tabs and filters.",
        "**Per-column Calculate footer (`v0.17.0+`):** Choose `Count`, `Sum`, `Average`, `Min`, or `Max` per column at the bottom of collection tables using exact `*big.Rat` server aggregations.",
      ),
      h2('Edit view'),
      ul(
        "The form controls follow the field kinds: text input, text area, rich text, number, switch, date pickers, dropdown, media picker and record picker for relations.",
        "Validation messages come from the server and show next to the offending field.",
        "**Publish** and **Move to draft** switch the status for types with `drafts`.",
        "**Clickable State Stepper & Record Stepper (`v0.17.0+`):** Types with `states` show an interactive stage bar above the form, paired with `‹ i of N ›` Prev/Next navigation across the active collection list.",
        "**One-click Run workflow (`v0.17.0+`):** Trigger enabled workflows directly from a record's header menu (`POST /api/v1/admin/workflows/{id}/trigger`) with the current record payload attached.",
        "**Revisions** (when enabled) list saved versions; compare one with the current record and restore it.",
        "**Locale tabs** appear when the site has more than one locale and the type has `localized` fields. See [Content locales](doc:multi-language/content-locales).",
        "**Schema-driven product relation tabs:** Any `products` field with `kind: relation`, target `products`, and `many: true` automatically appears as a dedicated visual picker tab inside the Product Editor with search and category filtering.",
      ),
      h2('ERP, CRM & Commerce Studio views (v0.15.0+)'),
      ul(
        "**Saved Tabs, Kanban & Resource Calendar:** Content types declaring `views` automatically render filtered tab pills with live counts, drag-and-drop Kanban lanes, and resource scheduling calendars with conflict guards.",
        "**Inline Master-Detail & Activity Timeline:** Child `lines` tables recalculate decimal totals live, alongside backlink `related_lists` tabs and permission-filtered revision/audit timelines.",
        "**Document Print Preview & CSV/XLSX Dry-Run Import:** Preview `@media print` templates (`A4`, `A5`, `80mm`) or inspect row-level dry-run spreadsheet validation before committing imports.",
        "**Atomic Delta Stock (`StockView`):** Adjust inventory in delta mode (`+N` / `-N` replenishment with audit reasons and `idempotency_key`) or reconcile physical counts safely with compare-and-swap checks.",
        "**Config-Pinned Locks & Custom Extensions:** Fields overridden by `config.yaml` or `HYDRO_*` env vars show a locked indicator, while external plugins can register custom Svelte views and sidebar queues via `ctx.ui`.",
      ),
      h2('Content types management'),
      p("The **Content Types** area lists the definitions HydroGo loaded, with their fields and record counts. Definitions are authored as YAML in the project; see [Content types](doc:content-types/overview)."),
      note("If a new YAML file does not appear, run `hydro content-type validate` and restart `hydro serve`."),
    ),

    page(
      'admin-shell',
      'Customizing the admin shell',
      "Rebrand the admin with theme tokens, turn it into a focused operations app with role-scoped navigation, and add custom screens, widgets and live counters from Go.",
      p("The admin at `/admin` is a Svelte 5 single-page app compiled into the `hydro` binary. Four composable layers let a vertical product (ERP, booking desk, case management) reuse it without forking core or shipping a second admin frontend. Theme and app-mode settings are `config.yaml` only and apply on restart. Custom screens, widgets, live counters and migrations are Go registrations compiled into your own binary, so they need a `hydro build` rebuild and a redeploy of the new binary."),
      h2('1. Theme presets and tokens (`admin_theme`)'),
      p("Pick a preset, override individual color tokens, lock the admin to light mode, and optionally serve your own stylesheet:"),
      code('yaml', `admin_theme:
  preset: "soft-app"          # default | soft-app | minimal-rail
  sidebar_bg: "#f3f5f8"       # #rrggbb
  page_bg: "#f9fafb"          # #rrggbb
  card_bg: "#ffffff"          # #rrggbb
  radius: "16px"              # px, rem or em
  font_family: "Inter, system-ui, sans-serif"
  force_light: true
  custom_css: "theme/admin.css"`, 'config.yaml'),
      table(
        ['Preset', 'Look'],
        ['`default`', 'High-contrast graphite surfaces with a `0.5rem` corner radius.'],
        ['`soft-app`', 'Ice-grey sidebar, elevated white cards, roomier page padding and `16px` corners.'],
        ['`minimal-rail`', 'Neutral hairline palette; the desktop sidebar starts as a compact icon rail until toggled open.'],
      ),
      ul(
        "**Token overrides** are applied on top of the preset, so you can change only the sidebar background or the radius.",
        "**`force_light: true`** locks dark mode before first paint (the theme switchers disappear from the header and user menu).",
        "**`custom_css`** must be a `.css` file, at most 256 KiB. It is served at `GET /admin/custom.css` with `ETag` caching and `X-Content-Type-Options: nosniff`, and linked in the admin `<head>` automatically.",
      ),
      note("Invalid values fail configuration validation at startup: colors must be `#rrggbb`, `radius` a numeric `px`/`rem`/`em` length, and `custom_css` may not contain `..` segments or a non-`.css` extension."),
      h2('2. App mode and role navigation (`admin_app`)'),
      p("`app_mode` swaps the stock CMS sidebar (Pages, News, Media, generic collection lists, Quick Create) for your own navigation and landing route:"),
      code('yaml', `admin_app:
  app_mode: true
  default_route: "/schedule"
  hide_quick_create: true
  show_system: false
  sidebar_config:
    show_collections: ["orders"]     # optional whitelist of content types
    groups:
      - id: ops
        label: "Operations"
        collapsible: true
        items:
          - id: schedule
            label: "Schedule"
            path: "/schedule"
            icon: "calendar"
            badge_key: "pending_visits"
            permission: "admin.content.read"
            roles: ["admin", "operator"]
  roles:
    admin:
      show_system: true
    operator:
      default_route: "/desk"`, 'config.yaml'),
      table(
        ['Key', 'Effect'],
        ['`app_mode`', 'Hides the stock CMS menus and starts the admin on `default_route`.'],
        ['`default_route`', 'Landing path after sign-in, for example `/schedule`. Must be an in-admin path.'],
        ['`hide_quick_create`', 'Hides the Quick Create button. Defaults to the value of `app_mode`.'],
        ['`show_system`', 'Shows the System area. Defaults to off in app mode.'],
        ['`sidebar_config.groups`', 'Custom groups and items, in order. Each item can carry `icon`, `badge_key`, `permission` and `roles`.'],
        ['`sidebar_config.show_collections`', 'Optional whitelist of content-type collections to keep in the sidebar.'],
        ['`roles`', 'Per-role overrides of `app_mode`, `default_route`, `hide_quick_create`, `show_system` and `sidebar_config`. A role override wins over the global setting.'],
      ),
      p("Built-in icons are monochrome SVGs: `calendar`, `grid`, `wallet`, `chart`, `users`, `inbox`, `briefcase`, `clock`, `check-circle`, `file-text`, `folder`, `settings`, `bell`, `layers`, `activity`, `tag`, `home`. An unknown name falls back to a neutral clock icon."),
      warn("Navigation is a convenience, not a security boundary. Every admin API route still checks the signed-in user's role and permission, so hiding an item only hides the link."),
      h2('3. Custom screens from Go (`RegisterAdminExtension`)'),
      p("Ship prebuilt ES modules inside your custom binary and mount them under `/admin/ext/<id>/` without touching core. Register the extension from your plugin's `hydrogo.Register` function:"),
      code('go', `//go:embed ui/dist
var uiFS embed.FS

func Register(app *hydrogo.App) {
	sub, _ := fs.Sub(uiFS, "ui/dist")
	_ = app.RegisterAdminExtension(hydrogo.AdminExtension{
		ID:     "ops-ui",
		Name:   "Operations",
		Assets: sub,
		Routes: []hydrogo.AdminRoute{
			{Path: "/schedule", Title: "Schedule", Entry: "views/schedule.js"},
		},
		NavItems: []hydrogo.AdminNavItem{
			{ID: "schedule", Group: "Operations", Label: "Schedule",
				Path: "/schedule", Icon: "calendar", BadgeKey: "open_items"},
		},
		Widgets: []hydrogo.AdminWidget{
			{ID: "goal-bar", Slot: "sidebar-bottom", Entry: "widgets/goal.js", Order: 1},
		},
	})
}`, 'plugins/ops-ui/plugin.go'),
      p("Each route or widget entry is imported dynamically from the same origin, so it must be a browser ES module exporting `mount(el, ctx)`:"),
      code('ts', `export function mount(el, ctx) {
  // ctx: { api, router.navigate(path), auth.hasPermission(p),
  //        params, query, refreshSidebar() }
  el.textContent = "Schedule";
  return () => { /* optional cleanup on unmount */ };
}`),
      ul(
        "`ID` must match `^[a-z0-9][a-z0-9_-]{0,47}$` and is unique per app.",
        "`Assets` is required when you declare routes or widgets; it is the `fs.FS` served under `/admin/ext/<id>/`.",
        "Widget slots are `sidebar-bottom` (default) and `header-right`.",
        "`Permission` and `Roles` on routes, nav items and widgets filter what each staff member sees.",
      ),
      note("Prefer this SDK path for custom distributions compiled with `hydro build`. A commit-time alternative exists for bundled builds: drop an `admin/src/extensions/<name>/index.ts` module exporting an `AdminExtension` object, which Vite discovers via `import.meta.glob` and which supports `:param` routes such as `/clients/:id`."),
      h2('4. Live sidebar counters and queues (`AdminSidebarProvider`)'),
      p("Feed badge counts and KPI cards from Go. The admin calls `GET /api/v1/admin/sidebar-data` when at least one provider is registered:"),
      code('go', `_ = app.AdminSidebarProvider("ops-queues", func(
	ctx context.Context,
	rt *hydrogo.Runtime,
	staff hydrogo.StaffPrincipal,
) (hydrogo.AdminSidebarData, error) {
	goal := 78
	return hydrogo.AdminSidebarData{
		Badges: map[string]hydrogo.AdminBadge{
			"open_items": {Count: 23, Tone: "info"},
		},
		Queues: []hydrogo.AdminQueueGroup{
			{
				ID:    "queues",
				Title: "Action Queues",
				Slot:  "header-right", // or sidebar-bottom
				Permission: "admin.content.read",
				Items: []hydrogo.AdminQueueItem{
					{ID: "overdue", Label: "Unpaid Invoices", Count: 6, Href: "/billing", Tone: "warning"},
					{ID: "target", Label: "Monthly Target", ValueText: "78%", Progress: &goal, Tone: "success"},
				},
			},
		},
	}, nil
})`, 'plugins/ops-ui/sidebar.go'),
      table(
        ['Field', 'Meaning'],
        ['`Badges[key].Count` / `.Text` / `.Tone`', 'Pill shown on a nav item whose `badge_key` matches the key. Tones: `neutral`, `info`, `warning`, `danger`, `success`.'],
        ['`AdminQueueGroup.Slot`', '`sidebar-bottom` or `header-right`; anything else is treated as `sidebar-bottom`.'],
        ['`AdminQueueItem.Count` / `.ValueText` / `.Progress`', 'Number, short text such as `78%`, and an optional 0-100 progress bar.'],
        ['`AdminQueueGroup.Permission` / `.Roles`', 'Server-side filter: a group is dropped for staff who do not match.'],
      ),
      ul(
        "Providers run with the requesting staff member's identity (`StaffPrincipal`) and the current tenant scope.",
        "A provider that returns an error is logged and skipped; the rest of the sidebar still renders.",
        "`Progress` is clamped to 0-100 and queue `Href` values are normalised to in-admin paths.",
      ),
      tip("With the `realtime` module enabled, publishing to `staff:sidebar` refreshes connected panels immediately: `rt.Publish(ctx, \"staff:sidebar\", map[string]any{\"reason\": \"invoice.updated\"})`."),
      h2('5. Putting it together'),
      ol(
        "Set `admin_theme` and, for a focused workspace, `admin_app` with a default route and role overrides.",
        "Register `App.RegisterAdminExtension` views and `App.AdminSidebarProvider` counters from your plugin, then rebuild with `hydro build`.",
        "Restart `hydro serve` and sign in as each role to confirm the sidebar, landing route and counters match the configuration.",
      ),
      note("All four layers are additive and optional. An untouched `config.yaml` and a core binary keep the stock admin, so existing projects upgrade without changes."),
    ),

    page(
      'people',
      'Members, users and roles',
      "Manage site visitors (members) and the staff who use the admin, including invitations, roles and per-user permissions.",
      h2('Members'),
      p("Members are the registered visitors of your site. Use the Members screen to browse and manage them. Members have no access to the admin."),
      h2('Users and roles'),
      p("**Users and Roles** manages staff accounts."),
      ul(
        "**Invite** a person by e-mail. They receive a link to set their password (valid for the configured `invitation_ttl`).",
        "**Change role** between `admin`, `editor` and `viewer`.",
        "**Permissions.** Grant or revoke the five granular permissions per user.",
        "**Disable** an account without deleting its history.",
        "**Password reset link.** Generate a link to hand over to a colleague.",
        "**API keys.** Administrators create read-only keys (scope `read` or `preview`) for frontends, see [Authentication](doc:rest-api/authentication#api-keys).",
      ),
      warn("HydroGo refuses to remove the last active administrator. Keep at least two admins you can reach."),
      h2('IP bans'),
      p("Administrators can ban an address or CIDR range for a duration from the security area, and lift bans again. The CLI offers `hydro ban` and `hydro unban` for the same purpose."),
    ),

    page(
      'site-and-system',
      'Site settings and system',
      "Configure the site itself: general settings, navigation, forms, translations, redirects, maintenance mode, backups and diagnostics.",
      h2('Site settings'),
      p("The **Site** area has one tab per topic:"),
      table(
        ['Tab', 'What you configure'],
        ['General', 'Site name, default meta title and description, home route, favicon, social sharing image and the **Admin language (project default)**.'],
        ['Themes', 'Select built-in storefront themes (`minimal`, `boutique`, `editorial`, `b2b-catalog`), customize design tokens, preview with `?theme_preview=<id>`, and apply theme block blueprints to the home page.'],
        ['Navigation', 'Menus per locale, ordered and nested.'],
        ['Forms', 'Public forms and their fields (contact, newsletter and so on).'],
        ['Inbox', 'Form submissions with notes, status, and CSV or XLSX export.'],
        ['Translations', 'Site-level text strings per locale.'],
        ['Maintenance', 'Maintenance mode with headline, message and an allow-list of IP addresses.'],
        ['Notice', 'A staff notice shown inside the admin, with severity.'],
        ['Business', 'Company profile: legal name, tax id, contact e-mail and phone, address and social links.'],
        ['Redirects', 'Source to target redirects, importable in bulk.'],
        ['Not found', 'The log of unknown URLs visitors hit; convert any of them into a redirect with one click.'],
      ),
      h2('System'),
      p("The **System** area is for operators (with the **System Updates** tab first):"),
      table(
        ['Tab', 'Shows'],
        ['System Updates', 'Signed release check, changelog viewer, 1-click update, auto-update policy (`off`/`patch`/`minor`), and the anonymous telemetry toggle (on by default, one click to turn off and delete prior records).'],
        ['Overview', 'Server information, uptime, request counts, active modules.'],
        ['Memory', 'Go runtime memory and the internal cache.'],
        ['Database', 'Connection and content statistics.'],
        ['Jobs', 'Background queue and job processor, including failed jobs.'],
        ['Paths', 'The most requested paths and their latency.'],
        ['Backups', 'Signed backups you can create, list and verify, plus IP access control.'],
      ),
      h2('Audit log'),
      p("The **Audit** screen lists who changed what and when. It is covered in [Audit trail](doc:security/audit-trail)."),
      h2('My Account'),
      table(
        ['Section', 'What you can do'],
        ['Profile and password', 'Change your credentials.'],
        ['MFA', 'Enrol or disable TOTP with an authenticator app.'],
        ['Sessions', 'See active sessions and sign out the others.'],
        ['Personal tokens', 'Create and revoke Bearer tokens.'],
        ['Language', 'Pick your own admin interface language, or follow the project default.'],
        ['Notifications', 'Switch the daily digest on or off.'],
      ),
    ),
  ],
};
