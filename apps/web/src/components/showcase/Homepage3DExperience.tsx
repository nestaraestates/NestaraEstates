'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {
  Building2,
  Layers,
  Eye,
  Compass,
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Sparkles,
  ArrowRight,
  Maximize2,
  ShieldCheck,
  MapPin,
  Hammer,
  CheckCircle2,
} from 'lucide-react'
import { HomeSearch } from '@/components/properties/HomeSearch'
import { Button } from '@/components/ui/button'
import { FadeIn, ArchitecturalReveal } from '@/components/FadeIn'
import { ArchitecturalPanel, ArchitecturalSectionHeader } from '@/components/design-system/ArchitecturalSurface'
import { ARCHITECTURAL_ZONES, BUILD_STAGES } from '@/data/showcaseSpaces'
import { showcaseAudio } from '@/lib/showcaseAudio'
import { PanoramicViewer } from './PanoramicViewer'
import type { LightingMode, ShowcaseMode } from './PhotorealTowerExplorer'

const HeroWebGLStage = dynamic(
  () => import('./HeroWebGLStage').then((mod) => mod.HeroWebGLStage),
  { ssr: false }
)

const PhotorealTowerExplorer = dynamic(
  () => import('./PhotorealTowerExplorer').then((mod) => mod.PhotorealTowerExplorer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0a1320] text-xs font-medium text-zinc-400">
        Loading spatial study...
      </div>
    ),
  }
)

const PhotorealScrollBuild = dynamic(
  () => import('./PhotorealScrollBuild').then((mod) => mod.PhotorealScrollBuild),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-zinc-950 text-xs font-medium text-zinc-400">
        Loading architectural sequence...
      </div>
    ),
  }
)

type ViewTab = ShowcaseMode | 'interior' | 'aerial'

