import { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';

type Tier = 'Core' | 'Community (MIT)' | 'Enterprise' | 'Regional Pack';
type Category =
  | 'Payments & Tax'
  | 'Auth & Identity'
  | 'Email & Messaging'
  | 'Shipping & ERP'
  | 'Search, Storage & Automation';

interface IntegrationItem {
  id: string;
  name: string;
  tier: Tier;
  category: Category;
  summary: string;
  badge: string;
  href: string;
}

const INTEGRATIONS: IntegrationItem[] = [
  // Core (Included in hydrohq/hydrogo)
  {
    id: 'resend',
    name: 'Resend HTTP Email',
    tier: 'Core',
    category: 'Email & Messaging',
    summary: 'Zero-SDK transactional email over HTTPS with rate limiting and durable spool retries.',
    badge: 'HYDRO_MAIL_PROVIDER=resend',
    href: '/docs#integrations/core-dx',
  },
  {
    id: 'postmark',
    name: 'Postmark HTTP Email',
    tier: 'Core',
    category: 'Email & Messaging',
    summary: 'Direct Postmark Server Token API sender built into the core mailer spool.',
    badge: 'HYDRO_MAIL_PROVIDER=postmark',
    href: '/docs#integrations/core-dx',
  },
  {
    id: 'oauth-social',
    name: 'OAuth2 (Google, GitHub, Apple, Discord, Microsoft)',
    tier: 'Core',
    category: 'Auth & Identity',
    summary: 'PKCE social sign-in for both Admin Studio staff and storefront members with live Studio toggles.',
    badge: 'HYDRO_OAUTH_*',
    href: '/docs#integrations/core-dx',
  },
  {
    id: 'generic-oidc',
    name: 'Generic OIDC Discovery',
    tier: 'Core',
    category: 'Auth & Identity',
    summary: 'Connect Auth0, Clerk, Keycloak, Authentik, or Zitadel via /.well-known/openid-configuration.',
    badge: 'HYDRO_OAUTH_OIDC_ISSUER_URL',
    href: '/docs#integrations/core-dx',
  },
  {
    id: 'alerts',
    name: 'Slack, Discord & Telegram Alerts',
    tier: 'Core',
    category: 'Email & Messaging',
    summary: 'Outbox-backed operational notifications fanned out across Slack, Discord, and Telegram.',
    badge: 'notifications.{slack,discord,telegram}',
    href: '/docs#integrations/core-dx',
  },
  {
    id: 'i18n-13',
    name: '13-Language Admin Studio (LTR + RTL)',
    tier: 'Core',
    category: 'Auth & Identity',
    summary: 'Lazy-loaded UI in EN, TR, DE, ES, FR, PT, IT, NL, JA, ZH, KO, RU, and AR (with automatic RTL).',
    badge: '13 locales built-in',
    href: '/docs#multi-language/admin-language',
  },
  {
    id: 's3-r2',
    name: 'S3 / Cloudflare R2 Storage',
    tier: 'Core',
    category: 'Search, Storage & Automation',
    summary: 'Object storage with presigned direct uploads, WebP conversion, and scheduled backups.',
    badge: 'media.storage=s3',
    href: '/docs#configuration/configuration',
  },
  {
    id: 'turnstile-sentry',
    name: 'Cloudflare Turnstile & Sentry',
    tier: 'Core',
    category: 'Auth & Identity',
    summary: 'Bot protection on public forms and zero-config error telemetry via Sentry DSN.',
    badge: 'HYDRO_SENTRY_DSN',
    href: '/docs#configuration/configuration',
  },
  {
    id: 'webhooks-automation',
    name: 'Outbox Webhooks (n8n, Zapier, Make)',
    tier: 'Core',
    category: 'Search, Storage & Automation',
    summary: 'HMAC-SHA256 signed content & commerce events for 5,000+ zero-code workflow automations.',
    badge: 'HMAC-SHA256 Outbox',
    href: '/docs#integrations/automation-webhooks',
  },
  {
    id: 'mcp-server',
    name: 'Native MCP Server',
    tier: 'Core',
    category: 'Search, Storage & Automation',
    summary: 'Built-in stdio and Streamable HTTP JSON-RPC server for Claude Code, Cursor, and Codex.',
    badge: 'hydro mcp / /api/v1/mcp',
    href: '/mcp',
  },

  // Community Public MIT Add-ons
  {
    id: 'hydro-stripe',
    name: 'Stripe Checkout, Subscriptions & Portal',
    tier: 'Community (MIT)',
    category: 'Payments & Tax',
    summary: 'Zero-SDK Stripe Checkout, recurring subscriptions, Customer Portal, refunds, and lost-webhook recovery.',
    badge: 'hydrohq/hydro-stripe',
    href: '/docs#integrations/community-addons',
  },
  {
    id: 'hydro-paddle',
    name: 'Paddle Billing v2 (Merchant of Record)',
    tier: 'Community (MIT)',
    category: 'Payments & Tax',
    summary: 'Global SaaS & digital product checkout where Paddle handles VAT/sales tax compliance as MoR.',
    badge: 'hydrohq/hydro-paddle',
    href: '/docs#integrations/community-addons',
  },
  {
    id: 'hydro-meilisearch',
    name: 'Meilisearch Sync & Search Proxy',
    tier: 'Community (MIT)',
    category: 'Search, Storage & Automation',
    summary: 'HMAC-verified outbox indexer and fast public full-text search proxy per collection.',
    badge: 'hydrohq/hydro-meilisearch',
    href: '/docs#integrations/community-addons',
  },

  // Enterprise (Early Access / Commercial Roadmap - built on core add-on hooks)
  {
    id: 'saml-sso',
    name: 'SAML 2.0 Enterprise SSO',
    tier: 'Enterprise',
    category: 'Auth & Identity',
    summary: 'Early Access roadmap on core auth add-on hooks: SP metadata, AuthnRequest redirect, RSA-SHA256 verification, and role mapping for Okta & Entra ID.',
    badge: 'Early Access · enterprise_sso (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'scim-provisioning',
    name: 'SCIM 2.0 User Provisioning',
    tier: 'Enterprise',
    category: 'Auth & Identity',
    summary: 'Early Access roadmap on core auth add-on hooks: automated onboarding, role updates, and instant session revocation via /scim/v2/Users.',
    badge: 'Early Access · enterprise_sso (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'siem-exporter',
    name: 'SIEM Audit Exporter (Splunk & Datadog)',
    tier: 'Enterprise',
    category: 'Search, Storage & Automation',
    summary: 'Early Access roadmap on core audit-sink hooks: tamper-evident audit streaming to Splunk HEC, Datadog Logs, or JSON webhooks.',
    badge: 'Early Access · enterprise_sso (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'shippo',
    name: 'Shippo Global Multi-Carrier',
    tier: 'Enterprise',
    category: 'Shipping & ERP',
    summary: 'Early Access roadmap on core shipping hooks: live rate quotes, label PDFs, cancellations, and tracking webhooks across USPS, UPS, FedEx, and DHL.',
    badge: 'Early Access · enterprise_commerce_global (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'stripe-tax',
    name: 'Stripe Tax (US Sales Tax & EU VAT/OSS)',
    tier: 'Enterprise',
    category: 'Payments & Tax',
    summary: 'Early Access roadmap on core payment/tax hooks: real-time jurisdiction tax calculation and transaction recording at checkout.',
    badge: 'Early Access · enterprise_commerce_global (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'xero',
    name: 'Xero Accounting & Invoices',
    tier: 'Enterprise',
    category: 'Shipping & ERP',
    summary: 'Early Access roadmap on core invoice hooks: OAuth2 InvoiceProvider syncing paid orders to Xero with integer-cent accuracy.',
    badge: 'Early Access · enterprise_commerce_global (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'twilio',
    name: 'Twilio Global SMS & WhatsApp',
    tier: 'Enterprise',
    category: 'Email & Messaging',
    summary: 'Early Access roadmap on core messaging hooks: international E.164 SMS and WhatsApp Business messaging over Twilio REST API.',
    badge: 'Early Access · enterprise_messaging (Core hook ready)',
    href: '/docs#integrations/enterprise-suite',
  },

  // Regional Pack: Turkey (hydro-modules)
  {
    id: 'tr-payments',
    name: 'PayTR, iyzico, Shopier & Havale/EFT',
    tier: 'Regional Pack',
    category: 'Payments & Tax',
    summary: 'Installment card checkouts, PAT-based Shopier links, and pending-payment reconciliation for Turkey.',
    badge: 'regional_tr',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'tr-shipping-invoice',
    name: 'Geliver, Yurtiçi Kargo & BizimHesap e-Fatura',
    tier: 'Regional Pack',
    category: 'Shipping & ERP',
    summary: 'Multi-carrier Turkish shipping labels and automated GİB e-Arşiv / e-Fatura issuance.',
    badge: 'regional_tr',
    href: '/docs#integrations/enterprise-suite',
  },
  {
    id: 'tr-messaging',
    name: 'Netgsm, İletiMerkezi & WhatsApp (IYS)',
    tier: 'Regional Pack',
    category: 'Email & Messaging',
    summary: 'Turkish OTP/SMS and Meta WhatsApp Cloud API with fail-closed IYS consent checks (bypassable for global numbers).',
    badge: 'regional_tr',
    href: '/docs#integrations/enterprise-suite',
  },
];

const TIERS: ('All' | Tier)[] = ['All', 'Core', 'Community (MIT)', 'Enterprise', 'Regional Pack'];
const CATEGORIES: ('All' | Category)[] = [
  'All',
  'Payments & Tax',
  'Auth & Identity',
  'Email & Messaging',
  'Shipping & ERP',
  'Search, Storage & Automation',
];

function tierPillClass(tier: Tier): string {
  switch (tier) {
    case 'Core':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'Community (MIT)':
      return 'border-[#0284c7]/30 bg-[#0284c7]/10 text-[#0284c7] dark:text-pb-cyan';
    case 'Enterprise':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300';
    case 'Regional Pack':
      return 'border-pb-alt2 bg-pb-base text-pb-hint dark:border-pb-dark-border dark:bg-pb-dark-elevated dark:text-pb-dark-muted';
  }
}

export default function IntegrationsDirectory() {
  const [tier, setTier] = useState<'All' | Tier>('All');
  const [category, setCategory] = useState<'All' | Category>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INTEGRATIONS.filter((item) => {
      if (tier !== 'All' && item.tier !== tier) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
      );
    });
  }, [tier, category, query]);

  return (
    <div className="space-y-8">
      <div className="surface-card flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {TIERS.map((entry) => {
              const active = tier === entry;
              return (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setTier(entry)}
                  className={`cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#18181B] text-white dark:bg-white dark:text-[#09090B]'
                      : 'border border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#D4D4D8] hover:text-[#18181B] dark:border-[#26262A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#3F3F46] dark:hover:text-white'
                  }`}
                >
                  {entry}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-pb-hint" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter integrations..."
              aria-label="Filter integrations"
              className="h-9 w-full rounded-full border border-[#E4E4E7] bg-[#FAFAFA] pl-9 pr-3.5 text-xs text-pb-text placeholder:text-pb-hint focus:border-[#0284c7] focus:bg-white focus:outline-none dark:border-[#26262A] dark:bg-[#09090B] dark:text-white dark:focus:border-[#38bdf8]"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-pb-alt1 pt-3 dark:border-pb-dark-border">
          {CATEGORIES.map((entry) => {
            const active = category === entry;
            return (
              <button
                key={entry}
                type="button"
                onClick={() => setCategory(entry)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#EBF7FB] text-[#007699] dark:bg-[#18181B] dark:text-[#38bdf8] dark:ring-1 dark:ring-[#26262A]'
                    : 'text-pb-hint hover:bg-[#FAFAFA] hover:text-pb-text dark:text-pb-dark-muted dark:hover:bg-[#18181B]/60 dark:hover:text-white'
                }`}
              >
                {entry}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-10 text-center text-sm text-pb-hint dark:text-pb-dark-muted">
          No integrations match the active filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="surface-card surface-card-hover group flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${tierPillClass(item.tier)}`}>
                    {item.tier}
                  </span>
                  <span className="font-mono text-[10px] text-pb-hint dark:text-pb-dark-muted">
                    {item.category}
                  </span>
                </div>
                <h3 className="mt-4 flex items-center justify-between gap-2 text-base font-semibold text-pb-text group-hover:text-[#0284c7] dark:text-white dark:group-hover:text-pb-cyan">
                  <span>{item.name}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden="true" />
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-pb-hint dark:text-pb-dark-muted">
                  {item.summary}
                </p>
              </div>
              <div className="mt-5 border-t border-pb-alt1 pt-3 dark:border-pb-dark-border">
                <code className="font-mono text-[11px] text-pb-text dark:text-zinc-300">{item.badge}</code>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
