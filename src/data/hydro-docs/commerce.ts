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
        ['Inventory & Stock', 'SQL (`commerce_stock`)', 'Deterministic variant locking to reduce lock-order deadlocks (such as PostgreSQL `40P01`)'],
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
      code('bash', `curl -X POST https://cms.example.com/api/v1/commerce/checkout \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: 8a7f92b4-5c1e-43a9-b36d-1092837465ab" \\
  -d '{
    "customer": {
      "name": "Ahmet Yılmaz",
      "email": "ahmet@example.com",
      "phone": "+905551234567"
    },
    "shipping_address": {
      "address_line1": "Büyükdere Cad. No: 122",
      "city": "İstanbul",
      "district": "Şişli",
      "postal_code": "34394",
      "country": "TR"
    },
    "payment_method": "card"
  }'`),
      h2('Catalog reads & Admin screens'),
      p("Public product catalog reads use the collection endpoint `GET /api/v1/content/products` (the `products` collection must have `public: true` in its YAML schema). In the admin panel, commerce views live under `/admin/commerce` (orders, products, inventory reservations, discounts, and reconciliation)."),
      h2('Admin Commerce API'),
      p("Requires `admin.commerce.read` or `admin.commerce.write` permissions:"),
      table(
        ['Method', 'Endpoint', 'Purpose'],
        ['`GET`', '`/api/v1/admin/commerce/orders`', 'Search, filter, and paginate through customer orders.'],
        ['`GET`', '`/api/v1/admin/commerce/orders/{id}`', 'Detailed order breakdown with line items and audit log.'],
        ['`GET`', '`/api/v1/admin/commerce/stock`', 'Overview of inventory levels across all catalog variants.'],
        ['`POST`', '`/api/v1/admin/commerce/stock`', 'Adjust physical stock count or trigger inventory replenishment.'],
        ['`POST`', '`/api/v1/admin/commerce/discount-codes`', 'Create percentage or fixed-amount promotional voucher codes.'],
        ['`POST`', '`/api/v1/admin/commerce/orders/{id}/shipment`', 'Mark an order as dispatched and attach tracking details.'],
      ),
    ),

    page(
      'payments-and-integrations',
      'Payments & Integrations',
      "Pluggable enterprise gateways: Hosted 3DS checkout, bank wire transfers, multi-carrier shipping, and fiscal invoicing.",
      h2('Payment Orchestration'),
      p("The core `commerce` module handles bank transfers, checkout state, and inventory holds. Commercial `hydro-modules` add-ons (`-tags hydromodules`) plug in regional card gateways (PayTR, iyzico), shipping carriers, and fiscal invoicing:"),
      ul(
        "**Hosted Card Gateways (`-tags hydromodules`):** 3D Secure card processing, installment matrices, and server-to-server HMAC-verified checkout callbacks at `/api/v1/commerce/payments/{provider}/callback`.",
        "**Async Provider Webhooks & Recurring Billing (`-tags hydromodules`):** Asynchronous payment status webhooks and tokenized subscription renewals at `/api/v1/payments/{provider}/webhook`.",
        "**Direct Bank Transfer (Wire / EFT, built-in):** Manual wire transfer with order reference matching. Operators confirm receipt in one click via `POST /api/v1/admin/commerce/orders/{id}/confirm-transfer`.",
      ),
      note("Basket totals are calculated in integer currency cents and assign any fractional penny remainder to the largest line item, ensuring third-party provider sums strictly match TotalCents without rounding discrepancies."),
      h2('Multi-Carrier Shipping Connectors'),
      p("The built-in logistics adapter connects to multi-carrier shipping APIs and parcel brokers:"),
      ul(
        "**Multi-carrier rate comparison:** Fetches real-time shipping quotes across connected couriers inside the admin order drawer.",
        "**One-click barcode PDF:** Automatically generates shipping barcode labels and tracking IDs upon order fulfillment.",
        "**Automated delivery webhooks:** Carrier webhook endpoints update order transit and delivery milestones in real time.",
      ),
      h2('Automated Fiscal & ERP Invoicing'),
      p("The accounting integration issues electronic invoices and syncs ledgers as transactions settle:"),
      ul(
        "**Automated invoice drafts:** Pushes validated customer tax IDs, line items, and tax rates directly to connected ERP systems.",
        "**Date & Ledger Standardization:** Invoices are pinned to the operational timezone so financial records remain audit-consistent.",
      ),
      h2('Messaging & Notifications (Enterprise `hydro-modules`)'),
      p("Commercial add-on modules (`-tags hydromodules`) extend HydroGo with regional Turkish SMS, IYS compliance, and WhatsApp Business delivery:"),
      ul(
        "**SMS (`iletimerkezi` / `netgsm`):** Transactional OTP/order notifications and commercial campaigns with fail-closed **IYS (`BIREYSEL` / `TACIR`)** consent gating.",
        "**WhatsApp (`whatsapp`):** Meta WhatsApp Cloud API delivery (text, templates, media) plus HMAC-SHA256 webhook signature verification.",
      ),
      h2('Commerce Reconcile CLI'),
      p("HydroGo includes a built-in consistency engine to detect stale unpaid reservations or missed webhooks:"),
      code('bash', `hydro commerce reconcile --hold 30m --stale-after 15m --limit 100 --json`),
      p("The reconciliation sweep also runs automatically in the background every 5 minutes, logging warnings if an order status is out of sync with payment providers."),
    ),
  ],
};
