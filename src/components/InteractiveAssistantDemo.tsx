import React, { useState } from 'react';
import { Terminal, Sparkles, CheckCircle2, ShoppingBag, ArrowRight, ShieldCheck, RefreshCw, Cpu } from 'lucide-react';

interface Scenario {
  id: string;
  tag: string;
  command: string;
  toolCall: {
    tool: string;
    params: Record<string, any>;
  };
  trace: {
    validation: string;
    security: string;
    persistence: string;
    totalMs: string;
  };
  product: {
    badge: string;
    badgeColor: string;
    title: string;
    sku: string;
    originalPrice: string;
    finalPrice: string;
    stock: number;
    shippingInfo: string;
    alertBanner: string;
  };
}

const SCENARIOS: Scenario[] = [
  {
    id: 'campaign',
    tag: 'Flash Campaign',
    command: 'Apply 20% flash campaign discount to Hydro Ceramic Chrono and limit allocation to 25 units',
    toolCall: {
      tool: 'hydro_campaign_apply',
      params: {
        target_sku: 'CHR-900',
        discount_percentage: 20,
        allocation_limit: 25,
        publish_channel: 'storefront_global',
      },
    },
    trace: {
      validation: 'Schema validated against Go struct (0.2ms)',
      security: 'PostgreSQL RLS verified: role "agent_ea" (0.4ms)',
      persistence: 'Atomic mutation committed to WAL (0.3ms)',
      totalMs: '0.9ms',
    },
    product: {
      badge: 'FLASH CAMPAIGN -20%',
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
      title: 'Hydro Minimalist Chronograph Watch',
      sku: 'SKU: CHR-900-SLV',
      originalPrice: '$320.00',
      finalPrice: '$256.00',
      stock: 25,
      shippingInfo: 'Global Express • 2-Day Air Available',
      alertBanner: '⚡ Flash Campaign Active: 20% promotional discount automatically applied at checkout.',
    },
  },
  {
    id: 'wholesale',
    tag: 'B2B Wholesale Matrix',
    command: 'Activate Tier-2 dealer wholesale pricing with Net-30 invoicing for corporate accounts',
    toolCall: {
      tool: 'hydro_b2b_matrix_update',
      params: {
        dealer_tier: 'T2_ENTERPRISE',
        margin_discount: 0.35,
        credit_limit: 50000,
        payment_terms: 'NET_30',
      },
    },
    trace: {
      validation: 'Dealer matrix rule validated (0.3ms)',
      security: 'Enterprise authorization token confirmed (0.3ms)',
      persistence: 'B2B price book re-indexed in memory (0.3ms)',
      totalMs: '0.9ms',
    },
    product: {
      badge: 'B2B CORPORATE DEALER',
      badgeColor: 'bg-[#00add8]/10 text-[#00add8] border-[#00add8]/20',
      title: 'Hydro Minimalist Chronograph Watch',
      sku: 'SKU: CHR-900-B2B',
      originalPrice: '$320.00',
      finalPrice: '$208.00 (Net-30)',
      stock: 120,
      shippingInfo: 'Freight Carrier Dispatch • Pallet Delivery',
      alertBanner: '🏢 Verified Dealer Account: Net-30 credit terms and volume discount applied.',
    },
  },
  {
    id: 'localization',
    tag: 'Multi-Currency & i18n',
    command: 'Synchronize localized EU pricing with automatic VAT calculation and EUR currency conversion',
    toolCall: {
      tool: 'hydro_locale_convert',
      params: {
        target_currency: 'EUR',
        fx_source: 'ecb_realtime',
        tax_model: 'vat_included_20',
      },
    },
    trace: {
      validation: 'ECB rate table fetched & cached (0.4ms)',
      security: 'Fiscal audit logger triggered (0.3ms)',
      persistence: 'Storefront currency stream broadcasted (0.4ms)',
      totalMs: '1.1ms',
    },
    product: {
      badge: 'EUR MARKET (VAT INCL.)',
      badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
      title: 'Hydro Minimalist Chronograph Uhr',
      sku: 'SKU: CHR-900-EUR',
      originalPrice: '€295.00',
      finalPrice: '€295.00',
      stock: 45,
      shippingInfo: 'DHL Express Europe • Duty-Paid',
      alertBanner: '🌍 European Union Storefront: Localized VAT and EUR settlement enabled.',
    },
  },
];

