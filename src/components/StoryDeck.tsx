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
    image: '/images/art-story-schema.jpg',
    imageAlt: 'Isometric diagram of a YAML schema compiling into database cylinders, Studio UI, and REST endpoints',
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
    image: '/images/art-story-commerce.jpg',
    imageAlt: 'Isometric diagram showing product variant cubes passing through a lock shield into a verified order card',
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
    image: '/images/art-story-updates.jpg',
    imageAlt: 'Isometric diagram showing an Ed25519 signed binary passing a health pulse check with a rollback rail',
  },
];

export default function StoryDeck() {
  return (
    <section className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-20 lg:py-24 dark:border-[#26262A] dark:bg-[#111113]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="ink-pill">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" aria-hidden="true" />
            <span>Follow a deploy</span>
          </div>
          <h2 className="mt-4 heading-balance text-3xl font-semibold tracking-[-0.035em] text-[#18181B] sm:text-[2.35rem] sm:leading-[1.1] dark:text-white">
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
              <div className={story.reverse ? 'md:col-span-6 md:order-2' : 'md:col-span-6'} data-sc-in>
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0284c7] dark:text-[#38bdf8]">
                  {story.num} · {story.eyebrow}
                </div>
                <h3 className="mt-3 heading-balance text-2xl font-semibold tracking-[-0.03em] text-[#18181B] sm:text-[2rem] sm:leading-[1.12] dark:text-white">
                  {story.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#52525B] sm:text-[15px] dark:text-[#A1A1AA]">
                  {story.description}
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-[#18181B] dark:text-zinc-200">
                  {story.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7] dark:text-[#38bdf8]"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <a
                    href={story.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284c7] transition-colors hover:text-[#0369a1] dark:text-[#38bdf8]"
                  >
                    <span>{story.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className={story.reverse ? 'md:col-span-6 md:order-1' : 'md:col-span-6'}>
                <div
                  data-sc-reveal="up"
                  data-sc-reveal-at="0.05 0.42"
                  className="rounded-[22px] border border-[#E4E4E7] bg-white/90 p-2 shadow-[0_18px_42px_-24px_rgba(24,24,27,0.14)] dark:border-[#26262A] dark:bg-[#18181B]/80"
                >
                  <div className="overflow-hidden rounded-[14px] border border-black/[0.06] dark:border-white/10">
                    <img
                      src={story.image}
                      alt={story.imageAlt}
                      width={1200}
                      height={900}
                      className="block h-auto w-full dark:opacity-95"
                      loading="lazy"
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
