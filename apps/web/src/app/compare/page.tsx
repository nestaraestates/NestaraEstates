import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CompareMatrix } from './CompareMatrix'
import { ArchitecturalSectionHeader } from '@/components/design-system/ArchitecturalSurface'

export const metadata: Metadata = {
  title: 'Compare Properties Side-by-Side - Price, BHK & Features',
  description: 'Compare multiple real estate properties side-by-side on price, area, BHK, verification status, and amenities on Nestara Estates.',
  keywords: [
    'compare properties',
    'property comparison tool',
    'real estate comparison matrix',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/compare',
  },
}

export default function ComparePage() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <ArchitecturalSectionHeader
            eyebrow="Decision Matrix"
            title="Property Comparison Matrix"
            description="Compare verified listings side-by-side across price, area, layout, and verification status."
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Suspense
          fallback={
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 mx-auto border-4 border-brand-500 rounded-full border-t-transparent" />
            </div>
          }
        >
          <CompareMatrix />
        </Suspense>
      </div>
    </div>
  )
}
