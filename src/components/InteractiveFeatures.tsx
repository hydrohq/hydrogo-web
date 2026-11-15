import React, { useState } from 'react';
import { Database, Sparkles, Layers, LayoutDashboard, Puzzle, Check, Copy } from 'lucide-react';

interface FeatureTab {
  id: string;
  title: string;
  desc: string;
  icon: React.ElementType;
  codeTitle: string;
  codeLang: string;
  code: string;
}

const FEATURE_TABS: FeatureTab[] = [
  {
    id: 'database',
    title: 'SQLite, Postgres, MySQL & Pluggable Adapters',
    desc: 'Embedded SQLite (WAL mode) out-of-the-box, or native PostgreSQL and MySQL/MariaDB. Pluggable Go database adapter interfaces allow connecting any custom SQL engine.',
    icon: Database,
    codeTitle: 'go • multi-dialect database configuration',
    codeLang: 'go',
    code: `// Multi-dialect engine: SQLite, PostgreSQL, MySQL or custom adapter
app := hydrogo.New(hydrogo.Config{
    // Auto-detects dialect from connection URI:
    // - "sqlite://data/app.db" (embedded, zero dependencies)
    // - "postgres://user:pass@host:5432/app"
    // - "mysql://user:pass@tcp(host:3306)/app"
    DatabaseURL: os.Getenv("DATABASE_URL"),
})

// Query records with identical high-performance Go DAO across all dialects
records, err := app.Dao().FindRecordsByFilter(
    "articles",
    "status = 'published'",
    "-created", // sort descending
    20,         // limit
    0,          // offset
)
if err != nil {
    return err
}

// Sub-millisecond query execution with zero deadlock risk`,
  },
  {
    id: 'mcp',
    title: 'Autonomous MCP Agent Layer',
    desc: 'Built-in Model Context Protocol server. AI agents (Claude, Cursor) query schemas and dispatch actions safely.',
    icon: Sparkles,
    codeTitle: 'json • MCP Tool Definition',
    codeLang: 'json',
    code: `{
  "name": "hydro_apply_campaign",
  "description": "Applies discount matrix to catalog with policy checks",
  "parameters": {
    "type": "object",
    "properties": {
      "collection": { "type": "string", "enum": ["products", "variants"] },
      "discount_percent": { "type": "number", "minimum": 1, "maximum": 50 },
      "campaign_code": { "type": "string" }
    },
    "required": ["collection", "discount_percent"]
  }
}`,
  },
  {
    id: 'content-types',
    title: 'Declarative YAML Content Types',
    desc: 'Model anything in one YAML file. HydroGo automatically derives storage, validations, admin forms, and REST API.',
    icon: Layers,
    codeTitle: 'yaml • content-types/products.yaml',
    codeLang: 'yaml',
    code: `name: products
label: Store Catalog Products
singular: product
fields:
  - name: title
    type: string
    required: true
    translatable: true
  - name: sku
    type: string
    unique: true
  - name: price_cents
    type: integer
    min: 0
  - name: gallery
    type: media
    max_files: 8
    allowed_types: [image/webp, image/jpeg]`,
  },
  {
    id: 'admin',
    title: 'Embedded Svelte Admin Panel',
    desc: 'Zero-config admin dashboard embedded directly in the binary at /admin. Manage schemas, records, media, and permissions with zero setup.',
    icon: LayoutDashboard,
    codeTitle: 'terminal • start HydroGo',
    codeLang: 'bash',
    code: `$ ./hydro serve --http="0.0.0.0:8090"

Server started at http://127.0.0.1:8090
➜ REST API:       http://127.0.0.1:8090/api/v1/
➜ Admin Panel:    http://127.0.0.1:8090/admin/
➜ MCP Endpoint:   http://127.0.0.1:8090/mcp (SSE / stdio)

Everything running from 1 single executable.`,
  },
  {
    id: 'modules',
    title: 'Extend with Go Framework & Plugins',
    desc: 'Use HydroGo as a standalone service or import it as a Go framework with custom hooks, routing, background jobs, and pluggable modules.',
    icon: Puzzle,
    codeTitle: 'go • main.go extension',
    codeLang: 'go',
    code: `package main

import (
    "github.com/hydrohq/hydrogo"
    "github.com/hydrohq/hydrogo/core"
)

func main() {
    app := hydrogo.New()

    // Register custom event hooks and API routes
    app.OnRecordBeforeCreate("articles").Add(func(e *core.RecordEvent) error {
        // Run validation or trigger AI auto-tagging
        return nil
    })

    app.Start()
}`,
  },
];

export function InteractiveFeatures() {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const active = FEATURE_TABS[activeTabIdx];

  const handleCopy = () => {
    navigator.clipboard.writeText(active.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Tab Buttons (PocketBase style) */}
      <div className="lg:col-span-5 space-y-2">
        {FEATURE_TABS.map((tab, idx) => {
          const Icon = tab.icon;
          const isCurrent = activeTabIdx === idx;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTabIdx(idx)}
              className={`w-full text-left p-4 rounded-xl border transition cursor-pointer flex items-start gap-3.5 ${
                isCurrent
                  ? 'bg-white border-[#00add8] shadow-md dark:bg-pb-dark-card dark:border-[#00add8]'
                  : 'bg-pb-base/50 border-pb-alt1 hover:bg-white hover:border-pb-alt2 dark:bg-pb-dark-bg dark:border-pb-dark-border dark:hover:bg-pb-dark-card'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                  isCurrent ? 'bg-[#00add8] text-white' : 'bg-pb-alt1 text-pb-hint dark:bg-pb-dark-border dark:text-pb-dark-muted'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <h4
                  className={`font-bold text-sm tracking-tight ${
                    isCurrent ? 'text-pb-text dark:text-white' : 'text-pb-hint dark:text-pb-dark-muted'
                  }`}
                >
                  {tab.title}
                </h4>
                <p className="mt-1 text-xs text-pb-hint leading-relaxed dark:text-pb-dark-muted line-clamp-2">
                  {tab.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Column: Code Frame (PocketBase style) */}
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-2xl border border-pb-alt2 bg-[#1b1f2b] text-zinc-100 shadow-xl dark:border-pb-dark-border">
          {/* Code Bar */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#161922] px-4 py-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </span>
              <span className="ml-2 font-semibold text-zinc-300">{active.codeTitle}</span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#00add8]" />
                  <span className="text-[11px] text-[#00add8]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="text-[11px]">Copy code</span>
                </>
              )}
            </button>
          </div>

          {/* Code Content */}
          <div className="overflow-x-auto p-5 text-xs font-mono leading-relaxed bg-[#1b1f2b] min-h-[340px]">
            <pre className="text-zinc-200">{active.code}</pre>
          </div>

          {/* Footer note */}
          <div className="border-t border-white/10 bg-[#161922] px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-zinc-400">
            <span>HydroGo Engine v1.24</span>
            <span className="text-[#00add8]">Sub-millisecond execution</span>
          </div>
        </div>
      </div>
    </div>
  );
}
