import {
  siAstro,
  siClaude,
  siCursor,
  siDocker,
  siMariadb,
  siModelcontextprotocol,
  siMysql,
  siNextdotjs,
  siPostgresql,
  siSqlite,
  siSvelte,
} from 'simple-icons';

const ITEMS = [
  { icon: siSqlite, label: 'SQLite WAL' },
  { icon: siPostgresql, label: 'PostgreSQL RLS' },
  { icon: siMysql, label: 'MySQL' },
  { icon: siMariadb, label: 'MariaDB' },
  { icon: siSvelte, label: 'SvelteKit' },
  { icon: siNextdotjs, label: 'Next.js' },
  { icon: siAstro, label: 'Astro' },
  { icon: siDocker, label: 'Docker' },
  { icon: siModelcontextprotocol, label: 'MCP' },
  { icon: siClaude, label: 'Claude' },
  { icon: siCursor, label: 'Cursor' },
];

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="marquee-row" aria-hidden={hidden || undefined} aria-label={hidden ? undefined : "Works with"}>
      {ITEMS.map(({ icon, label }) => (
        <li
          key={label}
          className="group/item inline-flex shrink-0 items-center gap-2.5 text-pb-hint transition-colors duration-200 hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current" aria-hidden="true">
            <use href={`#eco-${icon.slug}`} />
          </svg>
          <span className="whitespace-nowrap text-sm font-medium tracking-tight">{label}</span>
        </li>
      ))}
    </ul>
  );
}

export default function EcosystemMarquee() {
  return (
    <div className="mx-auto mt-14 max-w-5xl">
      <p className="text-center text-sm text-pb-hint dark:text-pb-dark-muted">
        Fits the stack you already run
      </p>
      {/* Each logo path is written once and referenced by both rows. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          {ITEMS.map(({ icon }) => (
            <path key={icon.slug} id={`eco-${icon.slug}`} d={icon.path} />
          ))}
        </defs>
      </svg>
      <div className="marquee mt-5">
        <div className="marquee-track">
          <Row />
          <Row hidden />
        </div>
      </div>
    </div>
  );
}
