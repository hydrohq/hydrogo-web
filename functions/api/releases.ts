interface ReleaseEntry {
  version: string;
  date: string;
  url: string;
  prerelease: boolean;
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

function formatReleaseDate(iso?: string): string {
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

function parseReleaseBody(body?: string): string[] {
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

export async function onRequestGet(context: {
  request: Request;
  env?: { GITHUB_TOKEN?: string };
  waitUntil?: (promise: Promise<unknown>) => void;
}): Promise<Response> {
  const cacheStorage = typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }).default : undefined;
  const cacheKey = new Request(new URL('/api/releases', context.request.url).toString(), { method: 'GET' });

  if (cacheStorage) {
    const cached = await cacheStorage.match(cacheKey);
    if (cached) return cached;
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'hydrogo-web',
  };
  if (context.env?.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${context.env.GITHUB_TOKEN}`;
  }

  try {
    const ghRes = await fetch(GITHUB_RELEASES_URL, { headers });
    if (!ghRes.ok) {
      return new Response(
        JSON.stringify({ error: `github api returned ${ghRes.status}` }),
        { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8' } },
      );
    }

    const raw = (await ghRes.json()) as GitHubReleaseRaw[];
    const releases: ReleaseEntry[] = [];
    for (const r of Array.isArray(raw) ? raw : []) {
      if (r.draft) continue;
      const version = String(r.tag_name || '').trim();
      if (!version) continue;
      const highlights = parseReleaseBody(r.body);
      releases.push({
        version,
        date: formatReleaseDate(r.published_at || r.created_at),
        url: String(r.html_url || `https://github.com/hydrohq/hydrogo/releases/tag/${version}`),
        prerelease: Boolean(r.prerelease),
        highlights: highlights.length > 0 ? highlights : [`Release ${version}`],
      });
    }

    const latest = releases.find((r) => !r.prerelease) || releases[0] || null;
    const body = JSON.stringify({
      latest,
      releases,
      fetched_at: new Date().toISOString(),
    });

    const response = new Response(body, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300, stale-while-revalidate=1800',
      },
    });

    if (cacheStorage && typeof context.waitUntil === 'function') {
      context.waitUntil(cacheStorage.put(cacheKey, response.clone()));
    } else if (cacheStorage) {
      await cacheStorage.put(cacheKey, response.clone());
    }

    return response;
  } catch {
    return new Response(
      JSON.stringify({ error: 'failed to fetch github releases' }),
      { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8' } },
    );
  }
}
