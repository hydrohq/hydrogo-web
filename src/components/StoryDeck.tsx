import { ArrowRight, CheckCircle2 } from 'lucide-react';

interface StoryRow {
  num: string;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
  image: string;
  imageAlt: string;
  windowPath: string;
  reverse?: boolean;
}

const STORIES: StoryRow[] = [
  {
    num: '01',
    eyebrow: 'SCHEMA TO STUDIO',
    title: 'One YAML schema compiles into CMS, CRM, and ERP surfaces',
    description:
      'Declare collections, master-detail line items, exact decimal rollups, permissions, and workflows once. HydroGo updates SQLite WAL, PostgreSQL forced RLS, or MySQL tables and mounts lists, Kanban boards, calendars, and print previews automatically.',
    bullets: [
      'Master-detail lines, conversions: chains & declarative confirm:/require_text YAML UX',
      '13-language + RTL Studio, My Week hub, 4-tab CRM timeline & calendar swimlanes',
      'Server-enforced field permissions, search synonyms & dry-run CSV/XLSX imports',
    ],
    ctaLabel: 'See how schemas work',
    ctaHref: '/cms',
    image: '/images/studio-dashboard.webp',
    imageAlt: 'HydroGo Admin Studio dashboard compiling YAML schemas into live views',
    windowPath: '/admin/dashboard',
  },
  {
    num: '02',
    eyebrow: 'ATOMIC COMMERCE',
    title: 'Products, variant matrices, and ledgered stock in one binary',
    description:
      'No separate commerce plugin stack or second service with its own admin. Manage SKUs, custom variant pricing overrides, atomic delta stock adjustments, movement ledgers, and concurrent stock reservations with 0% platform fees.',
    bullets: [
      '15-minute atomic inventory locks + delta movement ledger & CAS stock counts',
      'Base-price fallback with explicit variant override indicators in Studio',
      'Exact decimal aggregates, print invoices & pluggable payment gateways',
    ],
    ctaLabel: 'Explore Commerce Core',
    ctaHref: '/commerce',
    image: '/images/studio-crm-spreadsheet.webp',
    imageAlt: 'HydroGo Admin Studio spreadsheet view for orders, stock, and line items',
    windowPath: '/admin/content/orders',
    reverse: true,
  },
  {
    num: '03',
    eyebrow: 'SOVEREIGN & AIR-GAPPED OPS',
    title: 'Signed updates, field encryption, and compliance out of the box',
    description:
      'Run across strict enterprise networks or single-VPS setups. HydroGo verifies Ed25519 release signatures across stable/beta/alpha tracks or internal file:// mirrors, enforces outbound egress firewalls, and generates live compliance reports.',
    bullets: [
      'Built-in hydro verify --live, confirmguard, 3,267-case route matrix & Go fuzzing',
      'AES-256-GCM encrypted fields, legal holds, DSAR bundles & CIDR/GeoIP fencing',
      'Pre-update DB snapshots, split-brain schema guards & 60s .prev auto-rollback',
    ],
    ctaLabel: 'How self-updates work',
    ctaHref: '/updates',
    image: '/images/studio-mcp-ai.webp',
    imageAlt: 'HydroGo Admin Studio MCP control plane and AI audit view',
    windowPath: '/admin/mcp',
  },
];

export default function StoryDeck() {
  return (
    <section className="border-b border-[#E4E6EC] bg-[#F8F9FB] py-20 lg:py-24 dark:border-[#25262C] dark:bg-[#121216]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="ink-pill">
            <span className="h-1.5 w-1.5 rounded-full bg-[#007699] dark:bg-[#38bdf8]" aria-hidden="true" />
            <span>Follow a deploy</span>
          </div>
          <h2 className="mt-4 heading-balance text-3xl font-semibold tracking-[-0.035em] text-[#141518] sm:text-[2.35rem] sm:leading-[1.1] dark:text-white">
            Three things running the second you boot HydroGo.
          </h2>
        </div>

        <div className="mt-16 space-y-16 lg:mt-20 lg:space-y-24">
          {STORIES.map((story) => (
            <div
              key={story.num}
              data-sc-act="flow"
              className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 lg:gap-14"
            >
              <div className={story.reverse ? 'md:col-span-5 md:order-2' : 'md:col-span-5'}>
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#007699] dark:text-[#38bdf8]">
                  {story.num} · {story.eyebrow}
                </div>
                <h3 className="mt-3 heading-balance text-2xl font-semibold tracking-[-0.03em] text-[#141518] sm:text-[2rem] sm:leading-[1.12] dark:text-white">
                  {story.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#525663] sm:text-[15px] dark:text-[#A1A1AA]">
                  {story.description}
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#141518] dark:text-zinc-200">
                  {story.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#007699] dark:text-[#38bdf8]"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <a
                    href={story.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007699] transition-colors hover:text-[#00617E] dark:text-[#38bdf8]"
                  >
                    <span>{story.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className={story.reverse ? 'md:col-span-7 md:order-1' : 'md:col-span-7'}>
                <div
                  className="rounded-[20px] border border-[#E4E6EC] bg-white p-1.5 shadow-[0_18px_42px_-24px_rgba(20,21,24,0.16)] dark:border-[#25262C] dark:bg-[#18181D]"
                >
                  <div className="overflow-hidden rounded-[14px] border border-black/[0.06] bg-white dark:border-white/10 dark:bg-[#0B0B0E]">
                    <div className="flex items-center justify-between border-b border-[#E4E6EC] bg-[#F8F9FB] px-3.5 py-2 dark:border-[#25262C] dark:bg-[#121216]">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-2 w-2 rounded-full bg-[#D4D8E1] dark:bg-[#32333D]" />
                        <span className="h-2 w-2 rounded-full bg-[#D4D8E1] dark:bg-[#32333D]" />
                        <span className="h-2 w-2 rounded-full bg-[#D4D8E1] dark:bg-[#32333D]" />
                      </div>
                      <span className="font-mono text-[11px] text-[#525663] dark:text-[#A1A1AA]">
                        {story.windowPath}
                      </span>
                      <span className="w-8" aria-hidden="true" />
                    </div>
                    <img
                      src={story.image}
                      alt={story.imageAlt}
                      width={2000}
                      height={1069}
                      className="block h-auto w-full dark:opacity-95"
                      loading="eager"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
