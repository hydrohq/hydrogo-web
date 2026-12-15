import { useState, useMemo, useEffect, useCallback } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import { highlightCode } from '../lib/highlight';
import 'prismjs/themes/prism-tomorrow.css';

type HttpMethod = 'GET' | 'POST';
type OutputTab = 'response' | 'curl' | 'client';

interface EndpointSpec {
  id: string;
  method: HttpMethod;
  path: string;
  label: string;
  summary: string;
  curl: string;
  clientCode: string;
  defaultResponse: unknown;
}

const DEMO_STORAGE_KEY = 'hydrogo_admin_demo_v5';

interface DemoNewsItem {
  id?: string;
  title?: string;
  slug?: string;
  category?: string;
  status?: string;
  author_name?: string;
  summary?: string;
  published_at?: string;
  updated_at?: string;
}

interface DemoStorageState {
  news?: DemoNewsItem[];
  autoUpdatePolicy?: {
    channel?: string;
    window_start_hour?: number;
    window_end_hour?: number;
    env_locked?: boolean;
    last_outcome?: string;
    last_applied_version?: string;
  };
}

function readDemoState(): DemoStorageState | null {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as DemoStorageState) : null;
  } catch {
    return null;
  }
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: 'articles',
    method: 'GET',
    path: '/api/v1/content/articles?locale=en&expand=author',
    label: 'List articles with expanded relations',
    summary: 'Localized collection read with keyset cursor pagination and inline author expansion.',
    curl: `curl -sS "https://cms.example.com/api/v1/content/articles?locale=en&expand=author" \\
  -H "Accept: application/json"`,
    clientCode: `import { createHydroGoClient } from "@hydrohq/client";

const client = createHydroGoClient("https://cms.example.com");

const { data, metadata } = await client
  .collection<Article>("articles")
  .list({
    locale: "en",
    expand: ["author"],
    limit: 10,
  });`,
    defaultResponse: {
      data: [
        {
          id: 'art_01j8x2q',
          locale: 'en',
          slug: 'zero-config-single-binary',
          title: 'Zero-config single binary in production',
          category: 'Engineering',
          status: 'published',
          author_id: 'usr_admin_01',
          expanded: {
            author: {
              id: 'usr_admin_01',
              name: 'Ada Lovelace',
              role: 'Staff Engineer',
            },
          },
          updated_at: '2026-12-01T18:10:00Z',
        },
        {
          id: 'art_01j8x4k',
          locale: 'en',
          slug: 'postgres-rls-multi-tenant',
          title: 'Fail-closed PostgreSQL RLS across tenants',
          category: 'Security',
          status: 'published',
          author_id: 'usr_editor_02',
          expanded: {
            author: {
              id: 'usr_editor_02',
              name: 'Grace Hopper',
              role: 'Platform Lead',
            },
          },
          updated_at: '2026-11-29T14:22:00Z',
        },
      ],
      metadata: {
        limit: 10,
        locale: 'en',
        has_more: false,
        next_cursor: 'eyJpZCI6ImFydF8wMWo4eDRrIn0',
      },
    },
  },
  {
    id: 'products',
    method: 'GET',
    path: '/api/v1/content/products?filter[in_stock]=true',
    label: 'Filter in-stock catalog records',
    summary: 'Typed query filter with ETag caching and sub-millisecond SQLite WAL, PostgreSQL, or MySQL reads.',
    curl: `curl -sS "https://cms.example.com/api/v1/content/products?filter%5Bin_stock%5D=true" \\
  -H "Accept: application/json"`,
    clientCode: `import { createHydroGoClient } from "@hydrohq/client";

const client = createHydroGoClient("https://cms.example.com");

const { data } = await client
  .collection<Product>("products")
  .list({
    filter: { in_stock: "true" },
    sort: "-updated_at",
    limit: 20,
  });`,
    defaultResponse: {
      data: [
        {
          id: 'prd_espresso_01',
          sku: 'HYD-ESP-250',
          title: 'Single-Origin Espresso Roast',
          price_cents: 1890,
          currency: 'USD',
          in_stock: true,
          stock_available: 42,
        },
        {
          id: 'prd_grinder_02',
          sku: 'HYD-GRD-64',
          title: 'Flat Burr Countertop Grinder',
          price_cents: 24500,
          currency: 'USD',
          in_stock: true,
          stock_available: 9,
        },
      ],
      metadata: {
        limit: 20,
        has_more: false,
      },
    },
  },
  {
    id: 'checkout',
    method: 'POST',
    path: '/api/v1/commerce/checkout',
    label: 'Idempotent commerce checkout',
    summary: 'Atomic 15-minute stock reservation, server-side totals, and transactional outbox event. The cart comes from the member session or cart cookie; idempotency_key is a required JSON field.',
    curl: `curl -sS -X POST "https://cms.example.com/api/v1/commerce/checkout" \\
  -H "Content-Type: application/json" \\
  -d '{"idempotency_key":"chk_9f3c21a0","guest_name":"Ahmet Yilmaz","guest_email":"buyer@example.com","guest_city":"Istanbul","guest_country":"TR","payment_method":"card"}'`,
    clientCode: `const res = await fetch("https://cms.example.com/api/v1/commerce/checkout", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    idempotency_key: "chk_9f3c21a0",
    guest_name: "Ahmet Yilmaz",
    guest_email: "buyer@example.com",
    guest_city: "Istanbul",
    guest_country: "TR",
    payment_method: "card",
  }),
});
const { data } = await res.json();`,
    defaultResponse: {
      data: {
        id: 'ord_01j92m8b',
        order_number: 'ORD-2026-0148',
        guest_email: 'buyer@example.com',
        currency: 'USD',
        subtotal_cents: 26390,
        discount_cents: 0,
        tax_cents: 0,
        shipping_cents: 0,
        total_cents: 26390,
        payment_method: 'card',
        payment_status: 'pending',
        fulfillment_status: 'unfulfilled',
        created_at: '2026-12-01T20:20:00Z',
        updated_at: '2026-12-01T20:20:00Z',
        payment: { token: 'cs_test_...', redirect_url: 'https://checkout.stripe.com/c/pay/cs_test_...', method: 'card' },
      },
    },
  },
  {
    id: 'mcp',
    method: 'POST',
    path: '/api/v1/mcp',
    label: 'Native MCP JSON-RPC schema call',
    summary: 'Built-in Model Context Protocol endpoint for Claude Code, Cursor, and Codex agents.',
    curl: `curl -sS -X POST "https://cms.example.com/api/v1/mcp" \\
  -H "Authorization: Bearer hyd_tok_..." \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_content_types","arguments":{}}}'`,
    clientCode: `const mcp = await fetch("https://cms.example.com/api/v1/mcp", {
  method: "POST",
  headers: {
    "Authorization": "Bearer hyd_tok_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name: "list_content_types", arguments: {} },
  }),
});`,
    defaultResponse: {
      jsonrpc: '2.0',
      id: 1,
      result: {
        content: [
          {
            type: 'text',
            text: JSON.stringify([
              {
                id: 'articles',
                label: 'Article',
                group: 'Editorial',
                public: true,
                realtime: false,
                fields: [
                  { id: 'title', label: 'Title', kind: 'text', required: true, searchable: true },
                  { id: 'body', label: 'Body', kind: 'richtext', localized: true },
                ],
              },
            ]),
          },
        ],
      },
    },
  },
  {
    id: 'updates',
    method: 'GET',
    path: '/api/v1/admin/system/updates',
    label: 'Signed auto-update & rollback status',
    summary: 'Ed25519 manifest check, pre-upgrade SQLite snapshot status, and 60s watchdog policy.',
    curl: `curl -sS "https://cms.example.com/api/v1/admin/system/updates" \\
  -H "Authorization: Bearer hyd_tok_..."`,
    clientCode: `// CLI equivalent or authenticated admin API call:
// $ hydro upgrade status --json
const res = await fetch("https://cms.example.com/api/v1/admin/system/updates", {
  headers: { "Authorization": "Bearer hyd_tok_..." },
});
const { data } = await res.json();`,
    defaultResponse: {
      data: {
        current_version: '0.10.0',
        latest_version: '0.10.0',
        update_available: false,
        edition: 'core',
        runtime_mode: 'standalone',
        can_self_update: true,
        policy: {
          channel: 'patch',
          window_start_hour: 3,
          window_end_hour: 5,
          rollback_watchdog_seconds: 60,
        },
      },
    },
  },
];

