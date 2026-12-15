import { type DocSection, page, p, h2, code, note, tip, warn, table, ul } from './types';

export const commerce: DocSection = {
  id: 'commerce',
  title: 'Commerce',
  pages: [
    page(
      'overview',
      'Commerce Overview',
      "How HydroGo models catalogs, carts, checkout, inventory reservation, and payment providers in a single compiled Go binary.",
      p("HydroGo's core `commerce` module handles catalogs, stock reservations, carts, idempotent checkout (`idempotency_key` in the JSON request body; outbound webhooks use the `Idempotency-Key` header), orders, and discount codes. Regional payment gateways, shipping carriers, e-invoicing, and SMS/WhatsApp providers plug in as commercial `hydro-modules` (`-tags hydromodules`)."),
      p("Commerce is opt-in: activate it by adding `commerce` to the `modules:` list in `config.yaml`, or initialize a new project with `hydro new mysite --preset commerce`."),
      h2('Catalog as Content Types'),
      p("Unlike rigid legacy commerce platforms, products and variants in HydroGo are declarative YAML schemas in `content-types/commerce/`:"),
      ul(
        "`products.yaml`: Main product attributes (title, slug, description, base price, categories).",
        "`variants.yaml`: Color, size, SKU, barcode, and per-variant pricing overrides.",
        "`categories.yaml`: Product groupings, hierarchical trees, and featured banners.",
        "`product_images.yaml`: Gallery photos with focal point cropping and WebP optimization.",
      ),
      p("Commerce admin screens live under `/admin/commerce*` (while custom YAML collections live under `/admin/content/<id>`). Public read endpoints under `/api/v1/content/products` require `public: true` on the collection schema, or use `/api/v1/commerce/*`."),
      h2('Transactional SQL Core'),
      p("While the catalog is modeled as content types, operational transactional data lives in dedicated SQL tables optimized for ACID concurrency:"),
      table(
        ['Component', 'Storage', 'Concurrency Guarantee'],
        ['Catalog (Products, Categories)', 'YAML + Content Engine', 'Cached edge reads, instant zero-build publish'],
        ['Cart & Line Items', 'SQL (`commerce_carts`, `items`)', 'Session or anonymous cart cookie with atomic updates'],
        ['Inventory & Stock', 'SQL (`commerce_stock`, `commerce_stock_movements`)', 'Atomic delta updates (`available = available + delta`), immutable movement ledger, CAS physical count checks, and lock-order deadlock prevention (`v0.15.0+`)'],
        ['Orders & Payments', 'SQL (`commerce_orders`)', 'Atomic `ClaimCart` serialization with idempotent retry keys'],
      ),
      tip("HydroGo serializes concurrent multi-tab checkout attempts via atomic cart claims, preventing duplicate orders or inventory race conditions."),
    ),

    page(
      'cart-and-checkout',
      'Cart & Checkout API',
      "REST endpoints for customer carts, server-side pricing verification, and atomic checkout submission.",
      h2('Public Cart & Checkout Endpoints'),
      table(
        ['Method', 'Endpoint', 'Description'],
        ['`GET`', '`/api/v1/commerce/cart`', "Retrieve the active shopper's cart (via member auth or cart session cookie)."],
        ['`POST`', '`/api/v1/commerce/cart/items`', 'Add a SKU/variant to cart. Prices are always calculated server-side.'],
        ['`DELETE`', '`/api/v1/commerce/cart/items/{id}`', 'Remove a line item from the cart.'],
        ['`GET`', '`/api/v1/commerce/stock/{variantID}`', 'Check real-time available and reserved inventory for a variant.'],
        ['`GET`', '`/api/v1/commerce/currencies`', 'List supported display currencies and configured exchange rates.'],
        ['`GET`', '`/api/v1/commerce/checkout-config`', 'Retrieve active payment providers, shipping rules, and tax settings.'],
        ['`POST`', '`/api/v1/commerce/checkout`', 'Place order from current cart. Supports `idempotency_key` in the JSON body (returns `409 Conflict` if reused with a different cart).'],
        ['`GET`', '`/api/v1/commerce/orders/{id}`', 'Inspect placed order status, items, and tracking info (owner only).'],
        ['`POST`', '`/api/v1/commerce/orders/{id}/payment`', 'Initiate payment session or retry payment for an existing unpaid order.'],
      ),
      h2('Server-Side Price Integrity'),
      warn("The client never specifies prices. When calling `POST /api/v1/commerce/cart/items`, the frontend sends only `{variant_id, quantity}`. HydroGo inspects the database catalog, verifies active promotional rules, and calculates line totals server-side."),
      h2('Idempotent Checkout Example'),
      p("The cart is resolved from the member session or the anonymous cart cookie, so the checkout body names only the guest contact details and the idempotency key. `idempotency_key` is required and belongs in the JSON body; the `Idempotency-Key` header is used by outbound webhooks and admin mutation actions, not by this endpoint."),
      code('bash', `curl -X POST https://cms.example.com/api/v1/commerce/checkout \\
  -H "Content-Type: application/json" \\
  -d '{
    "idempotency_key": "8a7f92b4-5c1e-43a9-b36d-1092837465ab",
    "guest_name": "Ahmet Yılmaz",
    "guest_email": "ahmet@example.com",
    "guest_phone": "+905551234567",
    "guest_address": "Büyükdere Cad. No: 122",
    "guest_city": "İstanbul",
    "guest_district": "Şişli",
    "guest_postal_code": "34394",
    "guest_country": "TR",
    "payment_method": "card"
  }'`, 'POST /api/v1/commerce/checkout'),
      h2('Catalog reads & Admin screens'),
      p("Public product catalog reads use the collection endpoint `GET /api/v1/content/products` (the `products` collection must have `public: true` in its YAML schema). In the admin panel, commerce views live under `/admin/commerce` (orders, products, inventory reservations, discounts, and reconciliation)."),
      h2('Admin Commerce API'),
      p("Requires `admin.commerce.read` or `admin.commerce.write` permissions:"),
      table(
        ['Method', 'Endpoint', 'Purpose'],
        ['`GET`', '`/api/v1/admin/commerce/orders`', 'Search, filter, and paginate through customer orders.'],
        ['`GET`', '`/api/v1/admin/commerce/orders/{id}`', 'Detailed order breakdown with line items and audit log.'],
        ['`GET`', '`/api/v1/admin/commerce/stock`', 'Overview of inventory levels across all catalog variants.'],
        ['`POST`', '`/api/v1/admin/commerce/stock`', 'Set an absolute available count, with optional `expected_available` compare-and-set.'],
        ['`POST`', '`/api/v1/admin/commerce/stock/adjust`', 'Apply an atomic relative stock delta (`restock`, `return`, `damage`, `correction`).'],
        ['`GET`', '`/api/v1/admin/commerce/stock/{variantID}/movements`', 'Read the immutable stock movement ledger for one variant.'],
        ['`POST`', '`/api/v1/admin/commerce/discount-codes`', 'Create percentage or fixed-amount promotional voucher codes.'],
        ['`POST`', '`/api/v1/admin/commerce/orders/{id}/shipment`', 'Mark an order as dispatched and attach tracking details.'],
      ),
      h2('Atomic stock corrections'),
      p("Two admins (or an admin and the checkout worker) can change the same variant at once. Absolute counts overwrite each other, so HydroGo always applies the delta in a single conditional SQL update and records an immutable movement row in the same transaction:"),
      code('bash', `# Relative correction: +12 restock, 3 damaged, or a negative correction
curl -X POST https://cms.example.com/api/v1/admin/commerce/stock/adjust \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "variant_id": "var_123",
    "delta": -3,
    "kind": "damage",
    "note": "Crushed in transit",
    "idempotency_key": "stock-adj-2026-12-13-001"
  }'

# Absolute physical count with compare-and-set
curl -X POST https://cms.example.com/api/v1/admin/commerce/stock \\
  -H "Authorization: Bearer $ADMIN_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"variant_id":"var_123","available":48,"expected_available":51}'`),
      table(
        ['Behaviour', 'Detail'],
        ['Atomic delta', '`UPDATE commerce_stock SET available = available + delta WHERE variant_id = ? AND available + delta >= 0`; the row moves once, never read-then-write.'],
        ['No negative stock', 'An adjustment that would drop available below zero changes nothing and returns `409` (`stock adjustment would reduce available inventory below zero`).'],
        ['Immutable ledger', 'Every change writes `commerce_stock_movements` with `available_before`, `available_after`, `delta`, `kind`, note and actor. Reserved counts are untouched.'],
        ['Compare-and-set', '`expected_available` on the absolute endpoint rejects a stale count with `409` (`code: stock_conflict`). The error details carry `current_available` and `current_reserved` as strings, so parse them before retrying.'],
        ['Idempotent retries', 'Send `idempotency_key` (body or `Idempotency-Key` header). On `/stock/adjust` a replay returns the stored movement with `"duplicate": true`; on the absolute endpoint it leaves the count unchanged and returns the current stock. Reusing a key with a different delta or count returns a conflict.'],
      ),
      note("Use `POST /api/v1/admin/commerce/stock/adjust` for day-to-day corrections and the absolute endpoint only for a physical count. Both require `admin.commerce.write`."),
    ),

    page(
      'stripe',
      'Stripe (Open-Source Module)',
      "Connect Stripe Checkout Sessions, signed webhooks, refunds, and automatic lost-webhook recovery via the standalone hydrohq/hydro-stripe repository.",
      p("Stripe support lives in the official open-source overlay repository **[hydrohq/hydro-stripe](https://github.com/hydrohq/hydro-stripe)** (MIT licensed, zero third-party SDK dependencies). Keeping Stripe out of core keeps the core binary lean while letting any ecommerce build plug Stripe in cleanly via `-tags hydrostripe`."),
      h2('1. Install & Build'),
      code('bash', `git clone https://github.com/hydrohq/hydrogo.git
git clone https://github.com/hydrohq/hydro-stripe.git

# Apply overlay and compile with Stripe support:
bash hydro-stripe/apply.sh ./hydrogo --build

# Or combine with commercial regional modules (PayTR, iyzico, Geliver, BizimHesap):
bash hydro-modules/apply.sh ./hydrogo
cd ./hydrogo && go build -tags hydromodules,hydrostripe -o bin/hydro ./cmd/hydro`),
      h2('2. Configure Credentials (`config.yaml` or Environment)'),
      code('yaml', `# modules is a list of enabled module names, never a map
modules: [core, auth, members, pages, media, site, news, collections, commerce]

stripe:
  secret_key: ""        # Prefer HYDRO_STRIPE_SECRET_KEY in environment / systemd EnvironmentFile
  webhook_secret: ""    # Prefer HYDRO_STRIPE_WEBHOOK_SECRET
  success_url: "https://yourstore.com/checkout/success"
  cancel_url: "https://yourstore.com/checkout/cancel"`),
      p("Supported environment variables: `HYDRO_STRIPE_SECRET_KEY` (`sk_test_...` / `sk_live_...`), `HYDRO_STRIPE_WEBHOOK_SECRET` (`whsec_...`), `HYDRO_STRIPE_SUCCESS_URL`, `HYDRO_STRIPE_CANCEL_URL`, and optional `HYDRO_STRIPE_API_BASE_URL`."),
      h2('3. Webhook Endpoint & Events'),
      p("Point your Stripe Dashboard webhook endpoint to `POST https://yourstore.com/api/v1/payments/stripe/webhook` and enable these events:"),
      ul(
        "`checkout.session.completed` (settles immediate card/wallet payments)",
        "`checkout.session.async_payment_succeeded` (settles deferred methods such as SEPA/ACH)",
        "`checkout.session.async_payment_failed` & `checkout.session.expired` (logged cleanly while HydroGo releases stock holds)",
      ),
      note("Webhook signatures (`Stripe-Signature`) are verified with constant-time HMAC-SHA256 across rotated `v1` keys inside a 300-second replay tolerance window, and `/api/v1/payments/stripe/webhook` stays reachable even during maintenance mode."),
      h2('4. Step-by-Step Testing & Verification'),
      p("Verify that Stripe is active, reachable, and settling orders cleanly before opening traffic:"),
      table(
        ['Check', 'Command / Action', 'Expected Result'],
        ['1. Gateway Advertised', '`curl -s http://127.0.0.1:8080/api/v1/commerce/checkout-config`', '`payment_methods` includes `\"stripe\"`'],
        ['2. Local Webhook Relay', '`stripe listen --forward-to http://127.0.0.1:8080/api/v1/payments/stripe/webhook`', 'Prints `whsec_...` and returns HTTP `200` on checkout events'],
        ['3. Full SQLite E2E Suite', '`go test -v -tags hydrostripe ./modules/payments/stripe/...`', 'All unit tests + `TestStripeFullStackSQLiteLifecycle` (checkout, retry, webhook, refund, `CheckPending`) pass'],
        ['4. Production Guardrails', '`./bin/hydro doctor --config config.yaml`', 'Zero secret placeholder warnings or HTTPS config issues'],
        ['5. Reconciliation Sweep', '`./bin/hydro commerce reconcile --hold 30m --json`', 'Zero stale unpaid orders or reservation drift'],
      ),
      h2('Lost-Webhook Recovery & Admin Refunds'),
      tip("If a shopper closes their browser and a Stripe webhook is delayed or lost, HydroGo's background watchdog automatically calls Stripe (`GET /v1/checkout/sessions/{id}`) and settles paid sessions idempotently. Issuing a refund via Admin Studio (`/api/v1/admin/commerce/orders/{id}/refund`) calls `POST /v1/refunds` and restores inventory if unshipped."),
    ),

    page(
      'payments-and-integrations',
      'Enterprise Payments & Integrations',
      "Open-source Stripe add-on plus proprietary regional & enterprise modules (PayTR, iyzico, Geliver, BizimHesap, SMS/WhatsApp).",
      note("Looking for global card checkout? Use the free open-source **[Stripe module](#/docs/commerce/stripe)** (`hydrohq/hydro-stripe`, MIT licensed). The regional Turkish payment, carrier, fiscal e-invoicing, and WhatsApp integrations below belong to commercial **Enterprise `hydro-modules`** (`-tags hydromodules`). Contact **[info@ardalabs.dev](mailto:info@ardalabs.dev?subject=HydroGo%20Enterprise%20%26%20Integrations)** for licensing."),
      h2('Payment Orchestration (Enterprise `hydro-modules`)'),
      p("While Core manages carts, stock holds, and order records, Enterprise add-on modules (`-tags hydromodules`) integrate regional card gateways and bank transfers:"),
      ul(
        "**Hosted Card Gateways (`PayTR`, `iyzico` — Enterprise):** 3D Secure card processing, installment matrices, and HMAC-verified callbacks at `/api/v1/commerce/payments/{provider}/callback`.",
        "**Async Provider Webhooks (Enterprise):** Asynchronous payment status webhooks such as `/api/v1/payments/iyzico/webhook`.",
        "**Direct Bank Transfer (Wire / EFT — Enterprise):** Bank wire transfers with order reference matching (`POST /api/v1/admin/commerce/orders/{id}/confirm-transfer`).",
      ),
      note("Basket totals are calculated in integer currency cents and assign any fractional penny remainder to the largest line item, ensuring third-party provider sums strictly match TotalCents without rounding discrepancies."),
      h2('Multi-Carrier Shipping Connectors (Enterprise `hydro-modules`)'),
      p("Enterprise shipping connectors (`Yurtiçi Kargo`, `Geliver`) integrate parcel brokers directly into the order lifecycle:"),
      ul(
        "**Multi-carrier rate comparison:** Fetches real-time shipping quotes across connected couriers inside the admin order drawer.",
        "**One-click barcode PDF:** Automatically generates shipping barcode labels and tracking IDs upon order fulfillment.",
        "**Automated delivery webhooks:** Carrier webhook endpoints update order transit and delivery milestones in real time.",
      ),
      h2('Automated Fiscal & ERP Invoicing (Enterprise `hydro-modules`)'),
      p("The commercial accounting bridge (`BizimHesap`) issues electronic invoices and syncs ledgers as transactions settle:"),
      ul(
        "**Automated invoice drafts:** Pushes validated customer tax IDs, line items, and tax rates directly to connected ERP systems.",
        "**Date & Ledger Standardization:** Invoices are pinned to the operational timezone so financial records remain audit-consistent.",
      ),
      h2('Messaging & Notifications (Enterprise `hydro-modules`)'),
      p("Commercial messaging modules (`-tags hydromodules`) extend HydroGo with SMS, IYS compliance, and WhatsApp Business delivery:"),
      ul(
        "**SMS (`iletimerkezi` / `netgsm` — Enterprise):** Transactional OTP/order notifications and commercial campaigns with fail-closed **IYS (`BIREYSEL` / `TACIR`)** consent gating.",
        "**WhatsApp (`whatsapp` — Enterprise):** Meta WhatsApp Cloud API delivery (text, templates, media) plus HMAC-SHA256 webhook signature verification.",
      ),
      h2('Commerce Reconcile CLI (Core)'),
      p("Community Core includes a built-in consistency engine to detect stale unpaid reservations or missed provider callbacks:"),
      code('bash', `hydro commerce reconcile --hold 30m --stale-after 15m --limit 100 --json`),
      p("The reconciliation sweep also runs automatically in the background every 5 minutes, logging warnings if an order status is out of sync with configured providers."),
      h2('Need Custom Integrations?'),
      p("Want PayTR, iyzico, shipping carriers, e-invoicing, or custom ERP bridges integrated for your store? Reach out at **[info@ardalabs.dev](mailto:info@ardalabs.dev?subject=HydroGo%20Enterprise%20%26%20Integrations)** — Arda Labs builds and supports production integrations end-to-end."),
    ),
  ],
};
