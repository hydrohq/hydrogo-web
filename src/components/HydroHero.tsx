import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const INSTALL_CMD =
  'curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh';

export default function HydroHero() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section className="border-b border-pb-alt1 bg-white pt-16 pb-20 lg:pt-24 lg:pb-28 dark:border-pb-dark-border dark:bg-pb-dark-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="heading-balance text-[clamp(2.65rem,5.8vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-pb-text dark:text-white">
            One Go binary.
            <br />
            The whole backend.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-pb-hint sm:text-[17px] dark:text-pb-dark-muted">
            YAML schemas, SQLite WAL, PostgreSQL RLS, or MySQL/MariaDB, an embedded Svelte 5 studio, native MCP, and signed auto-updates with 60s rollback.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/docs/getting-started/quick-start" className="pb-btn pb-btn-primary">
              Get Started
            </a>
            <a href="/docs" className="pb-btn pb-btn-outline">
              Read Documentation
            </a>
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy HydroGo install command"
              className="pressable inline-flex max-w-full cursor-pointer items-center gap-3 rounded-full border border-pb-alt1 bg-pb-base px-4 py-2 font-mono text-xs text-pb-text transition-colors hover:border-pb-alt2 dark:border-pb-dark-border dark:bg-pb-dark-bg dark:text-zinc-200"
            >
              <span className="select-none font-bold text-pb-goblue dark:text-pb-cyan" aria-hidden="true">
                $
              </span>
              <code className="truncate">{INSTALL_CMD}</code>
              <span className="inline-flex shrink-0 items-center text-pb-hint dark:text-pb-dark-muted">
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-pb-goblue dark:text-pb-cyan" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Install command copied to clipboard' : ''}
          </span>
        </div>

        <div className="mx-auto mt-14 max-w-5xl lg:mt-16">
          <div className="group relative overflow-hidden rounded-2xl bg-[#0b0e14] shadow-[0_32px_80px_-24px_rgba(11,18,32,0.24)] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.7)]">
            <img
              src="/images/hydro-admin.webp"
              alt="HydroGo v0.7.4 embedded Svelte 5 Admin Studio"
              width={2000}
              height={1069}
              className="block h-auto w-full"
              loading="eager"
              fetchPriority="high"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-[#090d14]/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
              <a
                href="/demo/"
                className="pressable inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1220] shadow-xl hover:bg-zinc-100"
              >
                <span>Open interactive sandbox</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
