import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

type WorkspaceTab = 'film' | 'studio';

const QUICK_INSTALL_CMD =
  'curl -fsSL https://hydrogo.dev/install.sh | sh && hydro new mysite && cd mysite && hydro serve';

function GitHubIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1-.02-1.96-3.2.69-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.16 1.18a10.9 10.9 0 0 1 2.88-.39c.98 0 1.96.13 2.88.39 2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export default function HeroShowcase() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('film');
  const [copied, setCopied] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    v.muted = true;
    v.play()
      .then(() => setIsPlaying(true))
      .catch(() => {});
  }, []);

  const handleCopy = () => {
    navigator.clipboard?.writeText(QUICK_INSTALL_CMD).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleTabSwitch = (next: WorkspaceTab) => {
    setActiveTab(next);
    const v = videoRef.current;
    if (!v) return;
    if (next === 'film') {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const handleRestart = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setIsMuted(v.muted);
    if (!v.muted && v.paused) {
      v.play().catch(() => {});
    }
  };

  return (
    <section className="relative overflow-x-clip border-b border-pb-alt1 bg-white pt-14 pb-16 sm:pt-20 sm:pb-20 dark:border-pb-dark-border dark:bg-[#09090B]">
      {/* Luminous Go-blue atmospheric backdrop behind hero, dock, and showcase window */}
      <div
        aria-hidden="true"
        className="hero-mist pointer-events-none absolute inset-x-0 top-[96px] h-[680px]"
      />

      <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
        <h1 className="mx-auto max-w-3xl text-[clamp(2.55rem,5.4vw,4.35rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-[#18181B] dark:text-white">
          The open backend
          <span className="block text-[#0284c7] dark:text-[#38bdf8]">for humans and AI.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-[1.6] text-[#52525B] sm:text-[18px] dark:text-[#A1A1AA]">
          Start with a single Go binary, then turn on CMS, Commerce, Auth, and MCP as modules for
          each project. Everything stays in SQLite, Postgres or MySQL — zero vendor lock-in.
        </p>

        {/* Dual Pill CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/docs/getting-started/install"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#18181B] px-6 text-[14.5px] font-medium text-white shadow-[0_4px_14px_rgba(24,24,27,0.16)] transition-all hover:-translate-y-[1px] hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4 opacity-90" />
            <span>Download v0.8.0</span>
          </a>
          <a
            href="https://github.com/hydrohq/hydrogo"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E4E4E7] bg-white px-6 text-[14.5px] font-medium text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-[1px] hover:border-[#D4D4D8] hover:bg-[#FAFAFA] dark:border-[#26262A] dark:bg-[#111113] dark:text-white dark:hover:border-[#3F3F46] dark:hover:bg-[#18181B]"
          >
            <GitHubIcon className="h-4 w-4" />
            <span>Star on GitHub</span>
          </a>
        </div>

        <p className="mt-3.5 text-[12.5px] text-[#71717A] dark:text-[#A1A1AA]">
          Single binary for macOS, Linux &amp; Windows · 13-language Admin Studio.{' '}
          <a
            href="/demo/"
            className="font-medium text-[#0284c7] underline underline-offset-2 hover:text-[#0369a1] dark:text-[#38bdf8] dark:hover:text-[#7dd3fc]"
          >
            Open live sandbox
          </a>
        </p>

        {/* Always-visible Quick Install bar */}
        <div className="mx-auto mt-5 flex max-w-2xl items-center justify-between gap-3 rounded-2xl border border-[#E4E4E7] bg-white/95 px-4 py-2.5 text-left shadow-xs backdrop-blur dark:border-[#26262A] dark:bg-[#111113]">
          <code className="truncate font-mono text-[12.5px] text-[#18181B] dark:text-zinc-100">
            {QUICK_INSTALL_CMD}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EBF7FB] px-3 py-1 text-[12px] font-medium text-[#007699] transition-colors hover:bg-[#BCE7F5]/60 dark:bg-[#18181B] dark:text-[#38bdf8] dark:ring-1 dark:ring-[#26262A] dark:hover:bg-[#27272A]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Floating Segmented Pill Dock (2 tabs) */}
        <div id="workspace" className="mt-10 flex justify-center sm:mt-12">
          <div
            role="tablist"
            aria-label="Hero media view"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-[#E4E4E7]/90 bg-white/95 p-1.5 shadow-[0_8px_28px_rgba(24,24,27,0.06)] backdrop-blur dark:border-[#26262A] dark:bg-[#111113]/95"
          >
            {(
              [
                { id: 'film', label: 'Watch Film (0:16)', icon: Play },
                { id: 'studio', label: 'Admin Studio', icon: LayoutGrid },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleTabSwitch(id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13.5px] font-medium transition-all ${
                    active
                      ? 'bg-[#EBF7FB] text-[#18181B] shadow-[inset_0_0_0_1px_rgba(2,132,199,0.22)] dark:bg-[#18181B] dark:text-white dark:shadow-[inset_0_0_0_1px_#3F3F46]'
                      : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-[#0284c7] dark:text-[#38bdf8]' : 'text-[#71717A] dark:text-[#A1A1AA]'
                    }`}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive macOS Showcase Frame */}
        <div className="mx-auto mt-6 max-w-5xl overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white text-left shadow-[0_28px_72px_-18px_rgba(24,24,27,0.12),0_0_0_1px_rgba(24,24,27,0.03)] dark:border-[#26262A] dark:bg-[#111113]">
          {/* Window Chrome */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEFF2] bg-[#FAFAFC] px-4 py-2.5 dark:border-[#26262A] dark:bg-[#09090B]">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              </div>
              <div className="hidden items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[12px] font-medium text-[#52525B] ring-1 ring-[#E4E4E7] sm:inline-flex dark:bg-[#18181B] dark:text-zinc-200 dark:ring-[#26262A]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>hydrogo.dev · v0.8.0</span>
              </div>
            </div>

            <a
              href="/demo/"
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#0284c7] hover:underline dark:text-[#38bdf8]"
            >
              <span>Live Sandbox</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* 1. REAL LAUNCH FILM */}
          <div className={activeTab === 'film' ? 'block' : 'hidden'}>
            <div className="group relative aspect-video bg-[#09090B]">
              <video
                ref={videoRef}
                src="/video/hydrogo-promo-v2.mp4"
                poster="/images/hydrogo-promo-poster.png"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration) setProgress((v.currentTime / v.duration) * 100);
                }}
                onClick={togglePlay}
                className="block h-full w-full cursor-pointer object-cover"
                aria-label="HydroGo 16-second launch film"
              />

              {/* Progress bar */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
                <div
                  className="h-full bg-[#00add8] transition-[width] duration-150 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Controls overlay */}
              <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause film' : 'Play film'}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#09090B]/85 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#18181B]"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  aria-label="Replay film from start"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#09090B]/85 text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#18181B]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Turn sound on' : 'Mute film'}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-[#09090B]/85 px-3.5 text-xs font-medium text-white shadow-lg backdrop-blur-md transition-colors hover:bg-[#18181B]"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>Sound on</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#38bdf8]" />
                      <span>Mute</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 2. REAL ADMIN STUDIO (DESKTOPSCREENSHOT + HOVER LIVE DEMO CTA) */}
          {activeTab === 'studio' && (
            <div className="group relative aspect-video overflow-hidden bg-[#18181B]">
              <img
                src="/images/hydro-admin-real.png"
                alt="HydroGo embedded Svelte 5 Admin Studio"
                width="2000"
                height="1069"
                className="block h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-[#09090B]/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                <a
                  href="/demo/"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#09090B] shadow-xl transition-transform hover:scale-[1.02] hover:bg-zinc-100"
                >
                  <span>Live Demo</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
