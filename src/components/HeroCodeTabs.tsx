import React, { useState, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';
import { highlightCode } from '../lib/highlight';
import 'prismjs/themes/prism-tomorrow.css';

interface CodeTab {
  id: string;
  label: string;
  lang: string;
  filename: string;
  code: string;
}

const TABS: CodeTab[] = [
  {
    id: 'yaml',
    label: 'YAML Schema',
    lang: 'yaml',
    filename: 'content-types/posts.yaml',
    code: `id: posts
label: Blog Posts
public: true
drafts: true
revisions: true
realtime: true

fields:
  - { id: title, label: Title, kind: text, required: true, list: true, searchable: true }
  - { id: slug, label: Slug, kind: text, required: true }
  - { id: category, label: Category, kind: select, options: [engineering, release, guide], filterable: true }
  - { id: body, label: Body, kind: richtext }`,
  },
  {
    id: 'ts',
    label: 'TypeScript SDK',
    lang: 'typescript',
    filename: 'app/routes/blog.ts',
    code: `import { HydroClient } from '@hydrogo/client';

const hydro = new HydroClient('http://127.0.0.1:8080');

// Paginated, filtered read — live immediately on publish
const posts = await hydro.content('posts').list({
  filter: { category: 'engineering' },
  limit: 20,
});

// Real-time SSE subscription
const stop = hydro.content('posts').subscribe((event) => {
  console.log(event.action, event.record.id);
});`,
  },
  {
    id: 'mcp',
    label: 'AI Agent (MCP)',
    lang: 'json',
    filename: '.cursor/mcp.json',
    code: `{
  "mcpServers": {
    "hydrogo": {
      "command": "hydro",
      "args": ["mcp", "--config", "./config.yaml"]
    }
  }
}

// Available MCP tools:
// - schema_get          Inspect content types & fields
// - content_list        Filter and paginate records
// - content_create      Seed or publish structured records
// - system_verify_audit Verify SHA-256 audit hash chain`,
  },
];

export function HeroCodeTabs() {
  const [activeId, setActiveId] = useState<string>('yaml');
  const [copied, setCopied] = useState(false);

  const active = TABS.find((t) => t.id === activeId) || TABS[0];
  const highlighted = useMemo(() => highlightCode(active.code, active.lang), [active]);

  const handleCopy = () => {
    navigator.clipboard.writeText(active.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-pb-alt1 bg-[#141720] text-zinc-100 shadow-xl dark:border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0f1219] px-3 py-2">
        <div className="flex items-center gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveId(tab.id)}
              className={`rounded-lg px-3 py-1.5 font-mono text-xs transition cursor-pointer ${
                tab.id === active.id
                  ? 'bg-[#00add8] text-white font-semibold'
                  : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 pr-1">
          <span className="hidden sm:inline font-mono text-[11px] text-zinc-400">{active.filename}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[11px] text-zinc-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#00add8]" />
                <span className="text-[#00add8]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5 text-xs font-mono leading-relaxed">
        <pre className="m-0 bg-transparent p-0">
          <code
            className={`language-${active.lang}`}
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
      </div>
    </div>
  );
}
