import { Suspense } from 'react'
import Link from 'next/link'
import { Search, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { PropertyFilters } from '@/components/properties/PropertyFilters'
import { RealtimePropertiesListener } from '@/components/properties/RealtimePropertiesListener'
import { DiscoveryGridTransition } from '@/components/properties/DiscoveryGridTransition'
import { Discovery3DPortfolioSection } from '@/components/3d/Discovery3DPortfolioSection'
import type { DistrictPropertyNode } from '@/components/3d/types'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

export interface DiscoveryPropertyItem {
  id: string
  title: string
  price: number
  location: string
  city: string
  bhk: number | null
  bathrooms: number | null
  area_sqft: number | null
  is_verified: boolean
  purpose: 'BUY' | 'RENT'
  property_media?: { url: string; media_type: string }[] | null
}

interface DiscoveryListingViewProps {
  eyebrow: string
  title: string
  description: string
  filterKey: string
  properties: DiscoveryPropertyItem[] | null | undefined
  showBhk?: boolean
  showRadius?: boolean
  emptyDescription: string
  resetHref: string
}

const FALLBACK_PROPERTY_IMAGE =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'

export function DiscoveryListingView({
  eyebrow,
  title,
  description,
  filterKey,
  properties,
  showBhk = true,
  showRadius = true,
  emptyDescription,
  resetHref,
}: DiscoveryListingViewProps) {
  const items = properties ?? []
  const worldNodes: DistrictPropertyNode[] = items.map((property) => ({
    id: property.id,
    title: property.title,
    price: property.price,
    location: property.location,
    city: property.city,
    bhk: property.bhk,
    bathrooms: property.bathrooms,
    area_sqft: property.area_sqft,
    is_verified: property.is_verified,
    purpose: property.purpose,
    imageUrl:
      property.property_media?.find((m) => m.media_type === 'IMAGE')?.url ||
      FALLBACK_PROPERTY_IMAGE,
  }))

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <RealtimePropertiesListener />

      {/* Architectural Discovery Header Band */}
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 sm:py-10 max-w-7xl flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <ArchitecturalSectionHeader
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          <div className="inline-flex items-center gap-2 rounded-full border border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 px-4 py-2 text-xs font-bold text-surface-700 dark:text-surface-200 arch-elevation-1 shrink-0 self-start sm:self-auto">
            <Building2 className="h-3.5 w-3.5 text-brand-500" />
            <span className="tabular-nums">
              {items.length} {items.length === 1 ? 'Property' : 'Properties'}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Suspense
          fallback={
            <div className="h-24 animate-pulse bg-surface-200/70 dark:bg-surface-800 rounded-2xl mb-8" />
          }
        >
          <PropertyFilters showBhk={showBhk} showRadius={showRadius} />
        </Suspense>

        <DiscoveryGridTransition filterKey={filterKey}>
          <Discovery3DPortfolioSection properties={worldNodes}>
            {items.length === 0 ? (
              <ArchitecturalPanel
                elevation="1"
                className="flex flex-col items-center justify-center py-14 px-6 text-center"
              >
                <div className="w-16 h-16 bg-surface-100 dark:bg-surface-800 rounded-2xl flex items-center justify-center mb-4">
                  <Search className="h-8 w-8 text-surface-400" />
                </div>
                <h2 className="text-xl font-black text-surface-900 dark:text-white mb-2">
                  No Properties Found
                </h2>
                <p className="text-surface-500 dark:text-surface-400 text-center max-w-md mb-6 text-sm sm:text-base">
                  {emptyDescription}
                </p>
                <Link href={resetHref}>
                  <Button variant="outline" className="rounded-xl font-bold">
                    Reset Search Filters
                  </Button>
                </Link>
              </ArchitecturalPanel>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((property) => (
                  <PropertyCard
                    key={property.id}
                    id={property.id}
                    title={property.title}
                    price={property.price}
                    location={property.location}
                    city={property.city}
                    bhk={property.bhk || 0}
                    bathrooms={property.bathrooms || 0}
                    area={property.area_sqft || 0}
                    imageUrl={
                      property.property_media?.find((m) => m.media_type === 'IMAGE')?.url ||
                      FALLBACK_PROPERTY_IMAGE
                    }
                    isVerified={property.is_verified}
                    purpose={property.purpose}
                  />
                ))}
              </div>
            )}
          </Discovery3DPortfolioSection>
        </DiscoveryGridTransition>
      </div>
    </div>
  )
}
