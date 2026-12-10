'use client'

import { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import {
  Building2,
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
  Compass,
  Search,
} from 'lucide-react'
import { HomeSearch } from '@/components/properties/HomeSearch'
import { Button } from '@/components/ui/button'
import { FadeIn, ArchitecturalReveal } from '@/components/FadeIn'
import { ArchitecturalPanel, ArchitecturalSectionHeader } from '@/components/design-system/ArchitecturalSurface'
import { ARCHITECTURAL_ZONES, BUILD_STAGES } from '@/data/showcaseSpaces'
import { showcaseAudio } from '@/lib/showcaseAudio'
import type { DistrictPropertyNode, LightingMode } from '@/components/3d/types'
import type { InspectorViewMode } from '@/components/3d/Building3DInspector'

const ArchitecturalWorldCanvas = dynamic(
  () => import('@/components/3d/ArchitecturalWorldCanvas').then((mod) => mod.ArchitecturalWorldCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[78vh] min-h-[540px] w-full items-center justify-center bg-[#09111a] text-xs font-bold uppercase tracking-widest text-emerald-400">
        Loading Interactive 3D Architectural District...
      </div>
    ),
  }
)

const Building3DInspector = dynamic(
  () => import('@/components/3d/Building3DInspector').then((mod) => mod.Building3DInspector),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[420px] w-full items-center justify-center bg-[#0a1320] text-xs font-medium text-zinc-400">
        Loading 3D building inspector...
      </div>
    ),
  }
)

const PlotBuild3DPreview = dynamic(
  () => import('@/components/3d/PlotBuild3DPreview').then((mod) => mod.PlotBuild3DPreview),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-zinc-950 text-xs font-medium text-zinc-400">
        Loading 3D architectural sequence...
      </div>
    ),
  }
)

