import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  LayoutGrid,
  Pause,
  Play,
  RotateCcw,
  Table2,
  Volume2,
  VolumeX,
} from 'lucide-react';

type WorkspaceTab = 'studio' | 'crm' | 'workflows' | 'film';

const STUDIO_SHOTS: Record<
  Exclude<WorkspaceTab, 'film'>,
  { src: string; alt: string; path: string; width: number; height: number }
> = {
  studio: {
    src: '/images/hydro-admin-real.png',
    alt: 'HydroGo embedded Svelte 5 Admin Studio',
    path: '/admin/dashboard',
    width: 2000,
    height: 1069,
  },
  crm: {
    src: '/images/studio-crm-spreadsheet.webp',
    alt: 'HydroGo CRM and ERP inline spreadsheet table editing view',
    path: '/admin/content/deals',
    width: 2000,
    height: 1069,
  },
  workflows: {
    src: '/images/studio-workflows.webp',
    alt: 'HydroGo visual durable workflow and automation studio',
    path: '/admin/workflows',
    width: 2000,
    height: 1069,
  },
};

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
    <section className="relative overflow-x-clip border-b border-[#E4E6EC] bg-white pt-12 pb-0 sm:pt-16 dark:border-[#25262C] dark:bg-[#0B0B0E]">
      {/* Architectural hairline grid + subtle radial mist matching Live Studio */}
      <div aria-hidden="true" className="architectural-grid pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="hero-mist pointer-events-none absolute inset-x-0 top-0 h-[560px] opacity-70 dark:opacity-55" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 text-center sm:px-6">
        {/* Minimal Announcement Pill */}
        <a
          href="/changelog"
          className="pressable inline-flex items-center gap-2 rounded-full border border-[#E4E6EC] bg-white/95 px-3.5 py-1 text-[12px] font-medium text-[#525663] shadow-sm hover:border-[#D4D8E1] hover:text-[#141518] dark:border-[#25262C] dark:bg-[#121216] dark:text-[#A1A1AA] dark:hover:text-white"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#007699] dark:bg-[#38bdf8]" aria-hidden="true" />
          <span>{version} · Single-binary Go backend &amp; CMS</span>
        </a>

        {/* Unified Geist Headline */}
        <h1 className="heading-balance mx-auto mt-6 max-w-4xl text-[clamp(2.35rem,5.2vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.042em] text-[#141518] dark:text-white">
          Your whole backend in one Go binary.
          <span className="block text-[#525663] dark:text-[#A1A1AA]">With a real CMS built in.</span>
        </h1>

        <p className="mx-auto mt-5 max-w-[54ch] text-[15.5px] leading-[1.6] text-[#525663] sm:text-[17px] dark:text-[#A1A1AA]">
          Auth, REST API, embedded Svelte 5 Admin Studio, PostgreSQL row-level security, and native MCP. Start in 10
          seconds on SQLite or scale on Postgres and MySQL.
        </p>

        {/* CTA Pair: Primary Dark Pill + Circular Play Button */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <a
            href="/docs/getting-started/install"
            className="pressable inline-flex h-11 items-center gap-2 rounded-full bg-[#141518] px-6 text-[14.5px] font-medium text-white shadow-[0_6px_18px_rgba(20,21,24,0.16)] hover:bg-[#27272A] dark:bg-white dark:text-[#0B0B0E] dark:hover:bg-zinc-200"
          >
            <Download className="h-4 w-4 opacity-90" />
            <span>Download {version}</span>
          </a>

          <button
            type="button"
            onClick={handleHeroPlayClick}
            aria-label={activeTab === 'film' && isPlaying ? 'Pause launch film' : 'Watch 18-second launch film'}
            className="pressable inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E4E6EC] bg-white text-[#141518] shadow-[0_4px_14px_rgba(20,21,24,0.08)] hover:border-[#D4D8E1] dark:border-[#25262C] dark:bg-[#121216] dark:text-white dark:hover:border-[#3F3F46]"
          >
            {activeTab === 'film' && isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
        </div>

        {/* Quiet 1-line install pill */}
        <div className="mx-auto mt-5 flex max-w-xl items-center justify-between gap-2 rounded-full border border-[#E4E6EC]/90 bg-white/95 px-4 py-1.5 text-left shadow-sm dark:border-[#25262C] dark:bg-[#121216]/95">
          <code className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#141518] dark:text-zinc-200">
            <span className="mr-1.5 select-none text-[#007699] dark:text-[#38bdf8]">$</span>
            {QUICK_INSTALL_CMD}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            className="pressable inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-[#F8F9FB] px-2.5 py-0.5 text-[11px] font-medium text-[#141518] ring-1 ring-[#E4E6EC] hover:bg-[#ECEEF3] dark:bg-[#18181D] dark:text-zinc-200 dark:ring-[#25262C] dark:hover:bg-[#27272A]"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#007699] dark:text-[#38bdf8]" />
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

        {/* Framed Product Window overlapping the grid */}
        <div
          id="workspace"
          className="mx-auto mt-10 max-w-5xl rounded-t-[20px] border border-b-0 border-[#E4E6EC] bg-[#F8F9FB]/90 p-2 pb-0 shadow-[0_24px_70px_-18px_rgba(12,24,48,0.18)] sm:mt-12 sm:rounded-t-[26px] sm:p-3 sm:pb-0 dark:border-[#25262C] dark:bg-[#121216]/90 dark:shadow-[0_24px_70px_-18px_rgba(0,0,0,0.7)]"
        >
          <div className="overflow-hidden rounded-t-[14px] border border-b-0 border-black/[0.08] bg-white text-left sm:rounded-t-[18px] dark:border-white/10 dark:bg-[#0B0B0E]">
            {/* Clean Studio Window Chrome */}
            <div className="flex items-center justify-between gap-2 border-b border-[#E4E6EC] bg-[#F8F9FB] px-2.5 py-2 sm:px-4 sm:py-2.5 dark:border-[#25262C] dark:bg-[#121216]">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E4E6EC] dark:bg-[#2A2B33]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E4E6EC] dark:bg-[#2A2B33]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#E4E6EC] dark:bg-[#2A2B33]" />
                </div>
                <div role="tablist" aria-label="Hero showcase view" className="flex items-center gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'studio'}
                    onClick={() => handleTabSwitch('studio')}
                    className={`pressable inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium sm:gap-1.5 sm:px-3 sm:text-[12px] ${
                      activeTab === 'studio'
                        ? 'bg-[#141518] text-white dark:bg-white dark:text-[#0B0B0E]'
                        : 'text-[#525663] hover:bg-white hover:text-[#141518] dark:text-[#A1A1AA] dark:hover:bg-[#18181D] dark:hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="hidden h-3.5 w-3.5 sm:block" />
                    <span className="sm:hidden">Studio</span>
                    <span className="hidden sm:inline">Admin Studio</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'crm'}
                    onClick={() => handleTabSwitch('crm')}
                    className={`pressable inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium sm:gap-1.5 sm:px-3 sm:text-[12px] ${
                      activeTab === 'crm'
                        ? 'bg-[#141518] text-white dark:bg-white dark:text-[#0B0B0E]'
                        : 'text-[#525663] hover:bg-white hover:text-[#141518] dark:text-[#A1A1AA] dark:hover:bg-[#18181D] dark:hover:text-white'
                    }`}
                  >
                    <Table2 className="hidden h-3.5 w-3.5 sm:block" />
                    <span className="sm:hidden">CRM</span>
                    <span className="hidden sm:inline">CRM &amp; ERP</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'workflows'}
                    onClick={() => handleTabSwitch('workflows')}
                    className={`pressable inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium sm:gap-1.5 sm:px-3 sm:text-[12px] ${
                      activeTab === 'workflows'
                        ? 'bg-[#141518] text-white dark:bg-white dark:text-[#0B0B0E]'
                        : 'text-[#525663] hover:bg-white hover:text-[#141518] dark:text-[#A1A1AA] dark:hover:bg-[#18181D] dark:hover:text-white'
                    }`}
                  >
                    <GitBranch className="hidden h-3.5 w-3.5 sm:block" />
                    <span className="sm:hidden">Flows</span>
                    <span className="hidden sm:inline">Workflows</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'film'}
                    onClick={() => handleTabSwitch('film')}
                    className={`pressable inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[11px] font-medium sm:gap-1.5 sm:px-3 sm:text-[12px] ${
                      activeTab === 'film'
                        ? 'bg-[#141518] text-white dark:bg-white dark:text-[#0B0B0E]'
                        : 'text-[#525663] hover:bg-white hover:text-[#141518] dark:text-[#A1A1AA] dark:hover:bg-[#18181D] dark:hover:text-white'
                    }`}
                  >
                    <Play className="hidden h-3.5 w-3.5 sm:block" />
                    <span className="sm:hidden">Film</span>
                    <span className="hidden sm:inline">Film (0:18)</span>
                  </button>
                </div>
              </div>

              <div className="hidden items-center gap-1.5 rounded-full border border-[#E4E6EC] bg-white px-3 py-0.5 font-mono text-[11px] font-medium text-[#525663] lg:inline-flex dark:border-[#25262C] dark:bg-[#0B0B0E] dark:text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>
                  hydrogo.dev{activeTab === 'film' ? '/film' : STUDIO_SHOTS[activeTab].path}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3 text-[12px] font-medium">
                <a
                  href="https://github.com/hydrohq/hydrogo"
                  target="_blank"
                  rel="noreferrer"
                  className="hidden text-[#525663] hover:text-[#141518] sm:inline dark:text-[#A1A1AA] dark:hover:text-white"
                >
                  GitHub ↗
                </a>
                <a
                  href="/demo/"
                  className="inline-flex items-center gap-1 whitespace-nowrap text-[#007699] hover:underline dark:text-[#38bdf8]"
                >
                  <span>
                    <span className="hidden sm:inline">Live </span>Sandbox
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {/* 1. STUDIO SCREENSHOT PANELS (smooth crossfade, native aspect ratio) */}
            <div className={activeTab !== 'film' ? 'block' : 'hidden'}>
              <div className="group relative aspect-[2000/1069] w-full bg-[#121216]">
                {(Object.keys(STUDIO_SHOTS) as Array<Exclude<WorkspaceTab, 'film'>>).map((key) => {
                  const shot = STUDIO_SHOTS[key];
                  const isActive = activeTab === key;
                  return (
                    <img
                      key={key}
                      src={shot.src}
                      alt={shot.alt}
                      width={shot.width}
                      height={shot.height}
                      loading="eager"
                      decoding={key === 'studio' ? 'sync' : 'async'}
                      className={`absolute inset-0 block h-full w-full object-cover object-top transition-opacity duration-200 ease-out ${
                        isActive ? 'opacity-100' : 'pointer-events-none opacity-0'
                      }`}
                    />
                  );
                })}
                <div className="absolute inset-0 flex items-center justify-center bg-[#0B0B0E]/40 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
                  <a
                    href="/demo/"
                    className="pressable inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0E] shadow-xl hover:bg-zinc-100"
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