export function Hero3DSection() {
  const [lighting, setLighting] = useState<LightingMode>('dusk')
  const [soundOn, setSoundOn] = useState(false)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const [webglReady, setWebglReady] = useState(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return
    const timer = window.setTimeout(() => setWebglReady(true), 120)
    return () => window.clearTimeout(timer)
  }, [])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    showcaseAudio.setEnabled(next)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (
      e.pointerType === 'touch' ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return
    }
    const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
    const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
    setParallax({ x: -nx * 10, y: -ny * 6 })
  }

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      className="relative flex min-h-[76vh] items-center justify-center overflow-hidden bg-[#060b10]"
    >
      {/* Non-WebGL & Instant Initial Render Architectural Fallback */}
      <div
        className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.05)`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/showcase/hero-estate.webp"
          alt="Conceptual luxury waterfront architecture at twilight"
          className={`h-full w-full object-cover object-center transition-all duration-700 ${
            lighting === 'daylight' ? 'brightness-125 saturate-110' : 'brightness-90'
          }`}
        />
      </div>

      {/* Lazy-Loaded Interactive Three.js Architectural Camera Layer */}
      {webglReady && <HeroWebGLStage lighting={lighting} />}

      {/* Readability & architectural contrast vignette */}
      <div
        className={`pointer-events-none absolute inset-0 transition-colors duration-700 ${
          lighting === 'dusk'
            ? 'bg-gradient-to-b from-black/75 via-black/45 to-[#070d14]'
            : 'bg-gradient-to-b from-slate-950/60 via-slate-900/35 to-[#070d14]'
        }`}
      />

      {/* Interactive Lighting & Sound Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            showcaseAudio.playToggle()
            setLighting((prev) => (prev === 'dusk' ? 'daylight' : 'dusk'))
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-zinc-100 backdrop-blur-md hover:border-brand-400 transition-colors"
        >
          {lighting === 'dusk' ? (
            <>
              <Sun className="h-3.5 w-3.5 text-amber-400" />
              Daylight
            </>
          ) : (
            <>
              <Sunset className="h-3.5 w-3.5 text-amber-400" />
              Dusk Lights
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md transition-colors ${
            soundOn
              ? 'border-brand-400 bg-brand-600/80 text-white'
              : 'border-white/15 bg-black/55 text-zinc-200 hover:border-white/30'
          }`}
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {soundOn ? 'SFX On' : 'SFX Off'}
        </button>
      </div>

      {/* Conceptual Architectural Callouts (Desktop) */}
      <div className="pointer-events-none hidden lg:block">
        <div className="absolute left-8 bottom-20 z-10 rounded-2xl border border-white/15 bg-black/60 px-4 py-3 backdrop-blur-xl arch-elevation-2 arch-rim-top">
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-400">Architectural Standard</p>
          <p className="text-sm font-bold text-white mt-0.5">Verified Discovery Across India</p>
          <p className="text-xs text-zinc-300">Apartments · Villas · Commercial · Plots</p>
        </div>
        <div className="absolute right-8 bottom-20 z-10 rounded-2xl border border-white/15 bg-black/60 px-4 py-3 backdrop-blur-xl arch-elevation-2 arch-rim-top">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Spatial Experience</p>
          <p className="text-sm font-bold text-white mt-0.5">Interactive Spatial Studies</p>
          <p className="text-xs text-zinc-300">Explore verified homes & build workflows</p>
        </div>
      </div>

      {/* Center Hero Content + Search */}
      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8 text-center py-16">
        <FadeIn delay={0.05}>
          <a
            href="#interactive-3d-showcase"
            className="inline-flex items-center gap-2 rounded-full bg-black/45 px-4 py-2 text-sm font-medium text-brand-300 mb-6 border border-white/20 backdrop-blur-md hover:border-brand-400/70 transition-colors"
          >
            <Sparkles className="h-4 w-4 text-brand-400" />
            <span>Interactive Architectural Platform</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </FadeIn>

        <FadeIn delay={0.12}>
          <h1 className="mb-5 text-4xl font-black tracking-tighter text-white sm:text-5xl md:text-6xl lg:text-7xl drop-shadow-2xl">
            Find a Property <br className="hidden sm:block" />
            <span className="text-brand-400">You Can Trust.</span>
          </h1>
        </FadeIn>

        <FadeIn delay={0.18}>
          <p className="mx-auto mb-10 max-w-2xl text-base text-zinc-100 sm:text-xl font-medium leading-relaxed drop-shadow-md">
            Discover, compare, verify and connect with real properties and custom home professionals across India on Nestara Estates.
          </p>
        </FadeIn>

        <FadeIn delay={0.24}>
          <div className="max-w-4xl mx-auto bg-white/15 p-3 sm:p-4 rounded-2xl backdrop-blur-xl border border-white/20 arch-elevation-3 arch-rim-top">
            <HomeSearch />
          </div>
        </FadeIn>

        <FadeIn delay={0.3}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 sm:gap-10 text-sm font-semibold text-zinc-200">
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-brand-500/25 p-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-300" />
              </div>
              Verified Listings
            </span>
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-brand-500/25 p-1.5">
                <MapPin className="h-4 w-4 text-brand-300" />
              </div>
              Prime Locations
            </span>
            <span className="flex items-center gap-2">
              <div className="rounded-full bg-brand-500/25 p-1.5">
                <Building2 className="h-4 w-4 text-brand-300" />
              </div>
              Architectural Clarity
            </span>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}

