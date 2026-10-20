import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CompareMatrix } from './CompareMatrix'

export const metadata: Metadata = {
  title: 'Compare Properties Side-by-Side - Price, BHK & Features',
  description: 'Compare multiple real estate properties side-by-side on price, area, BHK, verification status, and amenities on Nestara Estates.',
  keywords: [
    'compare properties',
    'property comparison tool',
    'real estate comparison matrix',
    'Nestara Estates'
  ],
  alternates: {
    canonical: '/compare',
  },
}

export default function ComparePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-8">Property Comparison Matrix</h1>
      <Suspense fallback={<div className="text-center py-12"><div className="animate-spin h-8 w-8 mx-auto border-4 border-amber-500 rounded-full border-t-transparent"></div></div>}>
        <CompareMatrix />
      </Suspense>
    </div>
  )
}
