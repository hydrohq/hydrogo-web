import { type DocSection, page, p, h2, h3, code, note, tip, table, ul } from './types';

export const integrations: DocSection = {
  id: 'integrations',
  title: 'Integrations',
  pages: [
    page(
      'overview',
      'Integrations Overview',
      'How HydroGo separates zero-bloat Core protocols, public MIT Community add-ons, and licensed Enterprise & Regional packs.',
      p('HydroGo keeps the core binary free of heavy third-party vendor SDKs. Integrations live in three cleanly separated tiers connected by compile-time add-on hooks (`registerPaymentAddon`, `registerShippingAddon`, `registerAuthAddon`, `registerAuditSinkAddon`, `registerInvoiceAddon`).'),
      table(
        ['Tier', 'License / Repo', 'Built for'],
        ['**Core (Built-in)**', '`hydrohq/hydrogo` (PolyForm Shield)', 'HTTP email (Resend, Postmark), SMTP, OAuth2 + Generic OIDC, Slack/Discord/Telegram alerts, S3/R2, Turnstile, Sentry, MCP, Outbox Webhooks, 13-language Admin Studio'],
        ['**Community Add-ons**', '`hydrohq/hydro-*` (Public MIT)', '`hydro-stripe` (Checkout, Subscriptions, Portal), `hydro-paddle` (Paddle Billing v2 MoR), `hydro-meilisearch` (Sync & Search Proxy)'],
        ['**Enterprise Suite**', '`hydrohq/hydro-enterprise` (Early Access / Commercial Roadmap)', 'SAML 2.0 SSO, SCIM 2.0, SIEM Exporter (Splunk/Datadog), Shippo, Stripe Tax, Xero, Twilio SMS/WhatsApp built on core add-on hooks'],
        ['**Regional Pack: Turkey**', '`hydrohq/hydro-modules` (Commercial)', 'PayTR, iyzico, Shopier, Havale/EFT, Geliver, Yurtiçi Kargo, BizimHesap e-Fatura, Netgsm, İletiMerkezi, Meta WhatsApp (IYS)'],
      ),
      tip('Browse all integrations interactively on the [Integrations Directory](/integrations).'),
    ),

    page(
      'core-dx',
      'Core Email, OAuth2/OIDC & Alerts',
      'Configure Resend or Postmark HTTP email, Discord/Microsoft/Generic OIDC login, and Slack/Discord/Telegram operational alerts.',
      h2('HTTP Transactional Email (Resend & Postmark)'),
      p('Many PaaS and container platforms block outbound SMTP ports (`25`/`587`). Set `mail.provider` to `resend` or `postmark` to deliver password resets, invites, and order emails over HTTPS with zero extra dependencies:'),
      code('yaml', `mail:
  provider: "resend" # "smtp" | "resend" | "postmark"
  from: "noreply@yourdomain.com"
  api_key: ""        # Set via HYDRO_MAIL_API_KEY`, 'config.yaml'),
      code('bash', `HYDRO_MAIL_PROVIDER=resend \\
HYDRO_MAIL_API_KEY=re_... \\
HYDRO_MAIL_FROM=noreply@yourdomain.com \\
hydro serve --config config.yaml`),
      h2('Social OAuth2 & Generic OIDC Discovery'),
      p('In addition to Google, GitHub, and Apple, HydroGo supports **Discord**, **Microsoft**, and any **OpenID Connect** provider (Auth0, Clerk, Keycloak, Authentik, Zitadel, Okta) via `.well-known/openid-configuration`:'),
      code('bash', `# Built-in Discord or Microsoft
HYDRO_OAUTH_DISCORD_CLIENT_ID=...
HYDRO_OAUTH_DISCORD_CLIENT_SECRET=...
HYDRO_OAUTH_MICROSOFT_CLIENT_ID=...
HYDRO_OAUTH_MICROSOFT_CLIENT_SECRET=...

# Generic OIDC (auto-discovers endpoints from issuer)
HYDRO_OAUTH_OIDC_NAME=authentik
HYDRO_OAUTH_OIDC_ISSUER_URL=https://auth.example.com/application/o/hydrogo
HYDRO_OAUTH_OIDC_CLIENT_ID=...
HYDRO_OAUTH_OIDC_CLIENT_SECRET=...`),
      note('Toggle configured providers live in Admin Studio under **Site → Auth & OAuth2**.'),
      h2('Operational Chat Alerts (Slack, Discord & Telegram)'),
      p('Send durable outbox-backed order alerts and reconciliation warnings to one or all channels simultaneously:'),
      code('yaml', `notifications:
  slack:
    webhook_url: ""   # or HYDRO_NOTIFICATIONS_SLACK_WEBHOOK_URL
  discord:
    webhook_url: ""   # or HYDRO_NOTIFICATIONS_DISCORD_WEBHOOK_URL
  telegram:
    bot_token: ""
    chat_id: ""`, 'config.yaml'),
    ),

    page(
      'community-addons',
      'Community MIT Add-ons',
      'Install official MIT-licensed overlay repositories for Stripe Subscriptions, Paddle Billing v2, and Meilisearch.',
      h2('Applying Community Overlays'),
      p('Every Community module ships as a standalone MIT repository with an `apply.sh` script and its own Go build tag. You can combine multiple tags in one binary:'),
      code('bash', `git clone https://github.com/hydrohq/hydrogo.git
git clone https://github.com/hydrohq/hydro-stripe.git
git clone https://github.com/hydrohq/hydro-paddle.git
git clone https://github.com/hydrohq/hydro-meilisearch.git

bash hydro-stripe/apply.sh ./hydrogo
bash hydro-paddle/apply.sh ./hydrogo
bash hydro-meilisearch/apply.sh ./hydrogo

cd hydrogo && go build -tags hydrostripe,hydropaddle,hydromeilisearch -o bin/hydro ./cmd/hydro`),
      h2('hydro-stripe (Checkout, Subscriptions & Portal)'),
      ul(
        'One-time Checkout Sessions (`POST /api/v1/commerce/checkout`) with exact line-item total allocation and lost-webhook `CheckPending`.',
        'SaaS Subscriptions (`POST /api/v1/payments/stripe/subscriptions/checkout`) and Customer Portal (`POST /api/v1/payments/stripe/billing-portal`).',
        'Constant-time HMAC-SHA256 `Stripe-Signature` verification handling `checkout.session.*`, `customer.subscription.*`, and `invoice.paid` / `invoice.payment_failed`.',
      ),
      h2('hydro-paddle (Paddle Billing v2 MoR)'),
      p('Designed for SaaS and digital businesses outside the US/EU where Paddle acts as Merchant of Record and handles global VAT/sales tax compliance.'),
      code('yaml', `paddle:
  environment: "sandbox" # or "production"
  api_key: ""            # HYDRO_PADDLE_API_KEY
  webhook_secret: ""     # HYDRO_PADDLE_WEBHOOK_SECRET
  success_url: "https://yourapp.com/checkout/success"`, 'config.yaml'),
      h2('hydro-meilisearch (Outbox Sync & Search Proxy)'),
      p('Receives HMAC-SHA256 signed HydroGo outbox webhooks at `POST /api/v1/search/meilisearch/sync` and exposes `GET /api/v1/search/meilisearch/{collection}` for sub-10ms typo-tolerant search.'),
    ),

    page(
      'enterprise-suite',
      'Enterprise & Regional Packs',
      'Production Regional Pack: Turkey and Early Access commercial roadmap adapters built on core compile-time add-on hooks.',
      h2('License Feature Gating'),
      p('Commercial builds enforce feature flags under `license.features` when `license.required: true`. Regional Pack: Turkey (`regional_tr`) is in production; global `hydro-enterprise` connectors are currently Early Access / Roadmap adapters built on core hooks (`registerPaymentAddon`, `registerShippingAddon`, `registerAuthAddon`, `registerAuditSinkAddon`, `registerInvoiceAddon`):'),
      table(
        ['Feature Flag', 'Repository / Status', 'Included Capabilities'],
        ['`enterprise_sso`', '`hydro-enterprise` (Early Access)', 'SAML 2.0 SP (`/auth/saml/*`), SCIM 2.0 (`/scim/v2/Users`), SIEM Audit Exporter (Splunk HEC, Datadog, JSON)'],
        ['`enterprise_commerce_global`', '`hydro-enterprise` (Early Access)', 'Shippo Multi-Carrier (USPS/UPS/FedEx/DHL), Stripe Tax (US Sales Tax & EU VAT/OSS), Xero Accounting Sync'],
        ['`enterprise_messaging`', '`hydro-enterprise` (Early Access)', 'Twilio Global SMS & WhatsApp REST API'],
        ['`regional_tr`', '`hydro-modules` (Production)', 'PayTR, iyzico, Shopier, Havale, Geliver, Yurtiçi Kargo, BizimHesap e-Fatura, Netgsm, İletiMerkezi, Meta WhatsApp (IYS)'],
      ),
      note('Need global SMS/WhatsApp with `hydro-modules`? Set `HYDRO_MESSAGING_REGION=global` so Turkish IYS gating only applies to `+90` recipients.'),
    ),

    page(
      'automation-webhooks',
      'n8n, Zapier & Make Automation',
      'Connect HydroGo to 5,000+ SaaS tools with zero Go code using HMAC-SHA256 Outbox Webhooks and OpenAPI.',
      h2('Outbound Event Sync (HydroGo → n8n / Zapier / Make)'),
      p('Configure any workflow webhook URL in `config.yaml`. HydroGo guarantees at-least-once delivery from its durable SQL outbox with exponential backoff and `X-Hydro-Signature` HMAC verification:'),
      code('yaml', `webhooks:
  - id: "n8n-crm-sync"
    url: "https://n8n.example.com/webhook/hydro-events"
    topics:
      - "content.created"
      - "content.updated"
      - "content.deleted"
      - "order.created"
      - "order.paid"`, 'config.yaml'),
      p("The signing secret is never written in YAML: set `HYDRO_WEBHOOK_SECRET` in the process environment (systemd `EnvironmentFile`, Docker secret, or your PaaS). It is applied to the first configured webhook, and the receiver verifies `X-Hydro-Signature` (also sent as `X-Hydro-Signature-256`): `sha256=HMAC_SHA256(secret, X-Hydro-Timestamp + \".\" + body)`."),
      h2('Inbound Actions (n8n / Zapier / Make → HydroGo)'),
      p('Issue a scoped Service Account API token (`hydro service-account create`) and point any HTTP node at `/api/v1/openapi.json` or `/api/v1/content/{collection}`.'),
    ),
  ],
};
