import React, { useEffect, useState } from 'react';
import { mergeReleases, type ReleaseEntry } from '../lib/releases';

interface Props {
  initialReleases: ReleaseEntry[];
}

function renderHighlightText(text: string): React.ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#18181B] dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="break-all rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[12px] text-[#18181B] dark:border-[#26262A] dark:bg-[#18181B] dark:text-zinc-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export default function ChangelogList({ initialReleases }: Props) {
  const [releases, setReleases] = useState<ReleaseEntry[]>(initialReleases);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/releases', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { releases?: ReleaseEntry[] } | null) => {
        if (data && Array.isArray(data.releases) && data.releases.length > 0) {
          setReleases((prev) => mergeReleases(data.releases!, prev));
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-5">
      {releases.map((release, idx) => (
        <section
          key={release.version}
          className={`surface-card p-6 sm:p-8 ${
            idx === 0 ? 'border-[#0284c7]/30 dark:border-[#38bdf8]/30' : ''
          }`}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <a
                href={release.url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex h-7 items-center rounded-full px-3 font-mono text-xs font-semibold transition-opacity hover:opacity-85 ${
                  idx === 0
                    ? 'bg-[#18181B] text-white dark:bg-white dark:text-[#09090B]'
                    : 'border border-[#E4E4E7] bg-[#FAFAFA] text-pb-text dark:border-[#26262A] dark:bg-[#18181B] dark:text-zinc-200'
                }`}
              >
                {release.version}
              </a>
              <div className="mt-2.5 font-mono text-xs text-pb-hint dark:text-pb-dark-muted">
                {release.date}
              </div>
            </div>
            <ul className="sm:col-span-8 space-y-2.5 text-sm leading-relaxed text-pb-text dark:text-zinc-300">
              {release.highlights.map((item, hIdx) => (
                <li key={hIdx} className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 break-words">{renderHighlightText(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
    </div>
  );
}
