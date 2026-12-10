'use client'

import { useState, useRef } from 'react'
import { Move, Sparkles } from 'lucide-react'
import type { ConceptualTowerZone } from '@/data/showcaseSpaces'
import { showcaseAudio } from '@/lib/showcaseAudio'

export type ShowcaseMode = 'tower' | 'floorplan'
export type LightingMode = 'dusk' | 'daylight'

interface FloorBand {
  level: number
  topPct: number
  heightPct: number
  label: string
  subtitle: string
}

// Coordinates aligned directly to the architectural facade levels in /showcase/tower-dusk.jpg
const TOWER_FLOOR_BANDS: FloorBand[] = [
  { level: 18, topPct: 15.8, heightPct: 3.6, label: 'Crown Zone', subtitle: 'Panoramic Sky Architecture' },
  { level: 14, topPct: 29.0, heightPct: 3.4, label: 'Upper Zone', subtitle: 'Horizon Corner Study' },
  { level: 10, topPct: 42.5, heightPct: 3.4, label: 'Mid-Rise Zone', subtitle: 'Balanced Daylight Plate' },
  { level: 6, topPct: 56.0, heightPct: 3.4, label: 'Podium Zone', subtitle: 'Garden & Terrace Flow' },
]

// Coordinates aligned directly to rooms in /showcase/floorplan-cutaway.jpg
const ROOM_PIN_COORDS: Record<string, { x: number; y: number }> = {
  living: { x: 42, y: 58 },
  kitchen: { x: 56, y: 53 },
  master: { x: 27, y: 42 },
  terrace: { x: 48, y: 78 },
}

interface PhotorealTowerExplorerProps {
  mode: ShowcaseMode
  lighting: LightingMode
  selectedLevel: number
  hoveredLevel: number | null
  activeZone: ConceptualTowerZone
  activeRoomId: string | null
  onHoverLevel: (level: number | null) => void
  onSelectLevel: (level: number) => void
  onSelectRoom: (roomId: string) => void
}

export function PhotorealTowerExplorer({
  mode,
  lighting,
  selectedLevel,
  hoveredLevel,
  activeZone,
  activeRoomId,
  onHoverLevel,
  onSelectLevel,
  onSelectRoom,
}: PhotorealTowerExplorerProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 })

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      e.pointerType === 'touch' ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return
    }
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / rect.width - 0.5
    const ny = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({
      rx: -ny * (mode === 'floorplan' ? 7 : 3),
      ry: nx * (mode === 'floorplan' ? 9 : 4),
      px: -nx * 14,
      py: -ny * 10,
    })
  }

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, px: 0, py: 0 })
  }

  const activeLevel = hoveredLevel ?? selectedLevel

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#0a1320] select-none"
      style={{ perspective: '1400px' }}
    >
      {/* Subtle studio ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(16,185,129,0.12),transparent_65%)]" />

      {mode === 'tower' ? (
        <div
          className="relative w-full aspect-video max-h-full transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.px * 0.4}px, ${tilt.py * 0.4}px, 0) scale(1.03)`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/showcase/tower-dusk.webp"
            alt="Conceptual architectural high-rise tower exterior at twilight"
            className={`h-full w-full object-cover transition-all duration-700 ${
              lighting === 'daylight' ? 'brightness-125 saturate-110 contrast-95' : 'brightness-100'
            }`}
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0a1320] to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0a1320] to-transparent" />

          {lighting === 'daylight' && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-sky-400/20 via-amber-200/10 to-transparent mix-blend-screen" />
          )}

          {TOWER_FLOOR_BANDS.map((band) => {
            const isHighlighted = activeLevel === band.level
            const isSelected = selectedLevel === band.level
            return (
              <button
                key={band.level}
                type="button"
                onMouseEnter={() => onHoverLevel(band.level)}
                onMouseLeave={() => onHoverLevel(null)}
                onClick={() => onSelectLevel(band.level)}
                aria-label={`Inspect ${band.label}`}
                style={{
                  top: `${band.topPct}%`,
                  height: `${band.heightPct}%`,
                  left: '29.2%',
                  width: '41.6%',
                }}
                className={`group absolute rounded-sm transition-all duration-200 cursor-pointer ${
                  isHighlighted
                    ? 'bg-emerald-400/35 ring-2 ring-emerald-400 shadow-[0_0_26px_rgba(16,185,129,0.75)] z-10'
                    : isSelected
                      ? 'bg-amber-400/20 ring-1 ring-amber-300/70'
                      : 'bg-transparent hover:bg-emerald-400/25'
                }`}
              >
                {isHighlighted && (
                  <div className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 hidden sm:flex items-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/50 bg-zinc-950/90 px-3 py-1.5 text-left backdrop-blur-xl shadow-2xl">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <div>
                      <div className="text-[11px] font-extrabold text-white">{band.label}</div>
                      <div className="text-[10px] font-semibold text-emerald-300">{band.subtitle}</div>
                    </div>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      ) : (
        <div
          className="relative w-full aspect-video max-h-full transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.px * 0.5}px, ${tilt.py * 0.5}px, 0) scale(1.03)`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/showcase/floorplan-cutaway.webp"
            alt={`Conceptual 3D isometric cutaway architectural study for ${activeZone.title}`}
            className={`h-full w-full object-cover transition-all duration-500 ${
              lighting === 'daylight' ? 'brightness-110' : 'brightness-100'
            }`}
          />

          {activeZone.roomZones.map((room) => {
            const coords = ROOM_PIN_COORDS[room.id] ?? { x: 50, y: 50 }
            const isRoomActive = activeRoomId === room.id
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => {
                  showcaseAudio.playHoverTick(1)
                  onSelectRoom(room.id)
                }}
                style={{ left: `${coords.x}%`, top: `${coords.y}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold backdrop-blur-md transition-all shadow-xl ${
                  isRoomActive
                    ? 'border-emerald-300 bg-emerald-600/95 text-white scale-110 shadow-[0_0_24px_rgba(16,185,129,0.55)]'
                    : 'border-white/25 bg-zinc-950/75 text-zinc-100 hover:border-emerald-400 hover:bg-zinc-900'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: room.color }}
                />
                <span className="whitespace-nowrap">{room.label.split(' ')[0]}</span>
              </button>
            )
          })}
        </div>
      )}

      <div className="pointer-events-none absolute top-4 right-4 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur-md">
        {mode === 'tower' ? (
          <>
            <Sparkles className="h-3 w-3 text-emerald-400" />
            Hover or click architectural zones
          </>
        ) : (
          <>
            <Move className="h-3 w-3 text-emerald-400" />
            Move cursor to tilt 3D cutaway
          </>
        )}
      </div>
    </div>
  )
}
