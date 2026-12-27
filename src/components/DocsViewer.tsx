import React, { useState, useMemo, useEffect, memo } from 'react';
import {
  Search,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
  Menu,
  X,
  FileText,
  Code,
  Shield,
  Server,
  Layers,
  Settings,
  Terminal,
  Globe,
  RefreshCw,
  FolderGit2,
  ShoppingCart,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { sections, flatPages } from '../data/hydro-docs';
import type { Block, CodeSample } from '../data/hydro-docs/types';
import { parseInline } from '../data/hydro-docs/inline';
import { highlightCode } from '../lib/highlight';
import 'prismjs/themes/prism-tomorrow.css';

const SECTION_ICONS: Record<string, React.ElementType> = {
  introduction: BookOpen,
  'getting-started': Terminal,
  configuration: Settings,
  'content-types': Layers,
  commerce: ShoppingCart,
  integrations: Layers,
  'rest-api': Code,
  'admin-guide': FileText,
  frontends: Globe,
  'multi-language': Globe,
  mcp: Sparkles,
  security: Shield,
  reliability: Shield,
  deployment: Server,
  upgrading: RefreshCw,
  reference: FolderGit2,
};

// Renamed pages: old id -> current id, so existing links keep working.
const PAGE_ALIASES: Record<string, string> = { 'sveltekit-starter': 'ssr-frontends' };

function parseDocTarget(href?: string): { secId: string; pageId: string; headingId?: string } | null {
  if (!href) return null;
  const isDoc =
    href.startsWith('#/docs/') ||
    href.startsWith('doc:') ||
    href.startsWith('#') ||
    href.startsWith('/docs#');

  if (!isDoc) return null;

  const [pathAndPage, headingId] = href
    .replace(/^#\/docs\//, '')
    .replace(/^doc:/, '')
    .replace(/^#\/?/, '')
    .replace(/^docs\//, '')
    .replace(/^\/docs#\/?/, '')
    .split('#');

  const parts = pathAndPage.split('/').filter(Boolean);
  if (parts.length === 0) return null;

  if (parts.length >= 2) {
    const secCandidate = parts[0];
    const pageCandidate = PAGE_ALIASES[parts[1]] ?? parts[1];
    const sectionMatch = sections.find((s) => s.id === secCandidate);
    if (sectionMatch) {
      const pageMatch = sectionMatch.pages.find((p) => p.id === pageCandidate);
      return {
        secId: secCandidate,
        pageId: pageMatch ? pageMatch.id : sectionMatch.pages[0]?.id || '',
        headingId,
      };
    }
  }

  const targetId = parts[0];
  const sectionMatch = sections.find((s) => s.id === targetId);
  if (sectionMatch && sectionMatch.pages[0]) {
    return {
      secId: sectionMatch.id,
      pageId: sectionMatch.pages[0].id,
      headingId,
    };
  }

  const flatMatch = flatPages.find((f) => f.page.id === targetId);
  if (flatMatch) {
    return {
      secId: flatMatch.section.id,
      pageId: flatMatch.page.id,
      headingId,
    };
  }

  return null;
}

function docHref(secId: string, pageId: string, headingId?: string): string {
  return headingId ? `/docs/${secId}/${pageId}#${headingId}` : `/docs/${secId}/${pageId}`;
}

function scrollToTop() {
  if (typeof window === 'undefined') return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

const InlineRenderer = memo(function InlineRenderer({
  text,
  onNavigate,
}: {
  text: string;
  onNavigate: (secId: string, pageId: string, headingId?: string) => void;
}) {
  const segments = useMemo(() => parseInline(text), [text]);

  return (
    <>
      {segments.map((seg, i) => {
        if (seg.kind === 'code') {
          return (
            <code key={i} className="rounded bg-pb-base border border-pb-alt1 px-1.5 py-0.5 font-mono text-[13px] text-pb-text dark:bg-pb-dark-card dark:border-pb-dark-border dark:text-zinc-200">
              {seg.text}
            </code>
          );
        }
        if (seg.kind === 'bold') {
          return (
            <strong key={i} className="font-semibold text-pb-text dark:text-white">
              {seg.text}
            </strong>
          );
        }
        if (seg.kind === 'link') {
          const target = parseDocTarget(seg.href);
          if (target) {
            return (
              <a
                key={i}
                href={docHref(target.secId, target.pageId, target.headingId)}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(target.secId, target.pageId, target.headingId);
                }}
                className="font-medium text-pb-goblue underline decoration-pb-goblue/40 underline-offset-2 hover:decoration-pb-goblue"
              >
                {seg.text}
              </a>
            );
          }
          return (
            <a
              key={i}
              href={seg.href}
              target={seg.external ? '_blank' : undefined}
              rel={seg.external ? 'noreferrer' : undefined}
              className="inline-flex items-center gap-0.5 font-medium text-pb-goblue underline decoration-pb-goblue/40 underline-offset-2 hover:decoration-pb-goblue"
            >
              <span>{seg.text}</span>
              {seg.external && <ExternalLink className="h-3 w-3 inline" />}
            </a>
          );
        }
        return <span key={i}>{seg.text}</span>;
      })}
    </>
  );
});

const CodeBlockRenderer = memo(function CodeBlockRenderer({
  code,
  lang,
  title,
}: {
  code: string;
  lang: string;
  title?: string;
}) {
  const [copied, setCopied] = useState(false);
  const highlighted = useMemo(() => highlightCode(code, lang), [code, lang]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="surface-card group relative my-4 overflow-hidden border-[#26262A] bg-[#111113] text-zinc-100">
      <div className="flex items-center justify-between border-b border-[#26262A] bg-[#09090B] px-4 py-2 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="font-semibold text-zinc-300">{title || lang.toUpperCase()}</span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-zinc-400 transition hover:bg-white/10 hover:text-white cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#38bdf8]" />
              <span className="text-[11px] text-[#38bdf8]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span className="text-[11px]">Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 text-xs font-mono leading-relaxed">
        <pre className="m-0 bg-transparent p-0">
          <code className={`language-${lang}`} dangerouslySetInnerHTML={{ __html: highlighted }} />
        </pre>
      </div>
    </div>
  );
});

const TabsRenderer = memo(function TabsRenderer({ tabs }: { tabs: CodeSample[] }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const activeTab = tabs[selectedIdx] || tabs[0];
  const highlighted = useMemo(
    () => (activeTab ? highlightCode(activeTab.code, activeTab.lang) : ''),
    [activeTab]
  );

  return (
    <div className="surface-card my-5 overflow-hidden border-[#26262A] bg-[#111113] text-zinc-100">
      <div className="flex overflow-x-auto border-b border-[#26262A] bg-[#09090B] px-2 py-1.5 gap-1">
        {tabs.map((tab, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs transition cursor-pointer ${
              selectedIdx === idx
                ? 'bg-pb-goblue text-white font-semibold'
                : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {activeTab && (
        <div className="overflow-x-auto p-4 text-xs font-mono leading-relaxed">
          <pre className="m-0 bg-transparent p-0">
            <code className={`language-${activeTab.lang}`} dangerouslySetInnerHTML={{ __html: highlighted }} />
          </pre>
        </div>
      )}
    </div>
  );
});

const BlockRenderer = memo(function BlockRenderer({
  block,
  onNavigate,
}: {
  block: Block;
  onNavigate: (secId: string, pageId: string, headingId?: string) => void;
}) {
  switch (block.type) {
    case 'p':
      return (
        <p className="my-3 text-sm leading-relaxed text-pb-text dark:text-zinc-300">
          <InlineRenderer text={block.text} onNavigate={onNavigate} />
        </p>
      );
    case 'h2':
      return (
        <h2 id={block.id} className="mt-8 mb-3 scroll-mt-24 text-xl font-bold tracking-tight text-pb-text dark:text-white">
          <InlineRenderer text={block.text} onNavigate={onNavigate} />
        </h2>
      );
    case 'h3':
      return (
        <h3 id={block.id} className="mt-6 mb-2 scroll-mt-24 text-base font-semibold text-pb-text dark:text-zinc-100">
          <InlineRenderer text={block.text} onNavigate={onNavigate} />
        </h3>
      );
    case 'code':
      return <CodeBlockRenderer code={block.code} lang={block.lang} title={block.title} />;
    case 'tabs':
      return <TabsRenderer tabs={block.tabs} />;
    case 'callout': {
      const styles = {
        note: 'surface-card text-pb-text dark:text-zinc-200',
        tip: 'surface-card border-l-4 border-l-[#0284c7] bg-[#F0F9FF]/60 text-pb-text dark:border-l-[#38bdf8] dark:bg-[#111113] dark:text-zinc-200',
        warning: 'surface-card border-l-4 border-l-amber-500 bg-amber-50/50 text-pb-text dark:border-l-amber-400 dark:bg-[#111113] dark:text-zinc-200',
      }[block.kind];

      return (
        <div className={`my-4 p-4 text-xs sm:text-sm leading-relaxed ${styles}`}>
          {block.title && <div className="mb-1 font-semibold text-pb-text dark:text-white">{block.title}</div>}
          <div>
            <InlineRenderer text={block.text} onNavigate={onNavigate} />
          </div>
        </div>
      );
    }
    case 'table':
      return (
        <div className="ink-card-sm my-5 overflow-x-auto bg-white dark:bg-pb-dark-card">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-pb-alt1 bg-pb-base dark:border-pb-dark-border dark:bg-white/5">
              <tr>
                {block.head.map((th, i) => (
                  <th key={i} className="px-4 py-3 font-semibold text-pb-text dark:text-white">
                    {th}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-pb-alt1 dark:divide-white/5">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-pb-base/50 dark:hover:bg-white/5">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 text-pb-hint dark:text-zinc-300">
                      <InlineRenderer text={cell} onNavigate={onNavigate} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'list':
      if (block.ordered) {
        return (
          <ol className="my-3 list-decimal space-y-1.5 pl-6 text-sm text-pb-text dark:text-zinc-300">
            {block.items.map((item, i) => (
              <li key={i}>
                <InlineRenderer text={item} onNavigate={onNavigate} />
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ul className="my-3 list-disc space-y-1.5 pl-6 text-sm text-pb-text dark:text-zinc-300">
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineRenderer text={item} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      );
    case 'cards':
      return (
        <div className="my-5 grid gap-3 sm:grid-cols-2">
          {block.items.map((card, i) => {
            const target = parseDocTarget(card.href);
            if (target) {
              return (
                <a
                  key={i}
                  href={docHref(target.secId, target.pageId, target.headingId)}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(target.secId, target.pageId, target.headingId);
                  }}
                  className="ink-card-sm ink-card-hover bg-white dark:bg-pb-dark-surface p-4 text-left cursor-pointer group"
                >
                  <div className="font-semibold text-sm text-pb-text dark:text-white group-hover:text-pb-goblue transition-colors">
                    {card.title}
                  </div>
                  <p className="mt-1 text-xs text-pb-hint dark:text-pb-dark-muted leading-relaxed">
                    {card.text}
                  </p>
                </a>
              );
            }
            return (
              <a
                key={i}
                href={card.href}
                target={card.href.startsWith('http') ? '_blank' : undefined}
                rel={card.href.startsWith('http') ? 'noreferrer' : undefined}
                className="ink-card-sm ink-card-hover bg-white dark:bg-pb-dark-surface p-4 group"
              >
                <div className="font-semibold text-sm text-pb-text dark:text-white group-hover:text-pb-goblue transition-colors flex items-center justify-between">
                  <span>{card.title}</span>
                  <ChevronRight className="h-4 w-4 text-pb-hint group-hover:translate-x-0.5 transition-transform" />
                </div>
                <p className="mt-1 text-xs text-pb-hint dark:text-pb-dark-muted leading-relaxed">
                  {card.text}
                </p>
              </a>
            );
          })}
        </div>
      );
    case 'diagram':
      if (block.name === 'publish-flow') {
        return (
          <div className="ink-card-sm my-6 bg-white p-5 sm:p-6 dark:bg-pb-dark-card">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-pb-goblue">
                Zero-Build Publish Flow
              </span>
              <span className="font-mono text-[11px] text-pb-hint dark:text-pb-dark-muted">
                Sub-10ms live propagation
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              {[
                { step: '01', title: 'Editor Publishes', desc: 'Save or Publish in /admin Svelte 5 Studio' },
                { step: '02', title: 'Single Transaction', desc: 'Content + Outbox event + SHA-256 audit row' },
                { step: '03', title: 'Cache & SSE Bus', desc: 'ETag invalidated; SSE subscribers notified' },
                { step: '04', title: 'Live Everywhere', desc: 'Frontends read /api/v1 with zero SSG rebuild' },
              ].map((item, idx) => (
                <div
                  key={item.step}
                  className="relative rounded-xl border border-pb-alt1 bg-pb-base/60 p-3.5 dark:border-white/10 dark:bg-[#11141c]"
                >
                  <div className="font-mono text-[10px] font-bold text-pb-goblue">STEP {item.step}</div>
                  <div className="mt-1 text-xs font-bold text-pb-text dark:text-white">{item.title}</div>
                  <div className="mt-1 text-[11px] leading-relaxed text-pb-hint dark:text-zinc-400">{item.desc}</div>
                  {idx < 3 && (
                    <span className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 z-10 font-mono text-xs font-bold text-pb-goblue">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      }

      return (
        <div className="ink-card-sm my-6 bg-white p-5 sm:p-6 dark:bg-pb-dark-card">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-pb-goblue">
              HydroGo Single-Binary Architecture
            </span>
            <span className="font-mono text-[11px] text-pb-hint dark:text-pb-dark-muted">
              cmd/hydro → internal/* + modules/*
            </span>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-pb-alt1 bg-pb-base/70 p-3 dark:border-white/10 dark:bg-[#11141c]">
                <div className="font-mono text-[10px] font-bold uppercase text-pb-goblue">Admin UI</div>
                <div className="mt-0.5 text-xs font-bold text-pb-text dark:text-white">Embedded Svelte 5 SPA</div>
                <div className="mt-0.5 text-[11px] text-pb-hint dark:text-zinc-400">Compiled via //go:embed into /admin</div>
              </div>
              <div className="rounded-xl border border-pb-alt1 bg-pb-base/70 p-3 dark:border-white/10 dark:bg-[#11141c]">
                <div className="font-mono text-[10px] font-bold uppercase text-pb-goblue">HTTP & Realtime</div>
                <div className="mt-0.5 text-xs font-bold text-pb-text dark:text-white">Stdlib Router + SSE Bus</div>
                <div className="mt-0.5 text-[11px] text-pb-hint dark:text-zinc-400">REST /api/v1, OpenAPI, ETag, Rate Limit</div>
              </div>
              <div className="rounded-xl border border-pb-alt1 bg-pb-base/70 p-3 dark:border-white/10 dark:bg-[#11141c]">
                <div className="font-mono text-[10px] font-bold uppercase text-pb-goblue">AI Control Plane</div>
                <div className="mt-0.5 text-xs font-bold text-pb-text dark:text-white">Native MCP Server</div>
                <div className="mt-0.5 text-[11px] text-pb-hint dark:text-zinc-400">hydro mcp stdio for Cursor & Claude</div>
              </div>
            </div>

            <div className="text-center font-mono text-xs text-pb-goblue">↓</div>

            <div className="rounded-xl border border-pb-goblue/30 bg-pb-goblue/5 p-3.5 dark:border-pb-goblue/25 dark:bg-pb-goblue/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-pb-text dark:text-white">
                  Core Engine, Collections & Domain Modules
                </span>
                <span className="font-mono text-[10px] text-pb-goblue">
                  Singleflight • Transactional Outbox • SHA-256 Audit
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[11px]">
                {['collections (YAML)', 'pages', 'news', 'members', 'commerce', 'media', 'auth/RLS'].map((mod) => (
                  <span
                    key={mod}
                    className="rounded-md border border-pb-alt1 bg-white px-2 py-0.5 text-pb-text dark:border-white/10 dark:bg-[#11141c] dark:text-zinc-200"
                  >
                    {mod}
                  </span>
                ))}
              </div>
            </div>

            <div className="text-center font-mono text-xs text-pb-goblue">↓</div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { name: 'SQLite WAL', sub: 'Zero-dep default' },
                { name: 'PostgreSQL', sub: 'Forced RLS multi-tenant' },
                { name: 'MySQL / MariaDB', sub: 'Full dialect parity' },
                { name: 'Redis (Optional)', sub: 'Cluster SSE pub/sub' },
              ].map((db) => (
                <div
                  key={db.name}
                  className="rounded-xl border border-pb-alt1 bg-pb-base/70 p-2.5 text-center dark:border-white/10 dark:bg-[#11141c]"
                >
                  <div className="text-xs font-bold text-pb-text dark:text-white">{db.name}</div>
                  <div className="text-[10px] text-pb-hint dark:text-zinc-400">{db.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    default:
      return null;
  }
});

export function DocsViewer({
  initialSectionId = 'introduction',
  initialPageId = 'what-is-hydrogo',
}: {
  initialSectionId?: string;
  initialPageId?: string;
}) {
  const [selectedSectionId, setSelectedSectionId] = useState<string>(initialSectionId);
  const [selectedPageId, setSelectedPageId] = useState<string>(initialPageId);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const syncFromLocation = () => {
      const pathname = window.location.pathname.replace(/\/+$/, '');
      if (pathname.startsWith('/docs/')) {
        const parts = pathname.slice('/docs/'.length).split('/').filter(Boolean);
        if (parts.length >= 2) {
          const secMatch = sections.find((s) => s.id === parts[0]);
          const pageMatch = secMatch?.pages.find((p) => p.id === (PAGE_ALIASES[parts[1]] ?? parts[1]));
          if (secMatch && pageMatch) {
            setSelectedSectionId(secMatch.id);
            setSelectedPageId(pageMatch.id);
            return;
          }
        }
      }

      const rawHash = window.location.hash;
      if (!rawHash || rawHash === '#') return;

      const target = parseDocTarget(rawHash);
      if (target) {
        setSelectedSectionId(target.secId);
        setSelectedPageId(target.pageId);
        if (target.headingId) {
          setTimeout(() => {
            const el = document.getElementById(target.headingId!);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            else scrollToTop();
          }, 40);
        } else {
          scrollToTop();
        }
      }
    };

    syncFromLocation();
    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  const activeFlat = useMemo(() => {
    return (
      flatPages.find((f) => f.section.id === selectedSectionId && f.page.id === selectedPageId) || flatPages[0]
    );
  }, [selectedSectionId, selectedPageId]);

  const currentIndex = activeFlat ? activeFlat.index : 0;
  const prevFlat = flatPages[currentIndex - 1];
  const nextFlat = flatPages[currentIndex + 1];

  const handleNavigate = (secId: string, pageId: string, headingId?: string) => {
    setSelectedSectionId(secId);
    setSelectedPageId(pageId);
    setMobileMenuOpen(false);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', docHref(secId, pageId, headingId));
    }
    if (headingId) {
      setTimeout(() => {
        const el = document.getElementById(headingId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else scrollToTop();
      }, 40);
    } else {
      scrollToTop();
    }
  };

  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) return sections;
    const q = searchQuery.toLowerCase();
    return sections
      .map((sec) => {
        const matchingPages = sec.pages.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.blocks.some((b) => 'text' in b && typeof b.text === 'string' && b.text.toLowerCase().includes(q))
        );
        return {
          ...sec,
          pages: matchingPages,
        };
      })
      .filter((sec) => sec.pages.length > 0);
  }, [searchQuery]);

  const sidebarContent = (
    <>
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-pb-hint" />
        <input
          type="text"
          placeholder="Search documentation..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-full border border-[#E4E6EC] bg-[#F8F9FB] pl-9 pr-3.5 py-2 text-xs text-pb-text focus:border-[#007699] focus:bg-white focus:outline-none dark:border-[#25262C] dark:bg-[#121216] dark:text-white dark:focus:border-[#38bdf8]"
        />
      </div>

      <div className="space-y-6 text-xs pr-2">
        {filteredSections.map((sec) => {
          const Icon = SECTION_ICONS[sec.id] || BookOpen;
          const isSecActive = sec.id === selectedSectionId;
          return (
            <div key={sec.id}>
              <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wider text-pb-hint dark:text-pb-dark-muted mb-2">
                <Icon className="h-3.5 w-3.5 text-pb-goblue dark:text-pb-cyan" />
                <span>{sec.title}</span>
              </div>
              <ul className="space-y-1 pl-5 border-l border-pb-alt1 dark:border-pb-dark-border">
                {sec.pages.map((p) => {
                  const isPageActive = isSecActive && p.id === selectedPageId;
                  return (
                    <li key={p.id}>
                      <a
                        href={docHref(sec.id, p.id)}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigate(sec.id, p.id);
                        }}
                        className={`block w-full text-left py-1.5 px-2.5 rounded-lg transition cursor-pointer text-xs ${
                          isPageActive
                            ? 'bg-[#EBF7FB] border border-[#BCE7F5] font-semibold text-[#007699] dark:bg-[#18181D] dark:border-[#25262C] dark:text-[#38bdf8]'
                            : 'text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white'
                        }`}
                      >
                        {p.title}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-pb-alt1 pb-4 dark:border-pb-dark-border">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close documentation menu' : 'Open documentation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="docs-mobile-drawer"
            className="pressable lg:hidden flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-pb-alt1 text-pb-hint hover:bg-pb-base hover:text-pb-text dark:border-pb-dark-border dark:text-pb-dark-muted dark:hover:bg-pb-dark-elevated dark:hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <a href="/" className="inline-flex items-center gap-1.5 text-xs text-pb-hint hover:text-pb-text dark:hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to HydroGo</span>
          </a>
          <span className="h-4 w-px bg-pb-alt1 dark:bg-pb-dark-border hidden sm:inline" />
          <span className="font-bold text-sm text-pb-text dark:text-white hidden sm:inline">HydroGo Documentation</span>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-pb-alt1 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-pb-hint transition-colors hover:border-sky-300 hover:text-[#0369a1] dark:border-pb-dark-border dark:bg-pb-dark-card dark:text-pb-dark-muted dark:hover:text-pb-cyan"
          >
            <Sparkles className="h-3 w-3 text-[#0284c7] dark:text-pb-cyan" />
            <span>llms.txt</span>
          </a>
          <a
            href="/llms-full.txt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-pb-alt1 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-pb-hint transition-colors hover:border-sky-300 hover:text-[#0369a1] dark:border-pb-dark-border dark:bg-pb-dark-card dark:text-pb-dark-muted dark:hover:text-pb-cyan"
          >
            <span>llms-full.txt</span>
          </a>
        </div>
      </div>

      {/* Animated mobile docs drawer (left edge) */}
      <div
        id="docs-mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Documentation menu"
        aria-hidden={!mobileMenuOpen}
        data-open={mobileMenuOpen ? 'true' : 'false'}
        className="docs-drawer fixed inset-0 z-[100] lg:hidden"
      >
        <div
          className="docs-drawer-backdrop fixed inset-0 cursor-pointer bg-black/45 backdrop-blur-[2px]"
          onClick={() => setMobileMenuOpen(false)}
        />
        <aside className="docs-drawer-panel fixed inset-y-0 left-0 z-[101] w-80 max-w-[86vw] overflow-y-auto border-r border-pb-alt1 bg-white p-5 shadow-2xl dark:border-pb-dark-border dark:bg-pb-dark-surface">
          <div className="mb-4 flex items-center justify-between border-b border-pb-alt1 pb-3.5 dark:border-pb-dark-border">
            <span className="text-sm font-semibold text-pb-text dark:text-white">Documentation</span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close documentation menu"
              className="pressable cursor-pointer rounded-lg p-1.5 text-pb-hint hover:bg-pb-base hover:text-pb-text dark:text-pb-dark-muted dark:hover:bg-pb-dark-elevated dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {sidebarContent}
        </aside>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{sidebarContent}</aside>

        <article className="lg:col-span-9 min-w-0">
          <div className="border-b border-pb-alt1 pb-6 dark:border-pb-dark-border">
            <div className="flex items-center gap-2 font-mono text-xs text-pb-goblue font-semibold mb-2">
              <span>{activeFlat.section.title}</span>
              <ChevronRight className="h-3 w-3" />
              <span>{activeFlat.page.title}</span>
            </div>
            <h1 className="font-bold text-3xl sm:text-4xl text-pb-text dark:text-white tracking-tight">
              {activeFlat.page.title}
            </h1>
            {activeFlat.page.description && (
              <p className="mt-2 text-sm leading-relaxed text-pb-hint dark:text-pb-dark-muted">
                {activeFlat.page.description}
              </p>
            )}
          </div>

          <div className="mt-6">
            {activeFlat.page.blocks.map((block, idx) => (
              <BlockRenderer key={`${activeFlat.section.id}-${activeFlat.page.id}-${idx}`} block={block} onNavigate={handleNavigate} />
            ))}
          </div>

          <div className="mt-12 flex items-center justify-between border-t border-pb-alt1 pt-6 dark:border-pb-dark-border text-xs">
            {prevFlat ? (
              <a
                href={docHref(prevFlat.section.id, prevFlat.page.id)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(prevFlat.section.id, prevFlat.page.id);
                }}
                className="pb-btn pb-btn-outline cursor-pointer"
              >
                <span>← {prevFlat.page.title}</span>
              </a>
            ) : <span />}

            {nextFlat ? (
              <a
                href={docHref(nextFlat.section.id, nextFlat.page.id)}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(nextFlat.section.id, nextFlat.page.id);
                }}
                className="pb-btn pb-btn-primary cursor-pointer"
              >
                <span>{nextFlat.page.title} →</span>
              </a>
            ) : <span />}
          </div>
        </article>
      </div>
    </div>
  );
}
