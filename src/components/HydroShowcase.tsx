import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';

const USE_CASES = [
  {
    id: 'cms',
    title: 'Headless CMS',
    tag: 'YAML SCHEMAS · REVISIONS · I18N',
    summary:
      'Define pages, news, and custom collections in YAML. HydroGo generates storage, draft/publish workflows, media library, and REST + SSE APIs.',
    meta: 'GET /api/v1/articles?locale=en&status=published',
    lines: [
      'name: articles',
      'revisions: true',
      'locales: [en, tr]',
      'fields:',
      '  - { name: title, type: string, required: true }',
      '  - { name: body, type: richtext }',
    ],
    badges: ['Svelte 5 Block Editor', 'Zero Codegen', 'Embedded Media'],
  },
  {
    id: 'commerce',
    title: 'Headless eCommerce',
    tag: 'IDEMPOTENT CHECKOUT · STOCK LOCKS',
    summary:
      'Run stores with atomic inventory reservation, idempotent checkout keys, transactional outbox events, and pluggable payment/shipping interfaces (commercial add-ons available).',
    meta: 'POST /api/v1/commerce/checkout',
    lines: [
      'idempotency_key: "chk_01J9X4K2"',
      'stock_reservation: atomic_hold_15m',
      'outbox_events:',
      '  - order.confirmed -> outbox_worker',
      '  - provider_ifaces -> enterprise_addons',
      'commission: 0%',
    ],
    badges: ['Atomic Inventory', 'Idempotent Checkout', '0% Platform Cut'],
  },
  {
    id: 'internal',
    title: 'Internal Tools & CRM',
    tag: 'FORCED POSTGRES RLS · RBAC',
    summary:
      'Build multi-tenant portals, booking engines, and ERP-Lite dashboards where tenant isolation is enforced directly at the PostgreSQL layer.',
    meta: 'SET LOCAL app.tenant_id = $1',
    lines: [
      'dialect: postgres',
      'row_level_security: forced_fail_closed',
      'roles: [superadmin, editor, operator]',
      'audit_trail: sha256_hash_chain',
      'backpressure: MaxInFlightHTTP=300',
    ],
    badges: ['Fail-Closed RLS', 'SHA-256 Audit', '12 YAML Presets'],
  },
  {
    id: 'mcp',
    title: 'AI & MCP Backend',
    tag: 'STDIO & HTTP/SSE · AUDIT VERIFIED',
    summary:
      'Connect Claude, OpenCode, Codex, and Antigravity directly to your live schemas and content with tenant-scoped permissions and tamper-evident logs.',
    meta: '$ hydro mcp --transport stdio',
    lines: [
      'mcp_server:',
      '  transports: [stdio, http_sse]',
      '  clients: [Claude, OpenCode, Codex, Antigravity]',
      '  tools: [list_schemas, query_records, verify_audit]',
      '  safety: tenant_rls + preview_before_publish',
    ],
    badges: ['Native MCP', 'SHA-256 Verified', 'Preview-First'],
  },
];

const ARCH_ITEMS = [
  {
    id: 'binary',
    title: 'Single Static Binary',
    desc: 'Go 1.27 server, embedded Svelte 5 admin, and static assets compiled into one executable. No Node runtime, no external message broker, ~105 MB idle RSS.',
    href: '/docs/getting-started/install',
    codeTitle: 'terminal — hydro serve',
    code: `$ curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh
$ hydro serve --config config.yaml

[hydro] version=v0.7.3 dialect=sqlite-wal
[hydro] admin=embedded-svelte5 mcp=ready
[hydro] listening on http://127.0.0.1:8080`,
  },
  {
    id: 'schemas',
    title: 'Declarative YAML Schemas',
    desc: 'One YAML file defines validation, database migrations across SQLite, PostgreSQL, and MySQL, admin list/form views, and typed REST + SSE endpoints.',
    href: '/docs/content-types/overview',
    codeTitle: 'content-types/products.yaml',
    code: `name: products
slug: products
timestamps: true
fields:
  - { name: title, type: string, required: true }
  - { name: sku, type: string, unique: true }
  - { name: price_cents, type: integer }
  - { name: in_stock, type: boolean, default: true }`,
  },
  {
    id: 'reliability',
    title: 'Built to Stay Correct',
    desc: 'Transactional outbox, idempotent checkout, exponential backoff with dead letters, 503 backpressure shedding, and SHA-256 tamper-evident audit chains.',
    href: '/docs/reliability/engineering-guarantees',
    codeTitle: 'terminal — hydro audit verify',
    code: `$ hydro audit verify --config config.yaml
[audit] verified 14,820 records (sha256 chain intact)
[outbox] pending=0 dead_letters=0
[rls] postgres forced_rls=enabled (fail-closed)
OK`,
  },
  {
    id: 'mcp',
    title: 'Native MCP for AI Agents',
    desc: 'Built-in Model Context Protocol server over stdio and HTTP/SSE so Claude, OpenCode, Codex, and Antigravity inspect schemas and verify mutations safely.',
    href: '/docs/mcp/overview',
    codeTitle: 'mcp.json',
    code: `{
  "mcpServers": {
    "hydrogo": {
      "command": "hydro",
      "args": ["mcp", "--transport", "stdio", "--config", "config.yaml"]
    }
  }
}`,
  },
  {
    id: 'updates',
    title: 'Signed Updates & Auto-Rollback',
    desc: 'Ed25519-signed manifests, SHA256 verification, min_upgrade_from stepping-stone guards, optional maintenance-window auto-updates (off / patch / minor), SQLite pre-update snapshots, and 60s health-check rollback to .prev.',
    href: '/docs/upgrading/upgrade-steps',
    codeTitle: 'terminal — hydro upgrade status',
    code: `$ hydro upgrade status --json
{
  "current_version": "0.7.3",
  "latest_version": "0.7.3",
  "edition": "core",
  "can_self_update": true,
  "auto_update_allowed": false
}
# Admin -> System -> System Updates: off | patch | minor (03:00-05:00)`,
  },
];

