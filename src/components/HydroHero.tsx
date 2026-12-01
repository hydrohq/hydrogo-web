import { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';

const INSTALL_CMD =
  'curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh';

export default function HydroHero() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section className="border-b border-[#e4e7ec] bg-white pt-10 pb-14 lg:pt-14 lg:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Asymmetric Editorial Top Row: Big headline left, summary + actions right */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#008cb0]">
              Go 1.27 · Single Binary · v0.7.3
            </p>
            <h1 className="mt-3 text-[clamp(2.5rem,5vw,4.15rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-[#0b1220]">
              Describe it in YAML.
              <br />
              Get the admin and the API.
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-1">
            <p className="text-[15.5px] leading-[1.6] text-[#525866]">
              SQLite WAL or PostgreSQL RLS, an embedded Svelte 5 admin studio, and a native MCP server compiled into one Go executable.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a href="/docs" className="pb-btn pb-btn-primary !h-10 !px-5 !text-sm">
                <span>Get Started</span>
                <span aria-hidden="true">→</span>
              </a>
              <a
                href="/demo/"
                target="_blank"
                rel="noopener noreferrer"
                className="pb-btn pb-btn-outline !h-10 !px-5 !text-sm"
              >
                <span>Live Demo</span>
                <ArrowUpRight className="h-4 w-4 text-[#667085]" />
              </a>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy install command"
              className="mt-3.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-[#e4e7ec] bg-[#f8fafc] px-3 py-2 text-left font-mono text-xs text-[#344054] transition-colors hover:border-[#cbd5e1] hover:bg-[#f1f5f9]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="select-none font-bold text-[#00add8]">$</span>
                <code className="truncate">{INSTALL_CMD}</code>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#525866]">
                {copied ? <Check className="h-3.5 w-3.5 text-[#00add8]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </span>
            </button>
          </div>
        </div>

        {/* Full max-w-6xl Widescreen Admin Studio Showcase */}
        <div className="mt-10 lg:mt-12">
          <div className="group relative overflow-hidden rounded-xl border border-black/10 bg-[#0b0d12] shadow-[0_24px_64px_-20px_rgba(11,18,32,0.2)]">
            <img
              src="/images/hydro-admin.webp"
              alt="HydroGo Embedded Svelte 5 Admin Studio"
              width="2000"
              height="1069"
              className="block h-auto w-full"
              loading="eager"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
              <a
                href="/demo/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1220] shadow-lg transition-colors hover:bg-zinc-100"
              >
                <span>Open Live Demo</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
