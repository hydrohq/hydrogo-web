import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Search, Terminal, X } from 'lucide-react';

interface CommandItem {
  group: string;
  label: string;
  hint: string;
  href?: string;
  copyText?: string;
}

const ITEMS: CommandItem[] = [
  { group: 'Quickstart', label: 'Copy zero-config install command', hint: 'hydro serve', copyText: 'curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh && export PATH="$HOME/.local/bin:$PATH" && hydro serve' },
  { group: 'Quickstart', label: 'Open Live Interactive Sandbox', hint: '/demo/', href: '/demo/' },
  { group: 'Product', label: 'CMS & Declarative YAML Schemas', hint: '/cms', href: '/cms' },
  { group: 'Product', label: 'Headless Commerce & Atomic Stock', hint: '/commerce', href: '/commerce' },
  { group: 'Product', label: 'AI Agents & Native MCP Server', hint: '/mcp', href: '/mcp' },
  { group: 'Product', label: 'Security Model & Forced Postgres RLS', hint: '/security', href: '/security' },
  { group: 'Product', label: 'Ed25519 Signed Auto-Updates & Rollback', hint: '/updates', href: '/updates' },
  { group: 'Product', label: 'Integrations & Add-Ons (Stripe, Paddle, OIDC, PayTR)', hint: '/integrations', href: '/integrations' },
  { group: 'Compare', label: 'HydroGo vs. Frappe / ERPNext', hint: '/compare/frappe-erpnext', href: '/compare/frappe-erpnext' },
  { group: 'Compare', label: 'HydroGo vs. Odoo Community', hint: '/compare/odoo-community', href: '/compare/odoo-community' },
  { group: 'Compare', label: 'HydroGo vs. Directus', hint: '/compare/directus', href: '/compare/directus' },
  { group: 'Compare', label: 'HydroGo vs. Strapi + Medusa', hint: '/compare/strapi-medusa', href: '/compare/strapi-medusa' },
  { group: 'Compare', label: 'HydroGo vs. PocketBase', hint: '/compare/pocketbase', href: '/compare/pocketbase' },
  { group: 'Compare', label: 'HydroGo vs. Laravel Go', hint: '/compare/laravel-go', href: '/compare/laravel-go' },
  { group: 'Compare', label: 'HydroGo vs. Payload CMS', hint: '/compare/payload', href: '/compare/payload' },
  { group: 'Compare', label: 'HydroGo vs. Go frameworks (Code-First)', hint: '/compare/go-frameworks', href: '/compare/go-frameworks' },
  { group: 'Deploy', label: 'Deploy on Hetzner Cloud', hint: '/deploy/hetzner', href: '/deploy/hetzner' },
  { group: 'Deploy', label: 'Deploy on Oracle Cloud ARM64', hint: '/deploy/oracle-vps', href: '/deploy/oracle-vps' },
  { group: 'Deploy', label: 'Deploy on DigitalOcean', hint: '/deploy/digitalocean', href: '/deploy/digitalocean' },
  { group: 'Deploy', label: 'Shared Hosting (CGI / FastCGI)', hint: '/deploy/shared-hosting-cgi', href: '/deploy/shared-hosting-cgi' },
  { group: 'Resources', label: 'Documentation', hint: '/docs', href: '/docs' },
  { group: 'Resources', label: 'Engineering Notes (Commerce, Rollbacks, RLS)', hint: '/blog', href: '/blog' },
  { group: 'Resources', label: 'Release Changelog', hint: '/changelog', href: '/changelog' },
];

export default function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    const onOpenEvent = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hydro:open-cmdk', onOpenEvent);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hydro:open-cmdk', onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const executeItem = async (item: CommandItem) => {
    if (item.copyText) {
      try {
        await navigator.clipboard.writeText(item.copyText);
        setCopied(true);
        setTimeout(() => {
          setCopied(false);
          setOpen(false);
        }, 700);
      } catch {
        setOpen(false);
      }
      return;
    }
    if (item.href) {
      setOpen(false);
      window.location.href = item.href;
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-start justify-center bg-slate-950/45 px-4 pt-[12vh] backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-pb-alt2 bg-white shadow-2xl dark:border-pb-dark-border dark:bg-pb-dark-surface"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-pb-alt1 px-4 py-3 dark:border-pb-dark-border">
          <Search className="h-4 w-4 shrink-0 text-pb-hint dark:text-pb-dark-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(i - 1, 0));
              } else if (e.key === 'Enter' && filtered[selectedIndex]) {
                e.preventDefault();
                void executeItem(filtered[selectedIndex]);
              }
            }}
            placeholder="Jump to pages, comparisons, deploy guides..."
            className="w-full bg-transparent text-sm text-pb-text placeholder:text-pb-hint/70 focus:outline-none dark:text-white dark:placeholder:text-pb-dark-muted"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close quick menu"
            className="rounded-md p-1 text-pb-hint hover:bg-pb-base hover:text-pb-text dark:text-pb-dark-muted dark:hover:bg-pb-dark-elevated dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-pb-hint dark:text-pb-dark-muted">
              No matching route found.
            </div>
          ) : (
            <ul role="listbox">
              {filtered.map((item, idx) => {
                const active = idx === selectedIndex;
                return (
                  <li key={`${item.group}-${item.label}`} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => void executeItem(item)}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                        active
                          ? 'bg-pb-base text-pb-text dark:bg-pb-dark-elevated dark:text-white'
                          : 'text-pb-text/85 hover:bg-pb-base/60 dark:text-zinc-300'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {item.copyText ? (
                          copied ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-pb-goblue dark:text-pb-cyan" />
                          ) : (
                            <Terminal className="h-3.5 w-3.5 shrink-0 text-pb-goblue dark:text-pb-cyan" />
                          )
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-pb-hint dark:text-pb-dark-muted" />
                        )}
                        <span className="truncate font-medium">{item.label}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="hidden rounded-md border border-pb-alt1 px-1.5 py-0.5 font-mono text-[10px] text-pb-hint sm:inline dark:border-pb-dark-border dark:text-pb-dark-muted">
                          {item.group}
                        </span>
                        <span className="font-mono text-[11px] text-pb-hint dark:text-pb-dark-muted">
                          {item.copyText ? <Copy className="inline h-3 w-3" /> : item.hint}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-pb-alt1 bg-pb-base/60 px-4 py-2 font-mono text-[11px] text-pb-hint dark:border-pb-dark-border dark:bg-pb-dark-bg dark:text-pb-dark-muted">
          <span>↑↓ navigate · ↵ open</span>
          <span>ESC close</span>
        </div>
      </div>
    </div>
  );
}