export function InteractiveAssistantDemo() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'store' | 'json'>('store');
  const [isUpdating, setIsUpdating] = useState(false);

  const scenario = SCENARIOS[activeIdx];

  const handleSelect = (idx: number) => {
    setIsUpdating(true);
    setActiveIdx(idx);
    setTimeout(() => {
      setIsUpdating(false);
    }, 280);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-pb-alt2 bg-white shadow-xl dark:border-pb-dark-border dark:bg-pb-dark-card text-left">
      {/* Top Console Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-pb-alt1 bg-pb-base px-4 py-3 dark:border-pb-dark-border dark:bg-[#141720]">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
          </div>
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#00add8]" />
            <span className="font-mono text-xs font-semibold text-pb-hint dark:text-zinc-400">
              hydro-ea-runtime • Model Context Protocol (MCP v1.24)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>MCP Daemon: Ready</span>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-pb-hint dark:text-zinc-500">
            JSON-RPC 2.0
          </span>
        </div>
      </div>

      {/* Scenario Trigger Strip */}
      <div className="border-b border-pb-alt1 bg-pb-base/60 px-4 py-2.5 dark:border-pb-dark-border dark:bg-[#181b26]/70 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-pb-hint dark:text-zinc-400">
          <Sparkles className="h-3.5 w-3.5 text-[#00add8]" />
          <span>Click a Prompt Scenario:</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {SCENARIOS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                activeIdx === idx
                  ? 'bg-[#00add8] text-white shadow-xs'
                  : 'bg-white border border-pb-alt1 text-pb-hint hover:text-pb-text dark:bg-zinc-800/80 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-white'
              }`}
            >
              <span>{s.tag}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Split Workstation */}
      <div className="grid lg:grid-cols-12">
        {/* Left: MCP Agent Inspector (60%) */}
        <div className="p-5 lg:col-span-7 border-b lg:border-b-0 lg:border-r border-pb-alt1 dark:border-pb-dark-border bg-white dark:bg-pb-dark-card flex flex-col justify-between">
          <div>
            {/* Prompt Speechbox */}
            <div className="rounded-xl border border-pb-alt1 bg-pb-base/50 p-3.5 dark:border-pb-dark-border dark:bg-[#12141c]">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#00add8]">
                  Autonomous Agent Prompt
                </span>
                <span className="font-mono text-[10px] text-pb-hint dark:text-zinc-500">
                  Claude Code / Cursor IDE
                </span>
              </div>
              <p className="font-mono text-xs text-pb-text dark:text-zinc-200 leading-relaxed">
                "{scenario.command}"
              </p>
            </div>

            {/* MCP Tool Call Execution Inspector */}
            <div className="mt-4 rounded-xl border border-pb-alt1 bg-zinc-950 p-4 font-mono text-xs dark:border-pb-dark-border text-zinc-300">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2 mb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-[#00add8]" />
                  <span className="text-[11px] font-bold text-zinc-200">MCP Tool Dispatch:</span>
                  <span className="text-[#00add8] font-bold">{scenario.toolCall.tool}</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  ⚡ {scenario.trace.totalMs}
                </span>
              </div>

              {/* Arguments JSON */}
              <div className="text-[11px] text-zinc-400 space-y-1">
                <div className="text-zinc-500">// Structured MCP Parameters</div>
                <div className="text-zinc-300">
                  {`{`}
                  {Object.entries(scenario.toolCall.params).map(([k, v]) => (
                    <div key={k} className="pl-4">
                      <span className="text-cyan-400">"{k}"</span>: <span className="text-amber-300">{typeof v === 'string' ? `"${v}"` : String(v)}</span>,
                    </div>
                  ))}
                  {`}`}
                </div>
              </div>

              {/* Execution Steps */}
              <div className="mt-3 pt-3 border-t border-zinc-800 space-y-1.5 text-[11px]">
                <div className="flex items-center gap-2 text-zinc-400">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                  <span>{scenario.trace.validation}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-400">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                  <span>{scenario.trace.security}</span>
                </div>
                <div className="flex items-center gap-2 text-zinc-400">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                  <span>{scenario.trace.persistence}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-pb-alt1 dark:border-pb-dark-border flex items-center justify-between font-mono text-[11px] text-pb-hint dark:text-zinc-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00add8]" />
              Zero Human Dashboard Clicking
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              ACID Transaction OK
            </span>
          </div>
        </div>

        {/* Right: Live Storefront Mirror (40%) */}
        <div className="p-5 lg:col-span-5 bg-pb-base/40 dark:bg-[#12141d] flex flex-col justify-between">
          <div>
            {/* View Switcher Header */}
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#00add8]" />
                <span className="font-bold text-xs text-pb-text dark:text-white uppercase tracking-wider font-mono">
                  Live Storefront Mirror
                </span>
              </div>
              <div className="flex rounded-lg border border-pb-alt1 bg-white p-0.5 text-xs font-mono dark:border-pb-dark-border dark:bg-pb-dark-card">
                <button
                  type="button"
                  onClick={() => setActiveTab('store')}
                  className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                    activeTab === 'store'
                      ? 'bg-[#00add8] text-white font-medium'
                      : 'text-pb-hint hover:text-pb-text dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  Storefront
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('json')}
                  className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                    activeTab === 'json'
                      ? 'bg-[#00add8] text-white font-medium'
                      : 'text-pb-hint hover:text-pb-text dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  REST JSON
                </button>
              </div>
            </div>

            {/* Campaign Alert Strip */}
            <div className="mb-3.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${isUpdating ? 'animate-spin' : ''}`} />
              <span className="truncate">{scenario.product.alertBanner}</span>
            </div>

            {activeTab === 'store' ? (
              /* High-Fidelity Product Card */
              <div className="rounded-xl border border-pb-alt1 bg-white p-4 shadow-sm dark:border-pb-dark-border dark:bg-pb-dark-card transition-all">
                {/* Product Badge */}
                <div className="flex items-center justify-between">
                  <span className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${scenario.product.badgeColor}`}>
                    {scenario.product.badge}
                  </span>
                  <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                    ● In Stock ({scenario.product.stock})
                  </span>
                </div>

                {/* Product Visual Mockup (Clean Minimalist Vector Geometry) */}
                <div className="mt-3 relative h-32 rounded-lg bg-gradient-to-b from-gray-50 to-gray-100 dark:from-zinc-900 dark:to-zinc-950 flex items-center justify-center border border-pb-alt1 dark:border-zinc-800 overflow-hidden">
                  <svg viewBox="0 0 160 100" className="h-24 w-auto stroke-[#00add8] fill-none" strokeWidth="1.5">
                    {/* Watch case / hardware silhouette */}
                    <circle cx="80" cy="50" r="32" stroke="currentColor" className="text-zinc-400 dark:text-zinc-600" />
                    <circle cx="80" cy="50" r="26" stroke="#00add8" />
                    <line x1="80" y1="50" x2="80" y2="34" stroke="#00add8" strokeWidth="2" strokeLinecap="round" />
                    <line x1="80" y1="50" x2="94" y2="50" stroke="#00add8" strokeWidth="1.5" strokeLinecap="round" />
                    {/* Strap lines */}
                    <path d="M66 22 L66 6 L94 6 L94 22" stroke="currentColor" className="text-zinc-400 dark:text-zinc-600" />
                    <path d="M66 78 L66 94 L94 94 L94 78" stroke="currentColor" className="text-zinc-400 dark:text-zinc-600" />
                  </svg>
                  <div className="absolute bottom-2 right-2 rounded bg-black/60 backdrop-blur-xs px-1.5 py-0.5 font-mono text-[9px] text-zinc-300">
                    42mm Titanium
                  </div>
                </div>

                <div className="mt-3">
                  <h4 className="font-bold text-sm text-pb-text dark:text-white">
                    {scenario.product.title}
                  </h4>
                  <div className="mt-1 flex items-center justify-between text-xs font-mono text-pb-hint dark:text-zinc-400">
                    <span>{scenario.product.sku}</span>
                    <span className="text-[10px]">{scenario.product.shippingInfo}</span>
                  </div>
                </div>

                {/* Price Row */}
                <div className="mt-3 pt-3 border-t border-pb-alt1 dark:border-pb-dark-border flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xl font-extrabold text-pb-text dark:text-white">
                      {scenario.product.finalPrice}
                    </span>
                    {scenario.product.originalPrice !== scenario.product.finalPrice && (
                      <span className="font-mono text-xs text-pb-hint line-through dark:text-zinc-500">
                        {scenario.product.originalPrice}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="pb-btn pb-btn-primary text-xs px-3 py-1 flex items-center gap-1"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ) : (
              /* JSON-RPC State View */
              <div className="rounded-xl border border-pb-alt1 bg-zinc-950 p-3.5 font-mono text-[11px] text-zinc-300 overflow-x-auto dark:border-pb-dark-border min-h-[220px]">
                <pre>{JSON.stringify({
                  jsonrpc: "2.0",
                  event: "store.mutation.committed",
                  timestamp: new Date().toISOString(),
                  execution_duration_ms: 0.9,
                  active_state: {
                    badge: scenario.product.badge,
                    title: scenario.product.title,
                    final_settlement_price: scenario.product.finalPrice,
                    inventory_remaining: scenario.product.stock,
                    engine: "hydrogo_core_1.24"
                  }
                }, null, 2)}</pre>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-pb-hint dark:text-zinc-500">
            <span>Client: Server-Sent Events (SSE)</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">● Realtime Sync</span>
          </div>
        </div>
      </div>
    </div>
  );
}
