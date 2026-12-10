import type { Metadata } from 'next'
import { Target, Eye, ShieldCheck, Users, TrendingUp } from 'lucide-react'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

export const metadata: Metadata = {
  title: 'About Us - Modern, Transparent Real Estate Platform',
  description: 'Learn about Nestara Estates, our mission to modernize real estate discovery, legal verification, and trusted property transactions across India.',
  keywords: [
    'about Nestara Estates',
    'real estate company India',
    'trusted property portal',
    'real estate verification platform'
  ],
  alternates: {
    canonical: '/about',
  },
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl space-y-16">
      {/* Hero Section */}
      <ArchitecturalSectionHeader
        eyebrow="Our Platform"
        title="About Nestara Estates"
        description="We are building a modern, architectural 3D-first real estate platform focused on making property buying, selling, renting, and legal verification simpler, safer, and more transparent."
        align="center"
      />

      {/* Mission & Vision */}
      <div className="grid md:grid-cols-2 gap-6">
        <ArchitecturalPanel elevation="2" className="p-6 sm:p-8">
          <div className="bg-brand-50 dark:bg-brand-950/50 w-14 h-14 flex items-center justify-center rounded-2xl mb-5 text-brand-600 dark:text-brand-400">
            <Target className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-surface-900 dark:text-white">Our Mission</h2>
          <p className="text-surface-600 dark:text-surface-400 leading-relaxed">
            To make property discovery, spatial inspection, transactions, and verification more transparent and technology-driven across India.
          </p>
        </ArchitecturalPanel>

        <ArchitecturalPanel elevation="2" className="p-6 sm:p-8">
          <div className="bg-brand-50 dark:bg-brand-950/50 w-14 h-14 flex items-center justify-center rounded-2xl mb-5 text-brand-600 dark:text-brand-400">
            <Eye className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-surface-900 dark:text-white">Our Vision</h2>
          <p className="text-surface-600 dark:text-surface-400 leading-relaxed">
            To become the most trusted property-tech platform connecting buyers, sellers, builders, and verified dealers through authentic digital experiences.
          </p>
        </ArchitecturalPanel>
      </div>

      {/* Core Values */}
      <div>
        <h2 className="text-2xl font-bold text-center mb-10 text-surface-900 dark:text-white">Why Nestara Was Created</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <ArchitecturalPanel elevation="1" className="p-6 text-center">
            <div className="mx-auto bg-emerald-50 dark:bg-emerald-900/20 w-14 h-14 flex items-center justify-center rounded-2xl mb-4 text-emerald-600">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold mb-2">Trust &amp; Transparency</h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm">Every listing undergoes structured legal and identity verification so you explore with confidence.</p>
          </ArchitecturalPanel>
          <ArchitecturalPanel elevation="1" className="p-6 text-center">
            <div className="mx-auto bg-brand-50 dark:bg-brand-950/40 w-14 h-14 flex items-center justify-center rounded-2xl mb-4 text-brand-600">
              <TrendingUp className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold mb-2">3D Spatial Technology</h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm">Interactive 3D architectural exploration, geospatial search, and smart calculators make real estate clearer.</p>
          </ArchitecturalPanel>
          <ArchitecturalPanel elevation="1" className="p-6 text-center">
            <div className="mx-auto bg-amber-50 dark:bg-amber-900/20 w-14 h-14 flex items-center justify-center rounded-2xl mb-4 text-amber-600">
              <Users className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold mb-2">End-to-End Convenience</h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm">Discovery, comparison, verification, custom builds, and direct messaging in one unified platform.</p>
          </ArchitecturalPanel>
        </div>
      </div>
    </div>
  )
}
