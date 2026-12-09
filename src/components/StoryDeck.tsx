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
  frameBgClass: string;
  reverse?: boolean;
}

const STORIES: StoryRow[] = [
  {
    num: '01',
    eyebrow: 'SCHEMA ON ARRIVAL',
    title: 'Every YAML schema builds your API and Studio automatically',
    description:
      'Declare collections, fields, validations, and relations once. HydroGo updates SQLite WAL, PostgreSQL forced RLS, or MySQL tables, mounts the Svelte 5 editor, and serves cached REST + live SSE streams.',
    bullets: [
      'Zero recompiles when models or locales evolve',
      'OpenAPI 3.1 contract + @hydrohq/client TypeScript SDK stay in sync',
      'Built-in visual page builder & block collections ready on day one',
    ],
    ctaLabel: 'See how schemas work',
    ctaHref: '/cms',
    image: '/images/art-story-schema.jpg',
    imageAlt: 'Isometric diagram of a YAML schema compiling into database cylinders, Studio UI, and REST endpoints',
    frameBgClass: 'bg-[#F0F9FF] dark:bg-[#18181B]',
  },
  {
    num: '02',
    eyebrow: 'ATOMIC COMMERCE',
    title: 'Products, variant matrices, and stock holds in the same binary',
    description:
      'No separate commerce plugin stack or second commerce service with its own admin. Manage SKUs, custom variant pricing overrides, promo codes, refunds, and concurrent stock reservations with 0% platform fees.',
    bullets: [
      '15-minute atomic inventory locks prevent ad-burst overselling',
      'Base-price fallback with explicit variant override indicators in Studio',
      'Production-hardened across 500+ variant SKUs and real payment gateways',
    ],
    ctaLabel: 'Explore Commerce Core',
    ctaHref: '/commerce',
    image: '/images/art-story-commerce.jpg',
    imageAlt: 'Isometric diagram showing product variant cubes passing through a lock shield into a verified order card',
    frameBgClass: 'bg-[#FAFAFA] dark:bg-[#18181B]',
    reverse: true,
  },
  {
    num: '03',
    eyebrow: 'SAFE SELF-UPDATES',
    title: 'Signed updates verify themselves and roll back in 60s',
    description:
      'No juggling 24 plugins at 3 a.m. HydroGo verifies Ed25519 release signatures and SHA-256 digests, runs migrations inside the new binary, and restores .prev automatically if readiness checks fail.',
    bullets: [
      'Pre-update SQLite snapshot & migration safety gate before restart',
      'Configurable maintenance windows (off / patch / minor)',
      'Update indicator right inside the Admin Studio sidebar',
    ],
    ctaLabel: 'How self-updates work',
    ctaHref: '/updates',
    image: '/images/art-story-updates.jpg',
    imageAlt: 'Isometric diagram showing an Ed25519 signed binary passing a health pulse check with a rollback rail',
    frameBgClass: 'bg-[#F0F9FF] dark:bg-[#18181B]',
  },
];

export default function StoryDeck() {
  return (
    <section className="border-b border-pb-alt1 bg-white py-20 lg:py-28 dark:border-pb-dark-border dark:bg-pb-dark-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="ink-pill font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-pb-cyan" aria-hidden="true" />
            <span>Follow a deploy</span>
          </div>
          <h2 className="mt-3 heading-balance text-3xl font-semibold tracking-[-0.04em] text-pb-text sm:text-[2.75rem] sm:leading-[1.06] dark:text-white">
            Three things running the second you boot HydroGo.
          </h2>
        </div>

        <div className="mt-16 space-y-16 lg:mt-20 lg:space-y-24">
          {STORIES.map((story) => (
            <div
              key={story.num}
              className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 lg:gap-14"
            >
              <div className={story.reverse ? 'md:col-span-6 md:order-2' : 'md:col-span-6'}>
                <div className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#0284c7] dark:text-pb-cyan">
                  {story.num} · {story.eyebrow}
                </div>
                <h3 className="mt-3 heading-balance text-2xl font-semibold tracking-[-0.03em] text-pb-text sm:text-[2rem] sm:leading-[1.12] dark:text-white">
                  {story.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-pb-hint sm:text-[15px] dark:text-zinc-300">
                  {story.description}
                </p>

                <ul className="mt-6 space-y-2.5 text-sm text-pb-text dark:text-zinc-200">
                  {story.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0284c7] dark:text-pb-cyan"
                        aria-hidden="true"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7">
                  <a
                    href={story.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284c7] transition-colors hover:text-[#0369a1] dark:text-pb-cyan"
                  >
                    <span>{story.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className={story.reverse ? 'md:col-span-6 md:order-1' : 'md:col-span-6'}>
                <div className={`overflow-hidden rounded-2xl border border-pb-alt1 p-3 sm:p-4 dark:border-pb-dark-border ${story.frameBgClass}`}>
                  <img
                    src={story.image}
                    alt={story.imageAlt}
                    width={1200}
                    height={900}
                    className="block h-auto w-full rounded-xl object-cover dark:opacity-95"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
