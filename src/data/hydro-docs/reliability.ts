import { type DocSection, page, p, h2, table, note } from './types';

export const reliability: DocSection = {
  id: 'reliability',
  title: 'Reliability',
  pages: [
    page(
      'engineering-guarantees',
      'Engineering guarantees',
      'How HydroGo keeps data correct when networks, processes and third parties misbehave: outbox, idempotency, retries, dead letters, tenant isolation and a tamper-evident audit log.',
      p("This page names the mechanisms HydroGo uses to stay correct under failure. Each row says what the mechanism does and where it lives, so you can check it in the code or the linked decision record."),
      h2('Consistency and delivery'),
      table(
        ['Mechanism', 'What it does'],
        ['**Transactional outbox**', 'Events such as `content.updated` and `site.updated`, and webhook deliveries, are written to the `outbox_events` table inside the same database transaction as the change. A worker delivers them afterwards, so a crash never leaves a change without its event (decision 0009).'],
        ['**Idempotent checkout**', 'A client-supplied idempotency key is bound to the cart that used it. Retrying the same checkout returns the same order; reusing the key for a different cart is rejected with a conflict.'],
        ['**Retries with exponential backoff**', 'The notification outbox doubles its delay after every failed attempt, starting at 1 second and capped at 1 hour by default. The mail transport retries with bounded exponential backoff too.'],
        ['**Leased jobs and dead letters**', 'Background jobs are claimed with a lease and then acknowledged, or returned with a retry time. Jobs that keep failing are set aside as dead letters for operator review and can be requeued from the admin.'],
        ['**Reconciliation**', '`hydro commerce reconcile`, and a background sweep that runs every five minutes, look for stale pending orders, payment notifications that arrived without flipping an order, and stock-reservation drift.'],
        ['**Stampede protection**', 'Concurrent public reads of the same content share one lookup instead of each hitting the database.'],
      ),
      h2('Isolation and integrity'),
      table(
        ['Mechanism', 'What it does'],
        ['**Tenant isolation**', 'Tenant filters in every query, backed on PostgreSQL by row-level security that is forced on the tenant tables and fails closed (decision 0032).'],
        ['**Tamper-evident audit log**', 'Every audit event is linked into a per-tenant hash chain (`prev_hash`, `chain_hash`). `hydro audit verify` recomputes the chains and exits non-zero when they do not add up; a head printed earlier can be used as an anchor to prove the chain was not truncated.'],
      ),
      h2('Architecture'),
      table(
        ['Mechanism', 'What it does'],
        ['**Single binary**', 'The server, the embedded Svelte admin and the static assets compile into one executable.'],
        ['**Database abstraction**', 'One data layer over SQLite, PostgreSQL and MySQL, with a migration per dialect.'],
        ['**Compile-time safety**', 'Written in Go: type errors are caught when the binary is built, not while it serves requests.'],
        ['**Provider interfaces and add-on modules**', 'Payment, shipping and invoicing sit behind small interfaces. Add-on modules plug in at build time and own their config sections through config extensions (decision 0036); core runs without them.'],
      ),
      h2('AI-native control plane'),
      p("`hydro mcp` serves the Model Context Protocol over stdio, and the HTTP/SSE endpoint exposes the same tools (`schema_list`, `schema_apply`, `content_query`, `content_mutate`). Tool calls run inside the caller's tenant scope and are recorded in the audit log. See the MCP guide."),
      h2('Performance benchmarks & test conditions'),
      p("Measured against a compiled `hydro` binary (`go build ./cmd/hydro`) running `hydro new --preset minimal` + `hydro migrate` + `hydro serve --dev` on **Apple M4 (macOS, Go 1.27.3 `darwin/arm64`)** backed by **SQLite WAL**, over `127.0.0.1` loopback with **10,000 requests at concurrency 50** (HTTP keep-alive, 100 warmup requests, `errors=0`):"),
      table(
        ['Endpoint / Metric', 'Throughput / Value', 'p50', 'p95', 'p99'],
        ['Cold start to `/healthz` 200', '`59 ms`', '-', '-', '-'],
        ['`GET /healthz`', '`21,705 req/s`', '`2.03 ms`', '`4.86 ms`', '`6.60 ms`'],
        ['`GET /api/v1/site/settings`', '`20,018 req/s`', '`2.23 ms`', '`5.11 ms`', '`6.78 ms`'],
        ['`GET /api/v1/pages?locale=en`', '`16,351 req/s`', '`2.73 ms`', '`6.31 ms`', '`8.28 ms`'],
        ['`GET /api/v1/site/themes`', '`7,569 req/s`', '`5.92 ms`', '`13.30 ms`', '`17.72 ms`'],
      ),
      note("Loopback read benchmarks isolate Go HTTP routing, middleware, JSON serialization, and SQLite WAL read overhead without WAN latency or TLS termination. Write-heavy workloads, large filtered PostgreSQL/MySQL datasets, and authenticated checkout flows should be benchmarked against your target database and network topology."),
      note("Some features in this list are available only with the add-on modules or Hydro Cloud (coming soon). The mechanisms above are part of the core."),
    ),
  ],
};