function makeRequestId(): string {
  return `req_${Math.random().toString(36).slice(2, 10)}`;
}

export default function RunnableApiExplorer() {
  const [selectedId, setSelectedId] = useState<string>(ENDPOINTS[0].id);
  const [activeTab, setActiveTab] = useState<OutputTab>('response');
  const [copied, setCopied] = useState(false);
  const [latencyMs, setLatencyMs] = useState<string>('0.48 ms');
  const [requestId, setRequestId] = useState<string>('req_01j9a7c2');
  const [syncedDemo, setSyncedDemo] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const [demoState, setDemoState] = useState<DemoStorageState | null>(null);

  const selected = ENDPOINTS.find((e) => e.id === selectedId) ?? ENDPOINTS[0];

  const syncFromDemoStorage = useCallback(() => {
    const parsed = readDemoState();
    setDemoState(parsed);
    return parsed;
  }, []);

  useEffect(() => {
    syncFromDemoStorage();
  }, [syncFromDemoStorage]);

  const resolvedResponse = useMemo(() => {
    if (selected.id === 'articles' && demoState?.news && demoState.news.length > 0) {
      const published = demoState.news
        .filter((item) => !item.status || item.status === 'published')
        .slice(0, 4)
        .map((item, idx) => ({
          id: item.id || `nw_demo_${idx + 1}`,
          locale: 'en',
          slug: item.slug || 'demo-article',
          title: item.title || 'Untitled',
          category: item.category || 'General',
          status: item.status || 'published',
          expanded: {
            author: {
              id: `usr_demo_${idx + 1}`,
              email: item.author_name || 'admin@example.com',
            },
          },
          updated_at: item.updated_at || item.published_at || new Date().toISOString(),
        }));
      if (published.length > 0) {
        return {
          data: published,
          metadata: {
            limit: 10,
            locale: 'en',
            has_more: demoState.news.length > published.length,
            source: 'live_demo_storage',
          },
        };
      }
    }

    if (selected.id === 'updates' && demoState?.autoUpdatePolicy) {
      const base = selected.defaultResponse as { data: Record<string, unknown> };
      return {
        data: {
          ...base.data,
          policy: {
            channel: demoState.autoUpdatePolicy.channel ?? 'off',
            window_start_hour: demoState.autoUpdatePolicy.window_start_hour ?? 3,
            window_end_hour: demoState.autoUpdatePolicy.window_end_hour ?? 5,
            last_outcome: demoState.autoUpdatePolicy.last_outcome ?? 'applied',
            rollback_watchdog_seconds: 60,
          },
        },
      };
    }

    return selected.defaultResponse;
  }, [selected, demoState]);

  useEffect(() => {
    const isUsingDemo =
      (selected.id === 'articles' && Boolean(demoState?.news && demoState.news.length > 0)) ||
      (selected.id === 'updates' && Boolean(demoState?.autoUpdatePolicy));
    setSyncedDemo(isUsingDemo);
  }, [selected.id, demoState]);

  const activeContent = useMemo(() => {
    if (activeTab === 'curl') return { lang: 'bash', code: selected.curl };
    if (activeTab === 'client') return { lang: 'typescript', code: selected.clientCode };
    return { lang: 'json', code: JSON.stringify(resolvedResponse, null, 2) };
  }, [activeTab, selected, resolvedResponse]);

  const highlighted = useMemo(
    () => highlightCode(activeContent.code, activeContent.lang),
    [activeContent.code, activeContent.lang],
  );

  const handleRun = () => {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    syncFromDemoStorage();
    const elapsed = typeof performance !== 'undefined' ? Math.max(0.21, performance.now() - t0) : 0.42;
    setLatencyMs(`${elapsed.toFixed(2)} ms`);
    setRequestId(makeRequestId());
    setActiveTab('response');
    setRunCount((c) => c + 1);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section
      id="api-explorer"
      className="border-b border-[#E4E4E7] bg-white py-20 lg:py-24 dark:border-[#26262A] dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="ink-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" aria-hidden="true" />
              <span>Live OpenAPI &amp; SSE</span>
            </div>
            <h2 className="mt-4 heading-balance text-3xl font-semibold tracking-[-0.035em] text-[#18181B] sm:text-[2.35rem] sm:leading-[1.1] dark:text-white">
              Inspect the API before installing a thing.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-[15px] dark:text-[#A1A1AA]">
              Every collection gets OpenAPI 3.1 docs, keyset cursor paging, relation expansion, SSE realtime streams, and typed{' '}
              <code className="font-mono text-[13px] text-[#18181B] dark:text-zinc-200">@hydrohq/client</code> methods out of the box.
            </p>
          </div>
          <a
            href="/demo/"
            className="text-xs font-semibold text-[#0284c7] hover:underline dark:text-[#38bdf8]"
          >
            Edit live records in /demo →
          </a>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left column: 5 selectable endpoints */}
          <div className="space-y-2 lg:col-span-5" role="listbox" aria-label="API endpoints">
            {ENDPOINTS.map((ep) => {
              const active = ep.id === selected.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedId(ep.id);
                    setCopied(false);
                    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
                    syncFromDemoStorage();
                    const elapsed = typeof performance !== 'undefined' ? Math.max(0.24, performance.now() - t0) : 0.45;
                    setLatencyMs(`${elapsed.toFixed(2)} ms`);
                    setRequestId(makeRequestId());
                  }}
                  className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-[#18181B] bg-[#FAFAFA] shadow-[0_8px_22px_-14px_rgba(24,24,27,0.18)] dark:border-white/30 dark:bg-[#111113]'
                      : 'border-[#E4E4E7] bg-white hover:border-[#D4D4D8] hover:bg-[#FAFAFA]/60 dark:border-[#26262A] dark:bg-transparent dark:hover:bg-[#111113]/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tracking-wide ${
                        ep.method === 'POST'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-[#0284c7]/10 text-[#0284c7] dark:bg-[#38bdf8]/15 dark:text-[#38bdf8]'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="truncate font-mono text-xs font-medium text-[#18181B] dark:text-zinc-100">
                      {ep.path}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    {ep.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right column: Dark terminal runner inside matching frosted double-bezel */}
          <div className="lg:col-span-7">
            <div className="rounded-[22px] border border-[#E4E4E7] bg-[#FAFAFA] p-2 shadow-[0_20px_48px_-24px_rgba(24,24,27,0.18)] dark:border-[#26262A] dark:bg-[#18181B]/75">
              <div className="overflow-hidden rounded-[14px] border border-white/10 bg-[#0C0D10] text-zinc-100">
                {/* Top request bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-6">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#38bdf8]">
                      {selected.method}
                    </span>
                    <code className="truncate font-mono text-xs text-zinc-200">
                      {selected.path}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={handleRun}
                    className="pressable inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-200"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    <span>Run Request</span>
                  </button>
                </div>

                {/* Status + Tab bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] px-5 py-2.5 sm:px-6">
                  <div className="flex items-center gap-1" role="tablist" aria-label="Request output format">
                    {(
                      [
                        { id: 'response', label: 'Response' },
                        { id: 'curl', label: 'cURL' },
                        { id: 'client', label: '@hydrohq/client' },
                      ] as const
                    ).map((tab) => {
                      const isTabActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={isTabActive}
                          onClick={() => {
                            setActiveTab(tab.id);
                            setCopied(false);
                          }}
                          className={`cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
                            isTabActive
                              ? 'bg-white/12 font-semibold text-white'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1.5 text-[#38bdf8]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
                      HTTP 200
                    </span>
                    <span key={runCount} className="tabular-nums text-zinc-300">
                      {latencyMs}
                    </span>
                    {syncedDemo && (
                      <span className="hidden rounded bg-[#38bdf8]/15 px-1.5 py-0.5 text-[10px] text-[#38bdf8] sm:inline">
                        Synced with /demo
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label={`Copy ${activeTab} snippet`}
                      className="pressable inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-[#38bdf8]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Code body */}
                <div className="max-h-[410px] min-h-[320px] overflow-auto p-5 sm:p-6">
                  <pre className="bg-transparent p-0 font-mono text-[12.5px] leading-[1.7] text-zinc-200">
                    <code
                      className={`language-${activeContent.lang}`}
                      dangerouslySetInnerHTML={{ __html: highlighted }}
                    />
                  </pre>
                </div>

                {/* Footer metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-2.5 font-mono text-[11px] text-zinc-500 sm:px-6">
                  <span>x-request-id: {requestId}</span>
                  <span>OpenAPI 3.1: /api/v1/openapi.json</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
