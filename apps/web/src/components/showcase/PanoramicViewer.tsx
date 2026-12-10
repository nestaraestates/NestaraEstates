'use client'

import { useState, useRef } from 'react'
import { MoveHorizontal, Sun, Sunset, Sparkles } from 'lucide-react'
import type { LightingMode } from './PhotorealTowerExplorer'
import { showcaseAudio } from '@/lib/showcaseAudio'

export type PlateMode = 'interior' | 'aerial'

interface Hotspot {
  id: string
  x: number
  y: number
  label: string
  detail: string
}

const INTERIOR_HOTSPOTS: Hotspot[] = [
  { id: 'glass', x: 24, y: 42, label: '270° Curved Low-E Glass', detail: 'Acoustic double-glazed horizon wall' },
  { id: 'lounge', x: 56, y: 66, label: 'Double-Height Living', detail: '11.5 ft clear ceiling · Oak flooring' },
  { id: 'cove', x: 74, y: 24, label: 'Architectural Cove Lighting', detail: 'Warm 2700K smart scene presets' },
]

const AERIAL_HOTSPOTS: Hotspot[] = [
  { id: 'skyline', x: 38, y: 34, label: 'Twin Glass Towers', detail: 'Verified high-rise residences · 18 Levels' },
  { id: 'pool', x: 52, y: 65, label: 'Infinity Podium Deck', detail: 'Temperature-controlled deck & cabanas' },
  { id: 'promenade', x: 22, y: 76, label: 'Waterfront Promenade', detail: 'Private landscaped riverside walk' },
]

interface PanoramicViewerProps {
  plate: PlateMode
  lighting: LightingMode
  onToggleLighting: () => void
  unitLabel: string
}

export function PanoramicViewer({
  plate,
  lighting,
  onToggleLighting,
  unitLabel,
}: PanoramicViewerProps) {
  const [panX, setPanX] = useState(50)
  const [panY, setPanY] = useState(50)
  const [activePin, setActivePin] = useState<string | null>(null)
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  })

  const imageSrc =
    plate === 'aerial'
      ? '/showcase/aerial-complex.webp'
      : lighting === 'dusk'
        ? '/showcase/interior-dusk.webp'
        : '/showcase/interior-daylight.webp'

  const hotspots = plate === 'aerial' ? AERIAL_HOTSPOTS : INTERIOR_HOTSPOTS

  const handlePointerDown = (e: React.PointerEvent) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.lastX
    const dy = e.clientY - dragRef.current.lastY
    dragRef.current.lastX = e.clientX
    dragRef.current.lastY = e.clientY
    setPanX((prev) => Math.max(15, Math.min(85, prev - dx * 0.14)))
    setPanY((prev) => Math.max(25, Math.min(75, prev - dy * 0.1)))
  }

  const handlePointerUp = () => {
    dragRef.current.active = false
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className="relative h-full w-full overflow-hidden cursor-grab active:cursor-grabbing select-none bg-zinc-950"
    >
      {/* Scaled high-res architectural plate for smooth drag-to-pan */}
      <div
        className="absolute inset-0 transition-transform duration-150 ease-out"
        style={{
          backgroundImage: `url("${imageSrc}")`,
          backgroundSize: '122% 122%',
          backgroundPosition: `${panX}% ${panY}%`,
        }}
      />

      {/* Cinematic vignette */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/45" />

      {/* Interactive Hotspot Pins */}
      {hotspots.map((pin) => {
        const isOpen = activePin === pin.id
        return (
          <div
            key={pin.id}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                showcaseAudio.playHoverTick(2)
                setActivePin(isOpen ? null : pin.id)
              }}
              className={`group flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-all shadow-lg ${
                isOpen
                  ? 'border-brand-400 bg-brand-600/90 text-white scale-105'
                  : 'border-white/30 bg-black/60 text-white hover:border-brand-400 hover:bg-black/80'
              }`}
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-400" />
              </span>
              <span>{pin.label}</span>
            </button>
            {isOpen && (
              <div className="mt-2 w-56 rounded-xl border border-white/15 bg-zinc-950/90 p-3 text-xs text-zinc-200 backdrop-blur-xl shadow-2xl">
                <p className="font-bold text-white">{pin.label}</p>
                <p className="mt-0.5 text-zinc-400">{pin.detail}</p>
              </div>
            )}
          </div>
        )
      })}

      {/* Top Overlay Badges */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-brand-400" />
          <span>{plate === 'aerial' ? 'Aerial Amenities Overview' : unitLabel}</span>
        </div>

        {plate === 'interior' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              showcaseAudio.playToggle()
              onToggleLighting()
            }}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:border-brand-400 transition-colors"
          >
            {lighting === 'dusk' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" />
                Switch to Daylight
              </>
            ) : (
              <>
                <Sunset className="h-3.5 w-3.5 text-amber-400" />
                Switch to Sunset Dusk
              </>
            )}
          </button>
        )}
      </div>

      {/* Drag Hint */}
      <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-medium text-zinc-300 backdrop-blur-md">
        <MoveHorizontal className="h-3 w-3 text-brand-400" />
        Drag anywhere to look around · Tap pins for details
      </div>
    </div>
  )
}
