'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { Box, Info, ChevronDown, ChevronUp } from 'lucide-react'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { Button } from '@/components/ui/button'

const Building3DInspector = dynamic(
  () => import('./Building3DInspector').then((mod) => mod.Building3DInspector),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] w-full items-center justify-center rounded-2xl bg-surface-900 text-xs font-bold uppercase tracking-wider text-brand-300">
        Loading Optional 3D Spatial Study...
      </div>
    ),
  }
)

interface PropertySpatialStudyProps {
  title: string
  propertyType: string | null
  bhk: number | null
  areaSqft: number | null
  hasFloorplanAsset: boolean
}

export function PropertySpatialStudy({
  title,
  propertyType,
  bhk,
  areaSqft,
  hasFloorplanAsset,
}: PropertySpatialStudyProps) {
  const [expanded, setExpanded] = useState(false)

  const specSummary = [
    bhk && bhk > 0 ? `${bhk} BHK` : null,
    areaSqft && areaSqft > 0 ? `${areaSqft.toLocaleString('en-IN')} sq.ft` : null,
    propertyType || 'Property',
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <ArchitecturalPanel id="spatial-inspector" elevation="1" className="overflow-hidden p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600 dark:text-brand-400">
            <Box className="h-3.5 w-3.5" /> Optional 3D Massing Preview
          </div>
          <h2 className="mt-1 font-serif-display text-xl font-semibold text-surface-900 dark:text-white">
            Representative Spatial Massing Study
          </h2>
          <p className="mt-0.5 text-xs text-surface-500 dark:text-surface-400">
            {hasFloorplanAsset
              ? 'Floorplan available in gallery above. Load 3D massing only if needed.'
              : 'Optional proportional massing view — lazy-loaded on click to keep mobile fast.'}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setExpanded((prev) => !prev)}
          className="h-11 rounded-xl border-surface-300 font-semibold shrink-0"
        >
          <Box className="mr-2 h-4 w-4 text-brand-600" />
          <span>{expanded ? 'Hide 3D Preview' : 'View 3D (Optional)'}</span>
          {expanded ? (
            <ChevronUp className="ml-1.5 h-4 w-4" />
          ) : (
            <ChevronDown className="ml-1.5 h-4 w-4" />
          )}
        </Button>
      </div>

      {expanded && (
        <div className="mt-5 space-y-3">
          <Building3DInspector
            title={title}
            subtitle={specSummary}
            bhkHint={bhk}
            propertyTypeHint={propertyType}
            areaSqftHint={areaSqft}
            heightClassName="h-[360px] sm:h-[440px]"
            disclosureLabel="Representative 3D Massing (Proportional to Listed Specs)"
          />
          <p className="flex items-start gap-2 text-xs text-surface-500 dark:text-surface-400 leading-relaxed">
            <Info className="h-3.5 w-3.5 text-brand-600 shrink-0 mt-0.5" />
            <span>
              Visuals represent conceptual massing derived from listing metadata rather than site-surveyed CAD drawings.
            </span>
          </p>
        </div>
      )}
    </ArchitecturalPanel>
  )
}
