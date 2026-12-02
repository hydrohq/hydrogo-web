import { useEffect, useRef, useState } from 'react';
import { Check, Copy, LayoutGrid, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

const INSTALL_CMD =
  'curl -fsSL https://github.com/hydrohq/hydrogo/releases/latest/download/install.sh | sh';

type HeroMode = 'film' | 'studio';

export default function HydroHero() {
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<HeroMode>('film');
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_CMD);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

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
    <section className="border-b border-pb-alt1 bg-white pt-16 pb-20 lg:pt-24 lg:pb-28 dark:border-pb-dark-border dark:bg-pb-dark-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="heading-balance text-[clamp(2.65rem,5.8vw,4.5rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-pb-text dark:text-white">
            One Go binary.
            <br />
            The whole backend.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-pb-hint sm:text-[17px] dark:text-pb-dark-muted">
            YAML schemas, SQLite WAL, PostgreSQL RLS, or MySQL/MariaDB, an embedded Svelte 5 studio, native MCP, and signed auto-updates with 60s rollback.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/docs/getting-started/quick-start" className="pb-btn pb-btn-primary">
              Get Started
            </a>
            <a href="/docs" className="pb-btn pb-btn-outline">
              Read Documentation
            </a>
          </div>

          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy HydroGo install command"
              className="pressable inline-flex max-w-full cursor-pointer items-center gap-3 rounded-full border border-pb-alt1 bg-pb-base px-4 py-2 font-mono text-xs text-pb-text transition-colors hover:border-pb-alt2 dark:border-pb-dark-border dark:bg-pb-dark-bg dark:text-zinc-200"
            >
              <span className="select-none font-bold text-pb-goblue dark:text-pb-cyan" aria-hidden="true">
                $
              </span>
              <code className="truncate">{INSTALL_CMD}</code>
              <span className="inline-flex shrink-0 items-center text-pb-hint dark:text-pb-dark-muted">
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-pb-goblue dark:text-pb-cyan" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Install command copied to clipboard' : ''}
          </span>
        </div>

        <div className="mx-auto mt-14 max-w-5xl lg:mt-16">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Hero media view"
              className="inline-flex items-center gap-1 rounded-full border border-pb-alt1 bg-pb-base p-1 dark:border-pb-dark-border dark:bg-pb-dark-bg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'film'}
                onClick={() => setMode('film')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  mode === 'film'
                    ? 'bg-white text-pb-text shadow-xs dark:bg-pb-dark-surface dark:text-white'
                    : 'text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white'
                }`}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Watch film</span>
                <span className="font-mono text-[11px] opacity-70 tabular-nums">0:16</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={mode === 'studio'}
                onClick={() => setMode('studio')}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  mode === 'studio'
                    ? 'bg-white text-pb-text shadow-xs dark:bg-pb-dark-surface dark:text-white'
                    : 'text-pb-hint hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin Studio</span>
              </button>
            </div>

            <a
              href="/demo/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-pb-hint transition-colors hover:text-pb-text dark:text-pb-dark-muted dark:hover:text-white"
            >
              <span>Open live sandbox</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>

          <div className="group relative aspect-video overflow-hidden rounded-2xl border border-pb-alt1/80 bg-[#090d14] shadow-[0_32px_80px_-24px_rgba(11,18,32,0.24)] dark:border-pb-dark-border dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.7)]">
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
                  alt="HydroGo v0.7.4 embedded Svelte 5 Admin Studio"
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
        </div>
      </div>
    </section>
  );
}
