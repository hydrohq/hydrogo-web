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

type WorkspaceTab = 'studio' | 'film';

const QUICK_INSTALL_CMD =
  'curl -fsSL https://hydrogo.dev/install.sh | sh && export PATH="$HOME/.local/bin:$PATH" && hydro new mysite && cd mysite && hydro serve';

export default function HeroShowcase({ initialVersion = 'v0.16.0' }: { initialVersion?: string }) {
  const [version, setVersion] = useState(initialVersion);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/releases', { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { latest?: { version?: string } } | null) => {
        const nextVer = data?.latest?.version?.trim();
        if (nextVer) setVersion(nextVer);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);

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

  const handleHeroPlayClick = () => {
    const v = videoRef.current;
    if (activeTab !== 'film') {
      setActiveTab('film');
      if (v) {
        v.muted = true;
        v.play().catch(() => {});
      }
      return;
    }
    if (!v) return;
    if (v.paused) {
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
    <section className="relative overflow-x-clip border-b border-[#E4E4E7] bg-white pt-12 pb-0 sm:pt-16 dark:border-[#26262A] dark:bg-[#09090B]">
      {/* Painterly Nexora-style coastal forest horizon anchored across the lower half */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[380px] sm:h-[480px] lg:h-[540px]"
      >
        <img
          src="/images/hero-nexora-horizon.webp"
          alt=""
          width={1344}
          height={756}
          className="h-full w-full object-cover object-bottom dark:opacity-25 dark:brightness-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/35 to-transparent dark:from-[#09090B] dark:via-[#09090B]/60 dark:to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6">
        {/* Minimal Announcement Pill */}
        <a
          href="/changelog"
          className="inline-flex items-center gap-2 rounded-full border border-[#E4E4E7] bg-white/95 px-3.5 py-1 text-[12px] font-medium text-[#52525B] shadow-sm transition-colors hover:border-[#D4D4D8] hover:text-[#18181B] dark:border-[#26262A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-white"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#0284c7] dark:bg-[#38bdf8]" aria-hidden="true" />
          <span>{version} · Single-binary Go backend &amp; CMS</span>
        </a>

        {/* Unified Geist Headline */}
        <h1 className="heading-balance mx-auto mt-6 max-w-4xl text-[clamp(2.35rem,5.2vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.042em] text-[#18181B] dark:text-white">
          Your whole backend in one Go binary.
          <span className="block text-[#52525B] dark:text-[#A1A1AA]">With a real CMS built in.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-[54ch] text-[15.5px] leading-[1.6] text-[#52525B] sm:text-[17px] dark:text-[#A1A1AA]">
          Auth, REST API, embedded Svelte 5 Admin Studio, PostgreSQL row-level security, and native MCP. Start in 10
          seconds on SQLite or scale on Postgres and MySQL.
        </p>

        {/* Nexora CTA Pair: Primary Dark Pill + Circular Play Button */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <a
            href="/docs/getting-started/install"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#18181B] px-6 text-[14.5px] font-medium text-white shadow-[0_6px_18px_rgba(24,24,27,0.16)] transition-all hover:-translate-y-[1px] hover:bg-[#27272A] dark:bg-white dark:text-[#09090B] dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4 opacity-90" />
            <span>Download {version}</span>
          </a>

          <button
            type="button"
            onClick={handleHeroPlayClick}
            aria-label={activeTab === 'film' && isPlaying ? 'Pause launch film' : 'Watch 16-second launch film'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#18181B] shadow-[0_4px_14px_rgba(24,24,27,0.08)] transition-all hover:-translate-y-[1px] hover:border-[#D4D4D8] dark:border-[#26262A] dark:bg-[#111113] dark:text-white dark:hover:border-[#3F3F46]"
          >
            {activeTab === 'film' && isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
        </div>

        {/* Quiet 1-line install pill + GitHub / Sandbox links */}
        <div className="mx-auto mt-5 flex max-w-xl items-center justify-between gap-2 rounded-full border border-[#E4E4E7]/90 bg-white/95 px-4 py-1.5 text-left shadow-sm dark:border-[#26262A] dark:bg-[#111113]/95">
          <code className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#18181B] dark:text-zinc-200">
            <span className="mr-1.5 select-none text-[#0284c7] dark:text-[#38bdf8]">$</span>
            {QUICK_INSTALL_CMD}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-medium text-[#18181B] transition-colors hover:bg-[#E4E4E7] dark:bg-[#18181B] dark:text-zinc-200 dark:hover:bg-[#27272A]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#0284c7] dark:text-[#38bdf8]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Framed Product Window overlapping the horizon (no heavy backdrop blur over scroll plane) */}
        <div
          id="workspace"
          className="mx-auto mt-10 max-w-5xl rounded-t-[20px] border border-b-0 border-white/85 bg-white/85 p-2 pb-0 shadow-[0_24px_70px_-18px_rgba(12,24,48,0.22)] sm:mt-12 sm:rounded-t-[26px] sm:p-3 sm:pb-0 dark:border-white/15 dark:bg-white/10"
        >
          <div className="overflow-hidden rounded-t-[14px] border border-b-0 border-black/10 bg-white text-left sm:rounded-t-[18px] dark:border-white/10 dark:bg-[#111113]">
            {/* Clean Workspace Top Chrome */}
            <div className="flex items-center justify-between gap-2 border-b border-[#EFEFF2] bg-[#FAFAFC] px-2.5 py-2 sm:px-4 sm:py-2.5 dark:border-[#26262A] dark:bg-[#09090B]">
              <div role="tablist" aria-label="Hero showcase view" className="flex items-center gap-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'studio'}
                  onClick={() => handleTabSwitch('studio')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-[12px] ${
                    activeTab === 'studio'
                      ? 'bg-[#18181B] text-white dark:bg-white dark:text-[#09090B]'
                      : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Admin Studio</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'film'}
                  onClick={() => handleTabSwitch('film')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-[12px] ${
                    activeTab === 'film'
                      ? 'bg-[#18181B] text-white dark:bg-white dark:text-[#09090B]'
                      : 'text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>Film (0:18)</span>
                </button>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-[#E4E4E7] bg-white px-3 py-0.5 text-[11.5px] font-medium text-[#52525B] md:inline-flex dark:border-[#26262A] dark:bg-[#111113] dark:text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>hydrogo.dev · {version}</span>
              </div>

              <div className="flex shrink-0 items-center gap-3 text-[12px] font-medium">
                <a
                  href="https://github.com/hydrohq/hydrogo"
                  target="_blank"
                  rel="noreferrer"
                  className="hidden text-[#52525B] hover:text-[#18181B] sm:inline dark:text-[#A1A1AA] dark:hover:text-white"
                >
                  GitHub ↗
                </a>
                <a
                  href="/demo/"
                  className="inline-flex items-center gap-1 whitespace-nowrap text-[#0284c7] hover:underline dark:text-[#38bdf8]"
                >
                  <span><span className="hidden sm:inline">Live </span>Sandbox</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* 1. REAL ADMIN STUDIO (Native 2000x1069 aspect ratio with zero clipping) */}
            <div className={activeTab === 'studio' ? 'block' : 'hidden'}>
              <div className="group relative w-full bg-[#09090B]">
                <img
                  src="/images/hydro-admin-real.png"
                  alt="HydroGo embedded Svelte 5 Admin Studio"
                  width={2000}
                  height={1069}
                  className="block h-auto w-full"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-[#09090B]/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                  <a
                    href="/demo/"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#09090B] shadow-xl transition-transform hover:scale-[1.02] hover:bg-zinc-100"
                  >
                    <span>Open Live Sandbox</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </div>
            </div>

            {/* 2. 18-SECOND LAUNCH FILM */}
            <div className={activeTab === 'film' ? 'block' : 'hidden'}>
              <div className="group relative aspect-video bg-[#09090B]">
                <video
                  ref={videoRef}
                  src="/video/hydrogo-promo-v023-fast.mp4?v=2"
                  poster="/images/hydrogo-promo-poster.png"
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onTimeUpdate={(e) => {
                    const v = e.currentTarget;
                    if (v.duration) setProgress((v.currentTime / v.duration) * 100);
                  }}
                  onClick={togglePlay}
                  className="block h-full w-full cursor-pointer object-cover"
                  aria-label="HydroGo 18-second product launch film"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15">
                  <div
                    className="h-full bg-[#38bdf8] transition-[width] duration-150 ease-linear"
                    style={{ width: `${progress}%` }}
                  />
                </div>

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
          </div>
        </div>
      </div>
    </section>
  );
}
