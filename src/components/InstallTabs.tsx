import { useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Bot, Check, Container, Copy, Terminal } from 'lucide-react';

type TabKey = 'binary' | 'docker' | 'agent';

interface InstallTab {
  key: TabKey;
  label: string;
  badge: string;
  prefix: string;
  command: string;
  caption: string;
}

const TABS: InstallTab[] = [
  {
    key: 'binary',
    label: 'Binary (10s)',
    badge: 'Zero config',
    prefix: '$',
    command: 'curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh && export PATH="$HOME/.local/bin:$PATH" && hydro serve',
    caption:
      'Downloads one static Go binary and boots SQLite WAL, embedded Svelte 5 Studio, REST API, and browser setup wizard.',
  },
  {
    key: 'docker',
    label: 'Docker / Postgres',
    badge: 'Production',
    prefix: '$',
    command:
      'docker run -p 8080:8080 -e HYDRO_DATABASE_DIALECT=postgres -e HYDRO_DATABASE_DSN="postgres://user:pass@host:5432/hydro" ghcr.io/hydrohq/hydrogo:latest serve',
    caption:
      'Connect PostgreSQL with forced Row-Level Security (RLS) or MySQL/MariaDB. Migrations run embedded on boot.',
  },
  {
    key: 'agent',
    label: 'Your agent',
    badge: 'MCP',
    prefix: '›',
    command:
      "Install HydroGo (https://hydrogo.dev), start it locally with 'hydro serve', wire MCP with 'hydro mcp config', and print the Admin Studio URL.",
    caption:
      'Paste into Claude Code, Cursor, or Google Antigravity to install, launch, and connect live schema tools over MCP.',
  },
];

export default function InstallTabs({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<TabKey>('binary');
  const [copiedKey, setCopiedKey] = useState<TabKey | null>(null);

  const current = TABS.find((t) => t.key === active) ?? TABS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.command);
      setCopiedKey(current.key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={compact ? 'mx-auto w-full max-w-2xl text-left' : 'mx-auto mt-8 w-full max-w-2xl text-left'}>
        <div
          role="tablist"
          aria-label="Choose installation method"
          className="mb-2.5 flex flex-wrap items-center justify-center gap-1.5 sm:justify-start"
        >
          {TABS.map((tab) => {
            const isSelected = tab.key === active;
            const Icon =
              tab.key === 'binary' ? Terminal : tab.key === 'docker' ? Container : Bot;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActive(tab.key)}
                className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'text-pb-text dark:text-white'
                    : 'text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId={compact ? 'install-pill-compact' : 'install-pill-hero'}
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-full border border-pb-alt2 bg-white shadow-xs dark:border-pb-cyan/50 dark:bg-pb-dark-surface dark:shadow-none"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </span>
              </button>
            );
          })}
          <span className="ml-auto hidden px-2 font-mono text-[11px] text-pb-hint sm:inline dark:text-pb-dark-muted">
            {current.badge}
          </span>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-pb-alt2 bg-white p-2 shadow-sm sm:flex-row sm:items-center sm:rounded-full sm:pl-4 dark:border-pb-dark-border dark:bg-pb-dark-surface dark:shadow-[0_14px_34px_-16px_rgba(0,0,0,0.7)]">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-1 font-mono text-[12px] text-pb-text sm:px-0 dark:text-zinc-200">
            <span
              className="select-none font-bold text-[#0284c7] dark:text-pb-cyan"
              aria-hidden="true"
            >
              {current.prefix}
            </span>
            <code className="truncate select-all">{current.command}</code>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${current.label} command`}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#0284c7] px-4 py-2 font-mono text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0369a1] active:scale-[0.98] sm:rounded-full dark:bg-[#0ea5e9] dark:text-[#06131c] dark:hover:bg-[#38bdf8]"
          >
            {copiedKey === current.key ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy command</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-2.5 px-1 text-center text-xs leading-relaxed text-pb-hint sm:text-left dark:text-pb-dark-muted">
          {current.caption}
        </p>

        <span className="sr-only" aria-live="polite">
          {copiedKey ? `${current.label} command copied to clipboard` : ''}
        </span>
      </div>
    </MotionConfig>
  );
}
