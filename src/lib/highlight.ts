import Prism from 'prismjs';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-nginx';
import 'prismjs/components/prism-ini';
import 'prismjs/components/prism-diff';

const LANG_ALIASES: Record<string, string> = {
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  yml: 'yaml',
  ts: 'typescript',
  js: 'javascript',
  golang: 'go',
  html: 'markup',
  xml: 'markup',
  env: 'ini',
  dotenv: 'ini',
  caddy: 'nginx',
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function highlightCode(code: string, lang?: string): string {
  const raw = (lang || 'plaintext').toLowerCase().trim();
  const normalized = LANG_ALIASES[raw] || raw;
  const grammar = Prism.languages[normalized];
  if (!grammar) {
    return escapeHtml(code);
  }
  return Prism.highlight(code, grammar, normalized);
}
