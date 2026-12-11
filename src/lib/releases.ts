import { changelog } from '../data/changelog';

export interface ReleaseEntry {
  version: string;
  date: string;
  url: string;
  prerelease?: boolean;
  highlights: string[];
}

interface GitHubReleaseRaw {
  tag_name?: string;
  published_at?: string;
  created_at?: string;
  html_url?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
}

const GITHUB_RELEASES_URL = 'https://api.github.com/repos/hydrohq/hydrogo/releases?per_page=25';

export function formatReleaseDate(iso?: string): string {
  if (!iso) return 'December 2026';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function parseReleaseBody(body?: string): string[] {
  if (!body) return [];
  const bullets: string[] = [];
  const paragraphs: string[] = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed === '---') continue;
    const bulletMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (bulletMatch) {
      bullets.push(bulletMatch[1].trim());
    } else if (!trimmed.startsWith('|')) {
      paragraphs.push(trimmed);
    }
  }
  const items = bullets.length > 0 ? bullets : paragraphs;
  return items.slice(0, 12);
}

export async function fetchGitHubReleases(timeoutMs = 4000): Promise<ReleaseEntry[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(GITHUB_RELEASES_URL, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'hydrogo-web',
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const raw = (await res.json()) as GitHubReleaseRaw[];
    if (!Array.isArray(raw)) return null;
    const out: ReleaseEntry[] = [];
    for (const r of raw) {
      if (r.draft) continue;
      const version = String(r.tag_name || '').trim();
      if (!version) continue;
      const parsedHighlights = parseReleaseBody(r.body);
      out.push({
        version,
        date: formatReleaseDate(r.published_at || r.created_at),
        url: String(r.html_url || `https://github.com/hydrohq/hydrogo/releases/tag/${version}`),
        prerelease: Boolean(r.prerelease),
        highlights: parsedHighlights.length > 0 ? parsedHighlights : [`Release ${version}`],
      });
    }
    return out.length > 0 ? out : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function fallbackReleases(): ReleaseEntry[] {
  return changelog.map((entry) => ({
    version: entry.version,
    date: entry.date,
    url: `https://github.com/hydrohq/hydrogo/releases/tag/${entry.version}`,
    highlights: entry.highlights,
  }));
}

export function mergeReleases(primary: ReleaseEntry[], fallback: ReleaseEntry[]): ReleaseEntry[] {
  const seen = new Set(primary.map((r) => r.version));
  const merged = [...primary];
  for (const item of fallback) {
    if (!seen.has(item.version)) {
      seen.add(item.version);
      merged.push(item);
    }
  }
  return merged;
}

let cachedBuildReleases: Promise<ReleaseEntry[]> | null = null;

export function getBuildReleases(): Promise<ReleaseEntry[]> {
  if (!cachedBuildReleases) {
    cachedBuildReleases = (async () => {
      const staticList = fallbackReleases();
      const live = await fetchGitHubReleases();
      if (!live) return staticList;
      return mergeReleases(live, staticList);
    })();
  }
  return cachedBuildReleases;
}

export async function getBuildLatestVersion(): Promise<string> {
  const list = await getBuildReleases();
  const stable = list.find((r) => !r.prerelease);
  return (stable || list[0])?.version || changelog[0]?.version || 'v0.10.0';
}
