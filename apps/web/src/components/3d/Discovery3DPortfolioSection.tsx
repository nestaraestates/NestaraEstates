'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Box, LayoutGrid } from 'lucide-react'
import type { DistrictPropertyNode } from './types'

const ArchitecturalWorldCanvas = dynamic(
  () => import('./ArchitecturalWorldCanvas').then((mod) => mod.ArchitecturalWorldCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-2xl bg-surface-900 text-xs font-bold uppercase tracking-wider text-brand-300">
        Loading Optional 3D District View...
      </div>
    ),
  }
)

interface Discovery3DPortfolioSectionProps {
  properties: DistrictPropertyNode[]
  children: React.ReactNode
}

type DiscoveryViewMode = 'grid' | 'split' | 'world'

export function Discovery3DPortfolioSection({
  properties,
  children,
}: Discovery3DPortfolioSectionProps) {
  // Default to Cards Only so listings render first without loading heavy WebGL on initial page load
  const [viewMode, setViewMode] = useState<DiscoveryViewMode>('grid')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      {/* Property Cards Grid */}
      {viewMode !== 'world' && <div>{children}</div>}

      {/* Optional 3D View Switcher at bottom of grid so mobile & desktop prioritize real listings */}
      {properties.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 px-4 py-3 arch-elevation-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-surface-700 dark:text-surface-200">
            <Box className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <span>Optional 3D Spatial Explorer</span>
            <span className="hidden sm:inline text-surface-500 font-normal">
              · Lazy-loads only when selected
            </span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 p-1">
            {[
              { id: 'grid' as DiscoveryViewMode, label: 'Cards Only', icon: LayoutGrid },
              { id: 'world' as DiscoveryViewMode, label: 'View 3D (Optional)', icon: Box },
            ].map((opt) => {
              const active = viewMode === opt.id
              const Icon = opt.icon
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setViewMode(opt.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-brand-600 text-white'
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
      )}

      {viewMode !== 'grid' && (
        <div className="rounded-3xl border border-surface-200 dark:border-surface-800 overflow-hidden arch-elevation-2">
          <ArchitecturalWorldCanvas
            properties={properties}
            mode="explorer"
            externalSelectedId={selectedId}
            onSelectProperty={(p) => setSelectedId(p?.id ?? null)}
            heightClassName="h-[460px] sm:h-[540px]"
          />
        </div>
      )}
    </div>
  )
}