export function InteractiveSpacesShowcase() {
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [viewTab, setViewTab] = useState<ViewTab>('tower')
  const [lighting, setLighting] = useState<LightingMode>('dusk')
  const [selectedLevel, setSelectedLevel] = useState<number>(6)
  const [hoveredLevel, setHoveredLevel] = useState<number | null>(null)
  const [activeRoomId, setActiveRoomId] = useState<string | null>('living')
  const [soundOn, setSoundOn] = useState(showcaseAudio.isEnabled())

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '320px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const activeZone =
    ARCHITECTURAL_ZONES.find((z) => z.level === (hoveredLevel ?? selectedLevel)) ??
    ARCHITECTURAL_ZONES[3]

  const handleSelectFloor = (level: number) => {
    showcaseAudio.playSelectWhoosh()
    setSelectedLevel(level)
    const found = ARCHITECTURAL_ZONES.find((z) => z.level === level)
    if (found && found.roomZones.length > 0) {
      setActiveRoomId(found.roomZones[0].id)
    }
  }

  const handleHoverFloor = (level: number | null) => {
    if (level !== hoveredLevel) {
      if (level !== null) showcaseAudio.playHoverTick(level / 3)
      setHoveredLevel(level)
    }
  }

  const handleSwitchTab = (tab: ViewTab) => {
    showcaseAudio.playSelectWhoosh()
    setViewTab(tab)
  }

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    showcaseAudio.setEnabled(next)
  }

  return (
    <section
      ref={sectionRef}
      id="interactive-3d-showcase"
      className="relative overflow-hidden bg-[#070d14] py-14 lg:py-20 text-white border-y border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <ArchitecturalReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <ArchitecturalSectionHeader
              eyebrow="Conceptual Architectural Study"
              title="Spatial Architecture — Before You Shortlist"
              description="Explore our conceptual tower zones, interactive 3D cutaway spatial layout, and dusk-to-daylight atmosphere alongside verified properties."
              tone="dark"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  showcaseAudio.playToggle()
                  setLighting((prev) => (prev === 'dusk' ? 'daylight' : 'dusk'))
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-zinc-200 hover:border-brand-400 transition-colors"
              >
                {lighting === 'dusk' ? (
                  <>
                    <Sun className="h-4 w-4 text-amber-400" />
                    Daylight Mode
                  </>
                ) : (
                  <>
                    <Sunset className="h-4 w-4 text-amber-400" />
                    Dusk Night View
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={toggleSound}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors ${
                  soundOn
                    ? 'border-brand-500 bg-brand-600 text-white'
                    : 'border-white/15 bg-white/5 text-zinc-300 hover:border-white/30'
                }`}
              >
                {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                {soundOn ? 'Sound Active' : 'Enable SFX'}
              </button>
            </div>
          </div>
        </ArchitecturalReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <ArchitecturalPanel
            elevation="3"
            tone="dark"
            className="lg:col-span-8 relative min-h-[380px] sm:min-h-[500px] rounded-3xl overflow-hidden"
          >
            {inView ? (
              viewTab === 'tower' || viewTab === 'floorplan' ? (
                <PhotorealTowerExplorer
                  mode={viewTab}
                  lighting={lighting}
                  selectedLevel={selectedLevel}
                  hoveredLevel={hoveredLevel}
                  activeZone={activeZone}
                  activeRoomId={activeRoomId}
                  onHoverLevel={handleHoverFloor}
                  onSelectLevel={handleSelectFloor}
                  onSelectRoom={setActiveRoomId}
                />
              ) : (
                <PanoramicViewer
                  plate={viewTab}
                  lighting={lighting}
                  onToggleLighting={() => setLighting((p) => (p === 'dusk' ? 'daylight' : 'dusk'))}
                  unitLabel={`Conceptual Study · ${activeZone.zoneCode} Zone`}
                />
              )
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#0a1320] text-xs font-medium text-zinc-400">
                Preparing spatial study...
              </div>
            )}

            {(viewTab === 'tower' || viewTab === 'floorplan') && (
              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 z-10">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-brand-400 animate-pulse" />
                  {viewTab === 'tower'
                    ? `Architectural Zone: ${activeZone.zoneCode}`
                    : `3D Spatial Cutaway · ${activeZone.zoneCode} Zone`}
                </div>
              </div>
            )}

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[94%] sm:w-auto">
              <div className="flex items-center justify-center gap-1 rounded-2xl border border-white/15 bg-black/75 p-1.5 backdrop-blur-xl arch-elevation-3 overflow-x-auto">
                {[
                  { id: 'tower' as ViewTab, label: 'Elevation', icon: Building2 },
                  { id: 'floorplan' as ViewTab, label: '3D Cutaway', icon: Layers },
                  { id: 'interior' as ViewTab, label: 'Interior Study', icon: Eye },
                  { id: 'aerial' as ViewTab, label: 'Masterplan', icon: Compass },
                ].map((item) => {
                  const active = viewTab === item.id
                  const Icon = item.icon
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSwitchTab(item.id)}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                        active
                          ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                          : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </ArchitecturalPanel>

          <ArchitecturalPanel
            elevation="2"
            tone="dark"
            className="lg:col-span-4 flex flex-col justify-between rounded-3xl bg-white/[0.04] p-5 sm:p-6 backdrop-blur-xl"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  Architectural Zone
                </span>
                <span className="text-xs font-semibold text-brand-400">Conceptual Model</span>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-5">
                {[...ARCHITECTURAL_ZONES]
                  .sort((a, b) => a.level - b.level)
                  .map((zone) => {
                    const isActive = (hoveredLevel ?? selectedLevel) === zone.level
                    return (
                      <button
                        key={zone.level}
                        type="button"
                        onMouseEnter={() => setHoveredLevel(zone.level)}
                        onMouseLeave={() => setHoveredLevel(null)}
                        onClick={() => handleSelectFloor(zone.level)}
                        className={`rounded-xl border py-2.5 text-center transition-all ${
                          isActive
                            ? 'border-brand-400 bg-brand-500/20 text-white shadow-md shadow-brand-500/10'
                            : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <div className="text-[10px] uppercase tracking-wider opacity-75">Zone</div>
                        <div className="text-xs font-black mt-0.5">{zone.zoneCode}</div>
                      </button>
                    )
                  })}
              </div>

              <div className="mb-4 pb-4 border-b border-white/10">
                <h3 className="text-lg font-extrabold text-white">{activeZone.title}</h3>
                <p className="text-xs text-brand-300 font-medium mt-1">{activeZone.elevationFocus}</p>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{activeZone.spatialNote}</p>
              </div>

              {viewTab === 'floorplan' ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-400">
                      Spatial Layout Zones
                    </p>
                    <button
                      type="button"
                      onClick={() => handleSwitchTab('tower')}
                      className="text-xs font-semibold text-zinc-400 hover:text-white underline"
                    >
                      Back to Tower
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {activeZone.roomZones.map((room) => {
                      const isRoomActive = activeRoomId === room.id
                      return (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => {
                            showcaseAudio.playHoverTick(1)
                            setActiveRoomId(room.id)
                          }}
                          className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all ${
                            isRoomActive
                              ? 'border-brand-400 bg-brand-500/15'
                              : 'border-white/10 bg-white/5 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: room.color }}
                            />
                            <div>
                              <div className="text-xs font-bold text-white">{room.label}</div>
                              <div className="text-[11px] text-zinc-400">{room.focus}</div>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeZone.highlights.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-white/25"
                    >
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-brand-400">
                        {item.tag}
                      </span>
                      <p className="text-sm font-bold text-white mt-0.5">{item.title}</p>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">{item.summary}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSwitchTab('floorplan')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-brand-500 px-3 py-1.5 text-xs font-bold text-white transition-colors"
                        >
                          <Maximize2 className="h-3 w-3" />
                          View Cutaway
                        </button>
                        <Link
                          href={item.ctaHref}
                          className="inline-flex items-center justify-center rounded-lg border border-white/15 hover:border-white/40 px-3 py-1.5 text-xs font-semibold text-zinc-200 transition-colors"
                        >
                          {item.ctaLabel}
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex flex-col gap-2.5">
              <Link href="/buy">
                <Button className="w-full h-11 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm">
                  Explore Real Verified Listings
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
              <Link
                href="/list-property"
                className="text-center text-xs font-medium text-zinc-400 hover:text-brand-400 transition-colors"
              >
                Own a verified property? List it on Nestara Estates →
              </Link>
            </div>
          </ArchitecturalPanel>
        </div>
      </div>
    </section>
  )
}

export function ScrollToBuildSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [progress, setProgress] = useState(0.75)
  const [isManualLock, setIsManualLock] = useState(false)
  const lastStageIdxRef = useRef<number>(-1)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '320px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      if (isManualLock || !sectionRef.current) return
      const rect = sectionRef.current.getBoundingClientRect()
      const viewportH = window.innerHeight || 800
      const raw = (viewportH * 0.85 - rect.top) / (viewportH * 0.78)
      const clamped = Math.max(0.05, Math.min(1, raw))
      setProgress(clamped)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isManualLock])

  const activeStageIndex = BUILD_STAGES.reduce((acc, stage, idx) => {
    return progress >= stage.progressThreshold ? idx : acc
  }, 0)

  useEffect(() => {
    if (lastStageIdxRef.current !== -1 && lastStageIdxRef.current !== activeStageIndex) {
      showcaseAudio.playBuildStage(activeStageIndex)
    }
    lastStageIdxRef.current = activeStageIndex
  }, [activeStageIndex])

  const handleSelectStage = (idx: number) => {
    setIsManualLock(true)
    const targets = [0.18, 0.45, 0.74, 1.0]
    setProgress(targets[idx] ?? 1.0)
    showcaseAudio.playBuildStage(idx)
  }

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-zinc-950 py-14 lg:py-20 text-white border-b border-white/10"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
                <Hammer className="h-3.5 w-3.5" />
                Scroll-Based Architectural Storytelling
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Watch Your Dream Home Come Together in Real Time
              </h2>
              <p className="mt-2.5 text-zinc-400 text-base">
                Have a plot instead of a ready flat? Scroll—or tap any phase below—to see how Nestara’s verified architects and builders take you from survey to handover.
              </p>
            </div>

            <div className="space-y-2.5">
              {BUILD_STAGES.map((stage, idx) => {
                const reached = idx <= activeStageIndex
                const isCurrent = idx === activeStageIndex
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => handleSelectStage(idx)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      isCurrent
                        ? 'border-brand-400 bg-brand-500/15 shadow-lg shadow-brand-500/10'
                        : reached
                          ? 'border-white/15 bg-white/[0.04] hover:border-white/30'
                          : 'border-white/10 bg-white/[0.02] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                            isCurrent
                              ? 'bg-brand-500 text-white'
                              : reached
                                ? 'bg-brand-500/20 text-brand-300'
                                : 'bg-white/10 text-zinc-400'
                          }`}
                        >
                          {stage.step}
                        </span>
                        <div>
                          <h3 className="text-sm font-bold text-white">{stage.title}</h3>
                          <p className="text-xs text-zinc-400 mt-0.5">{stage.subtitle}</p>
                          {isCurrent && (
                            <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                              {stage.detail}
                            </p>
                          )}
                        </div>
                      </div>
                      {reached && <CheckCircle2 className="h-4 w-4 text-brand-400 shrink-0 mt-1" />}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/build-your-home">
                <Button className="h-12 px-6 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold">
                  Start Your Custom Build
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
              <Link href="/professionals">
                <Button
                  variant="outline"
                  className="h-12 px-5 rounded-xl border-white/20 bg-white/5 text-white hover:bg-white/10 font-semibold"
                >
                  Hire Verified Architects
                </Button>
              </Link>
            </div>
          </div>

          <ArchitecturalPanel
            elevation="3"
            tone="dark"
            className="lg:col-span-7 relative aspect-video w-full rounded-3xl overflow-hidden bg-zinc-950"
          >
            {inView ? (
              <PhotorealScrollBuild progress={progress} />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-zinc-950 text-xs font-medium text-zinc-400">
                Preparing architectural sequence...
              </div>
            )}

            <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
              <div className="rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                Stage {BUILD_STAGES[activeStageIndex].step}: {BUILD_STAGES[activeStageIndex].title}
              </div>
              <div className="rounded-full border border-white/15 bg-black/65 px-3 py-1.5 text-xs font-mono text-brand-400 backdrop-blur-md">
                {Math.round(progress * 100)}% Built
              </div>
            </div>

            <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center gap-3 rounded-2xl border border-white/15 bg-black/75 px-4 py-2.5 backdrop-blur-xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-300 shrink-0">
                Assembly
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress * 100)}
                onChange={(e) => {
                  setIsManualLock(true)
                  setProgress(Number(e.target.value) / 100)
                }}
                aria-label="Scrub building construction progress"
                className="w-full accent-emerald-500 cursor-pointer"
              />
              {isManualLock && (
                <button
                  type="button"
                  onClick={() => setIsManualLock(false)}
                  className="text-[11px] font-semibold text-brand-400 hover:text-brand-300 shrink-0"
                >
                  Sync Scroll
                </button>
              )}
            </div>
          </ArchitecturalPanel>
        </div>
      </div>
    </section>
  )
}
