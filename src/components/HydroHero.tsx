import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { Boxes, LayoutGrid, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import InstallTabs from './InstallTabs';

type HeroMode = 'architecture' | 'film' | 'studio';

const ECOSYSTEM_ITEMS = [
  'SQLite WAL',
  'PostgreSQL 16+ RLS',
  'MySQL / MariaDB',
  'SvelteKit',
  'Next.js',
  'Astro',
  'Claude / Cursor MCP',
];

export default function HydroHero() {
  const [mode, setMode] = useState<HeroMode>('architecture');
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || mode !== 'film') return;

    video.muted = muted;

    if (!initializedRef.current) {
      initializedRef.current = true;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        video.pause();
        setPlaying(false);
        return;
      }
    }

    video.play().catch(() => {
      setPlaying(false);
    });
  }, [mode, muted]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  };

  const handleRestart = () => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    setProgress(0);
    video.play().catch(() => {});
  };

  const toggleMute = () => {
    const video = videoRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
      if (!nextMuted && video.paused) {
        video.play().catch(() => {});
      }
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    setProgress((video.currentTime / video.duration) * 100);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="border-b border-pb-alt1 bg-[#F7F8FA] pt-12 pb-16 lg:pt-16 lg:pb-20 dark:border-pb-dark-border dark:bg-[#090d14]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <a
              href="/changelog"
              className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-2.5 py-1 text-xs font-medium text-pb-text shadow-xs transition-colors hover:border-sky-300 dark:border-pb-dark-border dark:bg-pb-dark-surface dark:text-zinc-200"
            >
              <span className="rounded-full bg-[#0284c7] px-2 py-0.5 font-mono text-[10px] font-bold text-white dark:bg-[#0ea5e9] dark:text-[#06131c]">
                v0.7.6
              </span>
              <span>Zero-config SQLite + MCP 2025-03-26 &amp; auto-rollback</span>
            </a>

            <h1 className="mt-6 heading-balance text-[clamp(2.75rem,5.9vw,4.65rem)] font-semibold leading-[1.01] tracking-[-0.045em] text-pb-text dark:text-white">
              Your whole backend in one Go binary.
              <br />
              With a real CMS built in.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-pb-hint sm:text-[17px] dark:text-pb-dark-muted">
              Auth, REST API, admin studio, PostgreSQL row-level security and MCP. Build a content site, a SaaS backend, an internal tool or a store — it already runs live stores.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a href="/docs/getting-started/quick-start" className="pb-btn pb-btn-primary">
                <span>Get Started</span>
                <span aria-hidden="true">→</span>
              </a>
              <a href="/demo/" className="pb-btn pb-btn-outline">
                Open Live Sandbox
              </a>
            </div>

            <InstallTabs />
          </div>

          {/* Isometric Hero Visual Stage */}
          <div className="mx-auto mt-12 max-w-5xl lg:mt-14">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Hero media view"
                className="inline-flex items-center gap-1 rounded-full border border-pb-alt1 bg-white p-1 dark:border-pb-dark-border dark:bg-pb-dark-surface"
              >
                {(
                  [
                    { id: 'architecture', label: 'Architecture', icon: Boxes },
                    { id: 'film', label: 'Watch film (0:16)', icon: Play },
                    { id: 'studio', label: 'Admin Studio', icon: LayoutGrid },
                  ] as const
                ).map((item) => {
                  const selected = mode === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setMode(item.id)}
                      className={`relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                        selected
                          ? 'text-pb-text dark:text-white'
                          : 'text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="hero-stage-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-pb-base border border-pb-alt2 dark:bg-pb-dark-elevated dark:border-pb-dark-border"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <a
                href="/demo/"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-pb-hint transition-colors hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white"
              >
                <span>Open interactive sandbox</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            {mode === 'architecture' ? (
              <div className="ink-card overflow-hidden bg-[#F7F8FA] dark:bg-pb-dark-surface">
                <img
                  src="/images/art-hero-isometric.jpg"
                  alt="Isometric architecture schematic showing one central Go binary connected to SQLite/Postgres storage, Svelte 5 Admin Studio, Commerce fulfillment, and MCP agent endpoints"
                  width={1600}
                  height={900}
                  className="block h-auto w-full object-cover"
                  loading="eager"
                />
              </div>
            ) : (
              <div className="ink-card group relative aspect-video overflow-hidden bg-[#090d14]">
                {mode === 'film' ? (
                  <>
                    <video
                      ref={videoRef}
                      src="/video/hydrogo-promo-v2.mp4"
                      poster="/images/hydrogo-promo-poster.png"
                      autoPlay
                      muted={muted}
                      loop
                      playsInline
                      preload="metadata"
                      onClick={togglePlay}
                      onPlay={() => setPlaying(true)}
                      onPause={() => setPlaying(false)}
                      onTimeUpdate={handleTimeUpdate}
                      className="block h-full w-full cursor-pointer object-cover"
                      aria-label="HydroGo 16-second launch film"
                    />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
                      <div
                        className="h-full bg-[#00add8] transition-[width] duration-150 ease-linear"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={playing ? 'Pause film' : 'Play film'}
                        className="pressable inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#090d14]/80 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#090d14]"
                      >
                        {playing ? (
                          <Pause className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Play className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleRestart}
                        aria-label="Replay film from start"
                        className="pressable inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#090d14]/80 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#090d14]"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={muted ? 'Turn sound on' : 'Mute film'}
                        className="pressable inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#090d14]/80 px-3.5 text-xs font-medium text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#090d14]"
                      >
                        {muted ? (
                          <>
                            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Sound on</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3.5 w-3.5 text-[#00add8]" aria-hidden="true" />
                            <span>Mute</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <img
                      src="/images/hydro-admin.webp"
                      alt="HydroGo v0.7.6 embedded Svelte 5 Admin Studio"
                      width={2000}
                      height={1069}
                      className="block h-full w-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-[#090d14]/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                      <a
                        href="/demo/"
                        className="pressable inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1220] shadow-xl hover:bg-zinc-100"
                      >
                        <span>Open interactive sandbox</span>
                        <span aria-hidden="true">→</span>
                      </a>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Clean Ecosystem Compatibility Strip */}
          <div className="mx-auto mt-12 max-w-4xl border-t border-pb-alt1 pt-8 text-center dark:border-pb-dark-border">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-pb-hint dark:text-pb-dark-muted">
              Runs cleanly with your existing stack
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-xs font-medium text-pb-hint/85 dark:text-pb-dark-muted">
              {ECOSYSTEM_ITEMS.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
