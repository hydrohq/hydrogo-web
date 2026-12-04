import { useState } from 'react';
import { Check, Copy, Terminal, ShieldCheck, FolderTree } from 'lucide-react';

const CMD_INIT = 'hydro agents init';
const CMD_MCP_URL = 'hydro mcp config --url http://localhost:8080/api/v1/mcp';
const CMD_CLAUDE = 'claude mcp add hydrogo -- hydro mcp --config config.yaml';

export default function AgentWorkflowSection() {
  const [copiedCmd, setCopiedCmd] = useState<'init' | 'url' | 'claude' | null>(null);

  const handleCopy = async (kind: 'init' | 'url' | 'claude', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCmd(kind);
      setTimeout(() => setCopiedCmd(null), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section
      id="agents"
      className="border-b border-pb-alt1 bg-pb-base py-24 lg:py-28 dark:border-pb-dark-border dark:bg-pb-dark-bg"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <div className="ink-pill font-mono text-[11px] uppercase tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-pb-cyan" aria-hidden="true" />
            <span>Built for coding agents</span>
          </div>
          <h2 className="mt-3 heading-balance text-3xl font-semibold tracking-[-0.035em] text-pb-text sm:text-4xl dark:text-white">
            Native MCP, versioned skills, and deterministic guardrails.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-pb-hint sm:text-[15px] dark:text-pb-dark-muted">
            Every project scaffold ships instructions and structured tools so Google Antigravity, Claude Code, Cursor, and Codex inspect schemas, provision collections live, and verify security without guessing.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: 3 Engineering Pillars */}
          <div className="space-y-8 lg:col-span-6">
            <div className="flex gap-4">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#0284c7] dark:border-pb-dark-border dark:bg-pb-dark-surface dark:text-pb-cyan">
                <Terminal className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.015em] text-pb-text dark:text-white">
                  Native MCP Control Plane (stdio &amp; HTTP/SSE)
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
                  Both <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">stdio</code> and Streamable HTTP (<code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">/api/v1/mcp</code>) built in. Agents call{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">define_content_type</code> to run zero-downtime migrations and expose routes live, query or mutate records, and run{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">system_verify_audit</code>.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#0284c7] dark:border-pb-dark-border dark:bg-pb-dark-surface dark:text-pb-cyan">
                <FolderTree className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.015em] text-pb-text dark:text-white">
                  Auto-Scaffolded Instructions &amp; 5 Focused Skills
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">hydro new</code> and{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">hydro agents init</code> write{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">AGENTS.md</code>,{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">CLAUDE.md</code>,{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">.mcp.json</code>, and 5 focused{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">.agents/skills/</code> guides alongside{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">/llms.txt</code> &amp;{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">/llms-full.txt</code>.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-[#0284c7] dark:border-pb-dark-border dark:bg-pb-dark-surface dark:text-pb-cyan">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.015em] text-pb-text dark:text-white">
                  Validation, SDK Generation &amp; Audit Guardrails
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
                  Changes are verified locally with{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">hydro content-type validate</code>,{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">hydro sdk generate</code>,{' '}
                  <code className="font-mono text-[12.5px] text-pb-text dark:text-zinc-200">hydro generate tests</code> (Playwright RBAC checks), and SHA-256 hash-chained audit logs on every agent write.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Dark Workspace File Tree + Quick Commands */}
          <div className="ink-card overflow-hidden bg-[#090d14] text-[#e8eef5] lg:col-span-6">
            <div className="flex items-center justify-between border-b border-[#222d40] bg-[#101622] px-5 py-3.5">
              <span className="font-mono text-xs font-medium text-[#94a3b8]">
                workspace — hydro new my-app --preset saas
              </span>
              <a
                href="/docs/mcp/overview"
                className="font-mono text-xs font-medium text-[#00add8] hover:underline"
              >
                MCP &amp; Agent Docs →
              </a>
            </div>

            <pre className="overflow-x-auto px-5 py-5 font-mono text-[12.5px] leading-[1.65] text-[#cbd5e1]">
{`my-app/
├── AGENTS.md                 `}<span className="text-[#64748b]"># conventions, SQLite/Postgres/MySQL &amp; API rules</span>{`
├── CLAUDE.md                 `}<span className="text-[#64748b]"># @AGENTS.md</span>{`
├── .mcp.json                 `}<span className="text-[#64748b]"># hydro mcp --config config.yaml</span>{`
├── content-types/*.yaml      `}<span className="text-[#64748b]"># git-reviewable schemas + access_rules</span>{`
├── e2e/                      `}<span className="text-[#64748b]"># Playwright RBAC suite (hydro generate tests)</span>{`
└── .agents/
    └── skills/
        ├── `}<span className="text-[#38bdf8]">hydrogo-schemas/SKILL.md</span>{`
        ├── `}<span className="text-[#38bdf8]">hydrogo-api-and-sdk/SKILL.md</span>{`
        ├── `}<span className="text-[#38bdf8]">hydrogo-auth-and-security/SKILL.md</span>{`
        ├── `}<span className="text-[#38bdf8]">hydrogo-databases-and-deploy/SKILL.md</span>{`
        └── `}<span className="text-[#38bdf8]">hydrogo-mcp-and-testing/SKILL.md</span>
            </pre>

            <div className="space-y-2 border-t border-[#222d40] bg-[#101622] px-5 py-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#222d40] bg-[#090d14] px-3.5 py-2 font-mono text-xs">
                <div className="truncate">
                  <span className="mr-2 select-none text-[#00add8]">$</span>
                  <span className="text-[#e8eef5]">{CMD_INIT}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('init', CMD_INIT)}
                  aria-label="Copy hydro agents init command"
                  className="shrink-0 text-[#94a3b8] transition-colors hover:text-white"
                >
                  {copiedCmd === 'init' ? (
                    <Check className="h-3.5 w-3.5 text-[#00add8]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#222d40] bg-[#090d14] px-3.5 py-2 font-mono text-xs">
                <div className="truncate">
                  <span className="mr-2 select-none text-[#00add8]">$</span>
                  <span className="text-[#e8eef5]">{CMD_MCP_URL}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('url', CMD_MCP_URL)}
                  aria-label="Copy Antigravity Streamable HTTP MCP config command"
                  className="shrink-0 text-[#94a3b8] transition-colors hover:text-white"
                >
                  {copiedCmd === 'url' ? (
                    <Check className="h-3.5 w-3.5 text-[#00add8]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#222d40] bg-[#090d14] px-3.5 py-2 font-mono text-xs">
                <div className="truncate">
                  <span className="mr-2 select-none text-[#00add8]">$</span>
                  <span className="text-[#e8eef5]">{CMD_CLAUDE}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('claude', CMD_CLAUDE)}
                  aria-label="Copy Claude Code MCP command"
                  className="shrink-0 text-[#94a3b8] transition-colors hover:text-white"
                >
                  {copiedCmd === 'claude' ? (
                    <Check className="h-3.5 w-3.5 text-[#00add8]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
