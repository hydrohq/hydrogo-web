export interface BlogSection {
  heading: string;
  paragraphs: string[];
  code?: string;
  codeLabel?: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: string;
  category: string;
  sections: BlogSection[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'running-production-commerce-single-go-binary',
    title: 'Running a multi-variant e-commerce store on a single Go binary',
    excerpt:
      'What actually breaks (and what disappears) when you replace PHP plugins, separate commerce servers, and Redis fleets with one Go binary + Postgres RLS.',
    date: 'December 2, 2026',
    readTime: '6 min read',
    author: 'HydroGo Engineering',
    category: 'Production Notes',
    sections: [
      {
        heading: 'Why we tested HydroGo against real money before marketing it',
        paragraphs: [
          'Most headless CMS projects look fast in synthetic hello-world benchmarks, then fall apart when an actual store combines 500+ variant SKUs, conditional shipping rules, payment gateway callbacks, and ad-burst checkout traffic.',
          'In production, we ran HydroGo in front of real orders on a Linux ARM64 instance paired with PostgreSQL 16 and a SvelteKit storefront. Instead of splitting CMS pages into one service and products into another, everything runs inside one static Go binary.',
        ],
      },
      {
        heading: 'Variant resolution without fragile ad-hoc overrides',
        paragraphs: [
          'Real catalogs rarely price every SKU independently. A single product often spans dozens of size and finish combinations, where default variants inherit base_price and only specific upgrades override it.',
          'We learned early that treating zero as an explicit override breaks pricing silently. HydroGo falls back cleanly to base_price whenever price_override is null or 0, and warns operators directly in the Product Editor if specific variants carry custom prices.',
        ],
        code: `# Declarative collection + commerce schema in one project
content-types/
  products.yaml
  variants.yaml
  categories.yaml
  return_requests.yaml`,
        codeLabel: 'Project layout',
      },
      {
        heading: 'Atomic inventory holds & lost-callback resilience',
        paragraphs: [
          'Ad traffic creates burst concurrency on the last unit of a SKU. Using atomic stock reservations with explicit hold windows ensures concurrent checkouts cannot oversell inventory while awaiting third-party 3DS/payment callbacks.',
          'Meanwhile, idle memory stays around 105 MB RSS for the entire backend including Admin Studio — freeing RAM for Postgres shared buffers on a single modest VM.',
        ],
      },
    ],
  },
  {
    slug: 'ed25519-signed-self-updates-with-auto-rollback',
    title: 'How Ed25519-signed self-updates with 60s auto-rollback work inside one binary',
    excerpt:
      'Self-updating a production CMS shouldn’t leave operators SSHing in at 3 a.m. A walkthrough of signature verification, pre-update migration guards, and readiness rollbacks.',
    date: 'December 2, 2026',
    readTime: '5 min read',
    author: 'HydroGo Engineering',
    category: 'Architecture',
    sections: [
      {
        heading: '1. Verify trust before writing a single byte',
        paragraphs: [
          'When HydroGo checks its update manifest, it verifies an Ed25519 cryptographic signature embedded in the release manifest against the binary’s pinned public key — then verifies the SHA-256 checksum of the platform binary before touching disk.',
          'No unsigned tarballs, no mutable "latest" script pulls, and strict upgrade path checks via min_upgrade_from.',
        ],
      },
      {
        heading: '2. Pre-update backup & child migration check',
        paragraphs: [
          'Before restarting the server process, HydroGo swaps the binary atomically (preserving the prior binary as .prev), takes a pre-update SQLite snapshot when applicable, and executes the new binary’s migrate subcommand while forwarding --config without duplicating secret DSN sources.',
          'If migrations exit non-zero for any reason, HydroGo immediately restores the .prev binary and returns a safe error instead of restarting into a half-migrated state.',
        ],
        code: `{
  "channel": "minor",
  "window_start_hour": 3,
  "window_end_hour": 5
}`,
        codeLabel: 'auto_update_policy.json',
      },
      {
        heading: '3. The 60-second readiness watchdog after restart',
        paragraphs: [
          'Once a pending_update.json marker is written and the server re-execs itself via syscall.Exec, a startup watchdog polls internal readiness checks for 60 seconds.',
          'Two consecutive healthy probes clear the marker and record last_outcome: "applied". If the new version fails to listen or stays unready past the deadline, the watchdog automatically rolls back to .prev and restarts cleanly.',
        ],
      },
    ],
  },
  {
    slug: 'zero-config-sqlite-to-postgres-rls',
    title: 'Zero-config SQLite in 10 seconds, forced PostgreSQL RLS when you scale',
    excerpt:
      'Why forcing Docker + PostgreSQL on every developer evaluation kills adoption — and how HydroGo keeps both SQLite simplicity and enterprise Postgres isolation in one schema layer.',
    date: 'December 1, 2026',
    readTime: '4 min read',
    author: 'HydroGo Engineering',
    category: 'Databases',
    sections: [
      {
        heading: 'First impression speed matters',
        paragraphs: [
          'If someone wants to evaluate a CMS on their laptop, requiring a 400 MB Postgres container and five environment variables just to open the login screen creates unnecessary friction.',
          'Running hydro serve in an empty folder boots SQLite in WAL mode, creates hydro_data/ and content-types/, starts Admin Studio, and guides you through a 3-step first-run setup wizard in under 10 seconds.',
        ],
        code: `# Laptop evaluation (10 seconds, zero dependencies)
hydro serve

# Production multi-tenant PostgreSQL
HYDRO_DATABASE_DIALECT=postgres \\
HYDRO_DATABASE_DSN="postgres://hydro_app:...@127.0.0.1:5432/hydro" \\
hydro serve --config config.yaml`,
        codeLabel: 'SQLite locally -> Postgres in production',
      },
      {
        heading: 'Graduating cleanly to forced Row-Level Security',
        paragraphs: [
          'When you move to PostgreSQL, HydroGo enforces non-superuser, NOBYPASSRLS database roles by default (`hydro doctor` verifies this explicitly) and isolates tenant queries inside transaction-scoped RLS policies.',
          'Your YAML content types, REST API contracts, and Admin Studio workflows remain identical across SQLite, PostgreSQL, and MySQL/MariaDB.',
        ],
      },
    ],
  },
];

export function getBlogPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}
