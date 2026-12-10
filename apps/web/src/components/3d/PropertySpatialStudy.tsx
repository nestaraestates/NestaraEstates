'use client'

import dynamic from 'next/dynamic'
import { Box, Info } from 'lucide-react'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

const Building3DInspector = dynamic(
  () => import('./Building3DInspector').then((mod) => mod.Building3DInspector),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-2xl bg-[#0a121c] text-xs font-bold uppercase tracking-wider text-emerald-400">
        Loading Interactive 3D Spatial Inspector...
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
  return (
    <ArchitecturalPanel id="spatial-inspector" elevation="2" className="overflow-hidden p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600 dark:text-brand-400">
            <Box className="h-3.5 w-3.5" /> Interactive 3D Spatial Inspector
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-surface-900 dark:text-white">
            Explore Exterior Massing &amp; Interior Spatial Cutaway
          </h2>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 px-3 py-1 text-[11px] font-semibold text-surface-600 dark:text-surface-300 self-start sm:self-auto">
          <Info className="h-3.5 w-3.5 text-brand-500 shrink-0" />
          {hasFloorplanAsset ? 'Floorplan tab available in gallery above' : 'Representative 3D Study'}
        </span>
      </div>

      <Building3DInspector
        title={title}
        subtitle={`${bhk ?? 0} BHK · ${areaSqft ?? 0} sq.ft · ${propertyType || 'Property'}`}
        bhkHint={bhk}
        propertyTypeHint={propertyType}
        areaSqftHint={areaSqft}
        heightClassName="h-[380px] sm:h-[460px]"
        disclosureLabel="Representative 3D Massing (Proportional to Listed Specs)"
      />

      <p className="mt-3 text-xs text-surface-500 dark:text-surface-400 leading-relaxed">
        Drag to rotate 360°, scroll to zoom, switch between <strong>Exterior 3D</strong>,{' '}
        <strong>3D Cutaway</strong> (click room markers), and <strong>Street Eye</strong> views, or toggle{' '}
        <strong>Daylight / Dusk</strong> sun shadows. Visuals represent massing scale derived from verified listing metadata rather than site-surveyed CAD drawings.
      </p>
    </ArchitecturalPanel>
  )
}
