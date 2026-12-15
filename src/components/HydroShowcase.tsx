import { useState, useMemo } from 'react';
import { motion, MotionConfig, AnimatePresence } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { highlightCode } from '../lib/highlight';
import 'prismjs/themes/prism-tomorrow.css';

interface Chapter {
  id: string;
  title: string;
  description: string;
  docHref: string;
  docLabel: string;
  filename: string;
  lang: string;
  code: string;
}

const CHAPTERS: Chapter[] = [
  {
    id: 'yaml',
    title: 'YAML to SQL & Studio',
    description:
      'Declare collections in plain YAML. HydroGo migrates SQLite WAL, PostgreSQL forced RLS, or MySQL/MariaDB, mounts the Svelte 5 editor, and serves cached REST + live SSE streams.',
    docHref: '/docs/content-types/overview',
    docLabel: 'Content types guide',
    filename: 'content-types/articles.yaml',
    lang: 'yaml',
    code: `id: articles
label: Article
title_field: title
public: true
revisions: true
fields:
  - {id: title,    label: Title,    kind: text,     required: true, searchable: true}
  - {id: slug,     label: Slug,     kind: text,     unique: true}
  - {id: summary,  label: Summary,  kind: textarea}
  - {id: body,     label: Body,     kind: richtext, localized: true}
  - {id: category, label: Category, kind: relation, to: categories}`,
  },
  {
    id: 'commerce',
    title: 'Headless Commerce Core',
    description:
      'Multi-currency catalog, variants, schema-driven product relations, atomic 15-minute stock holds, and a transactional webhook outbox — zero platform transaction fees.',
    docHref: '/docs/commerce/overview',
    docLabel: 'Commerce architecture',
    filename: 'content-types/products.yaml',
    lang: 'yaml',
    code: `id: products
label: Product
title_field: title
public: true
fields:
  - {id: title,      label: Title, kind: text,   required: true, searchable: true}
  - {id: sku,        label: SKU,   kind: text,   unique: true}
  - {id: price_cents, label: Price (cents), kind: number, required: true, min: 0}
  - id: related_products
    label: Related products
    kind: relation
    to: products
    many: true`,
  },
  {
    id: 'updates',
    title: 'Signed Auto-Updates & Rollback',
    description:
      'Ed25519-signed manifests, pre-upgrade SQLite WAL snapshots, opt-in 03:00–05:00 maintenance windows, and an automatic 60-second startup watchdog that restores .prev on failure.',
    docHref: '/docs/upgrading/upgrade-steps',
    docLabel: 'Upgrade & rollback docs',
    filename: 'terminal — hydro upgrade status',
    lang: 'bash',
    code: `$ hydro upgrade status --json
{
  "current_version": "0.10.0",
  "latest_version": "0.10.0",
  "edition": "core",
  "can_self_update": true,
  "auto_update_policy": "patch (03:00-05:00)",
  "rollback_watchdog": "60s -> restore .prev on failure"
}`,
  },
  {
    id: 'mcp',
    title: 'Native MCP & Transparent Telemetry',
    description:
      'Connect Claude Code, Cursor, or Codex via stdio or /api/v1/mcp with SHA-256 hash-chained audit logs. Telemetry is one anonymous install ping a day, on by default, off in one click.',
    docHref: '/docs/mcp/overview',
    docLabel: 'MCP agent setup',
    filename: '.cursor/mcp.json',
    lang: 'json',
    code: `{
  "mcpServers": {
    "hydrogo": {
      "command": "hydro",
      "args": ["mcp", "--config", "config.yaml"]
    }
  }
}

// Endpoint: GET/POST /api/v1/mcp
// Audit chain: hydro audit verify --config config.yaml`,
  },
];

export default function HydroShowcase() {
  const [activeId, setActiveId] = useState<string>(CHAPTERS[0].id);
  const [copied, setCopied] = useState(false);

  const current = CHAPTERS.find((c) => c.id === activeId) ?? CHAPTERS[0];
  const highlighted = useMemo(() => highlightCode(current.code, current.lang), [current.code, current.lang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="engine"
        className="border-b border-pb-alt1 bg-pb-bg py-24 lg:py-32 dark:border-pb-dark-border dark:bg-pb-dark-bg"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="ink-pill font-mono text-[11px] uppercase tracking-[0.14em] text-pb-text dark:text-pb-cyan">
            <span className="h-2 w-2 rounded-sm bg-[#38bdf8] border border-pb-text dark:border-none" aria-hidden="true" />
            <span>Code inspection</span>
          </div>
          <h2 className="mt-3 heading-balance max-w-xl text-3xl font-semibold tracking-[-0.035em] text-pb-text sm:text-4xl dark:text-white">
            Four capabilities, zero moving parts.
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-16">
            <div role="tablist" aria-label="HydroGo capabilities" className="space-y-2 lg:col-span-5">
              {CHAPTERS.map((chapter) => {
                const selected = chapter.id === current.id;
                return (
                  <div
                    key={chapter.id}
                    className={`border-l-2 py-3 pl-5 transition-colors ${
                      selected
                        ? 'border-pb-goblue dark:border-pb-cyan'
                        : 'border-pb-alt1 hover:border-pb-alt3 dark:border-pb-dark-border dark:hover:border-pb-dark-muted'
                    }`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveId(chapter.id);
                        setCopied(false);
                      }}
                      className={`w-full cursor-pointer text-left text-lg font-semibold tracking-[-0.02em] transition-colors ${
                        selected
                          ? 'text-pb-text dark:text-white'
                          : 'text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white'
                      }`}
                    >
                      {chapter.title}
                    </button>

                    {selected && (
                      <div className="mt-2.5 space-y-3">
                        <p className="text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
                          {chapter.description}
                        </p>
                        <a
                          href={chapter.docHref}
                          className="inline-block text-xs font-semibold text-pb-goblue hover:underline dark:text-pb-cyan"
                        >
                          {chapter.docLabel} →
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <div className="ink-card overflow-hidden bg-[#111113] p-6 text-zinc-100 sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <span className="font-mono text-xs text-zinc-400">{current.filename}</span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    aria-label={`Copy ${current.title} snippet`}
                    className="pressable inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#31c4ea]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-5 min-h-[260px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.pre
                      key={current.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-x-auto bg-transparent p-0 font-mono text-[13px] leading-[1.75] text-zinc-200"
                    >
                      <code
                        className={`language-${current.lang}`}
                        dangerouslySetInnerHTML={{ __html: highlighted }}
                      />
                    </motion.pre>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