export default function HydroShowcase() {
  const [activeCase, setActiveCase] = useState(0);
  const [activeArch, setActiveArch] = useState(0);

  const currentCase = USE_CASES[activeCase] ?? USE_CASES[0];
  const currentArch = ARCH_ITEMS[activeArch] ?? ARCH_ITEMS[0];

  return (
    <>
      {/* 1. Interactive Use-Case Switcher on crisp white */}
      <section id="use-cases" className="border-b border-[#e4e7ec] bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#008cb0]">
                Use HydroGo to power content-rich applications
              </p>

              <div className="mt-7 space-y-1.5">
                {USE_CASES.map((item, idx) => {
                  const active = activeCase === idx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveCase(idx)}
                      onClick={() => setActiveCase(idx)}
                      className={`group flex w-full cursor-pointer items-center justify-between py-2 text-left text-2xl font-semibold tracking-[-0.03em] transition-colors sm:text-3xl ${
                        active ? 'text-[#0b1220]' : 'text-[#98a2b3] hover:text-[#475467]'
                      }`}
                    >
                      <span>{item.title}</span>
                      <ArrowUpRight
                        className={`h-5 w-5 transition-opacity ${
                          active ? 'opacity-100 text-[#00add8]' : 'opacity-0 group-hover:opacity-60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-9 max-w-[260px]">
                <a
                  href="/docs"
                  className="flex items-center justify-between border border-[#d0d5dd] bg-white px-4 py-3 text-sm font-medium text-[#0b1220] transition-colors hover:border-[#0b1220] hover:bg-[#f8fafc]"
                >
                  <span>Explore Documentation</span>
                  <ArrowUpRight className="h-4 w-4 text-[#667085]" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="relative border border-[#e4e7ec] bg-[#fafbfc] p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4e7ec] pb-4 font-mono text-[11px]">
                  <span className="font-semibold text-[#008cb0]">{currentCase.tag}</span>
                  <span className="text-[#667085]">{currentCase.meta}</span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#475467] sm:text-[15px]">
                  {currentCase.summary}
                </p>

                <pre className="mt-6 overflow-x-auto rounded-md bg-[#0b0f17] p-4 font-mono text-xs leading-[1.75] text-zinc-200">
                  <code>{currentCase.lines.join('\n')}</code>
                </pre>

                <div className="mt-6 flex flex-wrap gap-2">
                  {currentCase.badges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1.5 border border-[#e4e7ec] bg-white px-2.5 py-1 font-mono text-[11px] text-[#344054]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#00add8]" />
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Technical Architecture Accordion on soft light surface */}
      <section id="features" className="border-b border-[#e4e7ec] bg-[#f8fafc] py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#008cb0]">
              GO-NATIVE. AI-READY.
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em] text-[#0b1220] sm:text-4xl">
              Define your schema in YAML, and get a full backend.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="divide-y divide-[#e4e7ec] border border-[#e4e7ec] bg-white lg:col-span-5">
              {ARCH_ITEMS.map((item, idx) => {
                const active = activeArch === idx;
                return (
                  <div
                    key={item.id}
                    className={`relative transition-colors ${active ? 'bg-[#f8fafc]' : 'hover:bg-[#fafbfc]'}`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2.5px] bg-[#00add8]"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveArch(idx)}
                      className="flex w-full cursor-pointer items-center justify-between px-5 py-4 text-left"
                    >
                      <span
                        className={`text-[15px] font-medium ${
                          active ? 'text-[#0b1220]' : 'text-[#525866]'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="font-mono text-xs text-[#98a2b3]">{active ? '−' : '+'}</span>
                    </button>

                    {active && (
                      <div className="px-5 pb-5">
                        <p className="text-sm leading-relaxed text-[#525866]">{item.desc}</p>
                        <a
                          href={item.href}
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0b1220] hover:text-[#008cb0]"
                        >
                          <span>Learn more</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="payload-hatched-box relative border border-[#e4e7ec] p-5 sm:p-8">
                <div className="overflow-hidden rounded-md border border-[#1d2433] bg-[#0b0f17] shadow-lg">
                  <div className="flex items-center justify-between border-b border-white/10 bg-[#111622] px-4 py-2.5 font-mono text-[11px] text-zinc-400">
                    <span>{currentArch.codeTitle}</span>
                    <span className="text-[#5ce1ff]">hydrogo v0.7.3</span>
                  </div>
                  <pre className="overflow-x-auto p-5 font-mono text-xs leading-[1.8] text-zinc-200 sm:text-[13px]">
                    <code>{currentArch.code}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
