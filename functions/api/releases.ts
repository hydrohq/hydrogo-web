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
const GITHUB_RELEASES_ATOM_URL = 'https://github.com/hydrohq/hydrogo/releases.atom';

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

function decodeXmlEntities(input: string): string {
  return input
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripHtmlTags(input: string): string {
  return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseAtomFeed(xml: string): ReleaseEntry[] {
  const releases: ReleaseEntry[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match: RegExpExecArray | null;
  while ((match = entryRegex.exec(xml)) !== null) {
    const entry = match[1];
    const linkMatch = entry.match(/<link[^>]*href="([^"]+)"/);
    const updatedMatch = entry.match(/<updated>([^<]+)<\/updated>/);
    const titleMatch = entry.match(/<title>([^<]+)<\/title>/);
    const contentMatch = entry.match(/<content[^>]*>([\s\S]*?)<\/content>/);

    const url = linkMatch ? linkMatch[1].trim() : '';
    const tagFromUrl = url.split('/').pop()?.trim() || '';
    const titleVer = titleMatch ? decodeXmlEntities(titleMatch[1]).replace(/^HydroGo\s+/i, '').trim() : '';
    const version = tagFromUrl || titleVer;
    if (!version) continue;

    const htmlBody = contentMatch ? decodeXmlEntities(contentMatch[1]) : '';
    const highlights: string[] = [];
    const liRegex = /<li>([\s\S]*?)<\/li>/g;
    let liMatch: RegExpExecArray | null;
    while ((liMatch = liRegex.exec(htmlBody)) !== null && highlights.length < 12) {
      const text = stripHtmlTags(liMatch[1]);
      if (text) highlights.push(text);
    }
    if (highlights.length === 0 && htmlBody) {
      const plain = stripHtmlTags(htmlBody);
      if (plain) highlights.push(plain);
    }

    releases.push({
      version,
      date: formatReleaseDate(updatedMatch?.[1]),
      url: url || `https://github.com/hydrohq/hydrogo/releases/tag/${version}`,
      prerelease: version.includes('-'),
      highlights: highlights.length > 0 ? highlights : [`Release ${version}`],
    });
  }
  return releases;
}

async function fetchFromAtom(): Promise<ReleaseEntry[] | null> {
  const res = await fetch(GITHUB_RELEASES_ATOM_URL, {
    headers: { Accept: 'application/atom+xml, application/xml', 'User-Agent': 'hydrogo-web' },
  });
  if (!res.ok) return null;
  const xml = await res.text();
  const parsed = parseAtomFeed(xml);
  return parsed.length > 0 ? parsed : null;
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
    let releases: ReleaseEntry[] | null = null;
    const ghRes = await fetch(GITHUB_RELEASES_URL, { headers }).catch(() => null);
    if (ghRes && ghRes.ok) {
      const raw = (await ghRes.json()) as GitHubReleaseRaw[];
      const parsed: ReleaseEntry[] = [];
      for (const r of Array.isArray(raw) ? raw : []) {
        if (r.draft) continue;
        const version = String(r.tag_name || '').trim();
        if (!version) continue;
        const highlights = parseReleaseBody(r.body);
        parsed.push({
          version,
          date: formatReleaseDate(r.published_at || r.created_at),
          url: String(r.html_url || `https://github.com/hydrohq/hydrogo/releases/tag/${version}`),
          prerelease: Boolean(r.prerelease),
          highlights: highlights.length > 0 ? highlights : [`Release ${version}`],
        });
      }
      if (parsed.length > 0) releases = parsed;
    }

    if (!releases) {
      releases = await fetchFromAtom();
    }

    if (!releases) {
      return new Response(
        JSON.stringify({ error: 'failed to fetch github releases' }),
        { status: 502, headers: { 'Content-Type': 'application/json; charset=utf-8' } },
      );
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
        'Cache-Control': 'public, max-age=600, s-maxage=900, stale-while-revalidate=3600',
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