export function Hero3DSection({
  properties = [],
}: {
  properties?: DistrictPropertyNode[]
}) {
  const [lighting, setLighting] = useState<LightingMode>('dusk')
  const [soundOn, setSoundOn] = useState(false)
  const [isWorldFocused, setIsWorldFocused] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<DistrictPropertyNode | null>(null)

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    showcaseAudio.setEnabled(next)
  }

  return (
    <section className="relative overflow-hidden bg-[#060b10]">
      {/* Live Navigable 3D Waterfront District wired to real Supabase listings */}
      <ArchitecturalWorldCanvas
        properties={properties}
        lighting={lighting}
        onLightingChange={(m) => {
          showcaseAudio.playToggle()
          setLighting(m)
        }}
        onSelectProperty={(p) => {
          setSelectedProperty(p)
          if (p) {
            showcaseAudio.playSelectWhoosh()
            setIsWorldFocused(true)
          }
        }}
        mode="hero"
        heightClassName="h-[78vh] min-h-[560px]"
        showTopControls={isWorldFocused || selectedProperty !== null}
        showBeacons={isWorldFocused || selectedProperty !== null}
      />

      {/* Quick Top-Right World Controls before entering Free 3D Mode */}
      {!isWorldFocused && !selectedProperty && (
        <div className="absolute top-4 right-4 z-20 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              showcaseAudio.playSelectWhoosh()
              setIsWorldFocused(true)
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/60 bg-emerald-600/90 px-4 py-1.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/25 backdrop-blur-md hover:bg-emerald-500 transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            Explore 3D District
          </button>

          <button
            type="button"
            onClick={() => {
              showcaseAudio.playToggle()
              setLighting((prev) => (prev === 'dusk' ? 'daylight' : 'dusk'))
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 text-xs font-semibold text-zinc-100 backdrop-blur-md hover:border-emerald-400 transition-colors"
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
                : 'border-white/15 bg-black/60 text-zinc-200 hover:border-white/30'
            }`}
          >
            {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            {soundOn ? 'SFX On' : 'SFX Off'}
          </button>
        </div>
      )}

      {/* Search Overlay Mode vs Unobstructed 3D World Mode */}
      {!isWorldFocused && !selectedProperty ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-b from-black/60 via-black/35 to-[#070d14]/85">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center py-12">
            <FadeIn delay={0.05}>
              <button
                type="button"
                onClick={() => {
                  showcaseAudio.playSelectWhoosh()
                  setIsWorldFocused(true)
                }}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-sm font-medium text-brand-300 mb-5 border border-white/20 backdrop-blur-md hover:border-brand-400 transition-colors"
              >
                <Sparkles className="h-4 w-4 text-brand-400" />
                <span>Enter Interactive 3D District ({properties.length} Live Parcels)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </FadeIn>

            <FadeIn delay={0.12}>
              <h1 className="mb-4 text-4xl font-black tracking-tighter text-white sm:text-5xl md:text-6xl lg:text-7xl drop-shadow-2xl">
                Find a Property <br className="hidden sm:block" />
                <span className="text-brand-400">You Can Trust.</span>
              </h1>
            </FadeIn>

            <FadeIn delay={0.18}>
              <p className="mx-auto mb-8 max-w-2xl text-base text-zinc-100 sm:text-xl font-medium leading-relaxed drop-shadow-md">
                Explore real verified properties across a navigable 3D architectural district, inspect buildings, or search directly across India.
              </p>
            </FadeIn>

            <FadeIn delay={0.24}>
              <div className="pointer-events-auto max-w-4xl mx-auto bg-white/15 p-3 sm:p-4 rounded-2xl backdrop-blur-xl border border-white/20 arch-elevation-3 arch-rim-top">
                <HomeSearch />
              </div>
            </FadeIn>

            <FadeIn delay={0.3}>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:gap-10 text-sm font-semibold text-zinc-200">
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-500/25 p-1.5">
                    <ShieldCheck className="h-4 w-4 text-brand-300" />
                  </span>
                  Verified Listings
                </span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-500/25 p-1.5">
                    <MapPin className="h-4 w-4 text-brand-300" />
                  </span>
                  Prime Locations
                </span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full bg-brand-500/25 p-1.5">
                    <Building2 className="h-4 w-4 text-brand-300" />
                  </span>
                  Interactive 3D Exploration
                </span>
              </div>
            </FadeIn>
          </div>
        </div>
      ) : (
        <div className="pointer-events-none absolute top-16 sm:top-4 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => {
              setSelectedProperty(null)
              setIsWorldFocused(false)
            }}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/20 bg-zinc-950/85 px-4 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-xl hover:border-emerald-400 transition-colors"
          >
            <Search className="h-3.5 w-3.5 text-emerald-400" />
            Show Hero Search
          </button>
        </div>
      )}
    </section>
  )
}

export function InteractiveSpacesShowcase() {
  const sectionRef = useRef<HTMLElement>(null)
  const [inView, setInView] = useState(false)
  const [viewMode, setViewMode] = useState<InspectorViewMode>('exterior')
  const [lighting, setLighting] = useState<LightingMode>('dusk')
  const [selectedLevel, setSelectedLevel] = useState<number>(6)
  const [activeRoomId, setActiveRoomId] = useState<string>('living')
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
    ARCHITECTURAL_ZONES.find((z) => z.level === selectedLevel) ?? ARCHITECTURAL_ZONES[3]

  const handleSelectFloor = (level: number) => {
    showcaseAudio.playSelectWhoosh()
    setSelectedLevel(level)
    const found = ARCHITECTURAL_ZONES.find((z) => z.level === level)
    if (found && found.roomZones.length > 0) {
      setActiveRoomId(found.roomZones[0].id)
    }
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
              title="3D Spatial Architecture — Rotate, Slice & Inspect"
              description="Orbit our conceptual 3D tower facade, click floor plates directly on the WebGL model, or switch to the 3D interior cutaway to walk through room zones."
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
            className="lg:col-span-8 relative min-h-[420px] sm:min-h-[520px] rounded-3xl overflow-hidden"
          >
            {inView ? (
              <Building3DInspector
                title="Conceptual Tower & Cutaway Study"
                subtitle={`${activeZone.zoneCode} Zone · ${activeZone.title}`}
                lighting={lighting}
                onLightingChange={setLighting}
                viewMode={viewMode}
                onViewModeChange={(m) => {
                  showcaseAudio.playSelectWhoosh()
                  setViewMode(m)
                }}
                selectedLevel={selectedLevel}
                onSelectLevel={handleSelectFloor}
                activeRoomId={activeRoomId}
                onSelectRoom={setActiveRoomId}
                heightClassName="h-[440px] sm:h-[520px]"
                disclosureLabel="Interactive 3D Architectural Study (Click Floor Plates or Orbit)"
              />
            ) : (
              <div className="flex h-full min-h-[440px] w-full items-center justify-center bg-[#0a1320] text-xs font-medium text-zinc-400">
                Preparing interactive 3D architecture...
              </div>
            )}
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
                <span className="text-xs font-semibold text-brand-400">Live 3D Raycast</span>
              </div>

              <div className="grid grid-cols-4 gap-2 mb-5">
                {[...ARCHITECTURAL_ZONES]
                  .sort((a, b) => a.level - b.level)
                  .map((zone) => {
                    const isActive = selectedLevel === zone.level
                    return (
                      <button
                        key={zone.level}
                        type="button"
                        onClick={() => {
                          setViewMode('exterior')
                          handleSelectFloor(zone.level)
                        }}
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

              {viewMode === 'interior' ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-400">
                      Spatial Layout Zones
                    </p>
                    <button
                      type="button"
                      onClick={() => setViewMode('exterior')}
                      className="text-xs font-semibold text-zinc-400 hover:text-white underline"
                    >
                      Back to Exterior 3D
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
                          onClick={() => setViewMode('interior')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-brand-500 px-3 py-1.5 text-xs font-bold text-white transition-colors"
                        >
                          <Maximize2 className="h-3 w-3" />
                          View 3D Cutaway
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
                Live Parametric 3D Build Studio
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                Watch Your Dream Home Assemble in Real Time
              </h2>
              <p className="mt-2.5 text-zinc-400 text-base">
                Have a plot instead of a ready flat? Orbit, scrub, or tap any phase below to inspect how Nestara’s verified architects assemble structure from foundation to handover.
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
                  Open 3D Home Builder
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
            className="lg:col-span-7 relative w-full rounded-3xl overflow-hidden bg-zinc-950"
          >
            {inView ? (
              <PlotBuild3DPreview
                plotSqft={2400}
                floorsCount={2}
                progress={progress}
                lighting="dusk"
                heightClassName="h-[360px] sm:h-[440px]"
                badgeText={`Stage ${BUILD_STAGES[activeStageIndex].step}: ${BUILD_STAGES[activeStageIndex].title} (${Math.round(progress * 100)}%)`}
              />
            ) : (
              <div className="flex h-[360px] sm:h-[440px] w-full items-center justify-center bg-zinc-950 text-xs font-medium text-zinc-400">
                Preparing 3D parametric sequence...
              </div>
            )}

            <div className="border-t border-white/10 bg-zinc-950/90 px-4 py-3 flex items-center gap-3">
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
                aria-label="Scrub 3D building construction progress"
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
