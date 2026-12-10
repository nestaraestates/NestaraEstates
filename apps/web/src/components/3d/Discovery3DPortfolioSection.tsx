'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Box, LayoutGrid, SplitSquareVertical } from 'lucide-react'
import type { DistrictPropertyNode } from './types'

const ArchitecturalWorldCanvas = dynamic(
  () => import('./ArchitecturalWorldCanvas').then((mod) => mod.ArchitecturalWorldCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[460px] w-full items-center justify-center rounded-2xl bg-[#09111a] text-xs font-bold uppercase tracking-wider text-emerald-400">
        Loading 3D Architectural District...
      </div>
    ),
  }
)

interface Discovery3DPortfolioSectionProps {
  properties: DistrictPropertyNode[]
  children: React.ReactNode
}

type DiscoveryViewMode = 'split' | 'world' | 'grid'

export function Discovery3DPortfolioSection({
  properties,
  children,
}: Discovery3DPortfolioSectionProps) {
  const [viewMode, setViewMode] = useState<DiscoveryViewMode>('split')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      {/* View Mode Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-200/90 dark:border-surface-800 bg-white/90 dark:bg-surface-900/70 px-4 py-3 backdrop-blur-sm arch-elevation-1">
        <div className="flex items-center gap-2 text-xs font-bold text-surface-700 dark:text-surface-200">
          <Box className="h-4 w-4 text-brand-500" />
          <span>Interactive 3D Portfolio Explorer</span>
          <span className="hidden sm:inline text-surface-400 font-medium">
            · Click any 3D parcel to inspect live listings
          </span>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 p-1">
          {[
            { id: 'split' as DiscoveryViewMode, label: '3D + Grid', icon: SplitSquareVertical },
            { id: 'world' as DiscoveryViewMode, label: 'Full 3D World', icon: Box },
            { id: 'grid' as DiscoveryViewMode, label: 'Cards Only', icon: LayoutGrid },
          ].map((opt) => {
            const active = viewMode === opt.id
            const Icon = opt.icon
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewMode(opt.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-zinc-950 text-white dark:bg-brand-600'
                    : 'text-surface-600 dark:text-surface-300 hover:text-surface-950 dark:hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {opt.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Live Three.js 3D Architectural District populated by real Supabase query results */}
      {viewMode !== 'grid' && (
        <div className="rounded-3xl border border-surface-200 dark:border-surface-800 overflow-hidden arch-elevation-2">
          <ArchitecturalWorldCanvas
            properties={properties}
            mode="explorer"
            externalSelectedId={selectedId}
            onSelectProperty={(p) => setSelectedId(p?.id ?? null)}
            heightClassName={viewMode === 'world' ? 'h-[640px]' : 'h-[430px] sm:h-[480px]'}
          />
        </div>
      )}

      {/* Property Cards Grid */}
      {viewMode !== 'world' && <div>{children}</div>}
    </div>
  )
}
