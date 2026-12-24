'use client'

import { Suspense, useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, Building2, MessageCircle, ShieldCheck, ArrowUpDown, MapPin, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { PropertyFilters } from '@/components/properties/PropertyFilters'
import { RealtimePropertiesListener } from '@/components/properties/RealtimePropertiesListener'
import { DiscoveryGridTransition } from '@/components/properties/DiscoveryGridTransition'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'
import {
  extractDisplayAreaSqft,
  resolveEffectiveVerification,
} from '@/lib/listingFormat'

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
  verification_status?: string | null
  verification_checks?: Record<string, unknown> | null
  type?: string | null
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

const FALLBACK_PROPERTY_IMAGE = '/showcase/build-4-final.webp'

type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'area-desc'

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
  const rawItems = properties ?? []
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'PLOT' | 'VILLA' | 'APARTMENT'>('ALL')
  const [sortBy, setSortBy] = useState<SortOption>('newest')

  // Non-destructive client presentation filtering & sorting on fetched results
  const items = useMemo(() => {
    let list = [...rawItems]

    if (verifiedOnly) {
      list = list.filter((p) => resolveEffectiveVerification(p).isVerified)
    }

    if (typeFilter !== 'ALL') {
      list = list.filter((p) => (p.type || '').toUpperCase() === typeFilter)
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => (a.price || 0) - (b.price || 0))
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => (b.price || 0) - (a.price || 0))
    } else if (sortBy === 'area-desc') {
      list.sort(
        (a, b) =>
          extractDisplayAreaSqft(b.area_sqft, b.title).sqft -
          extractDisplayAreaSqft(a.area_sqft, a.title).sqft
      )
    }

    return list
  }, [rawItems, verifiedOnly, typeFilter, sortBy])

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <RealtimePropertiesListener />

      {/* Header Band */}
      <div className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900/60">
        <div className="container mx-auto px-4 py-7 sm:py-9 max-w-7xl flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <ArchitecturalSectionHeader
            as="h1"
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          <div className="inline-flex items-center gap-2 rounded-full border border-surface-200 dark:border-surface-800 bg-surface-50 dark:bg-surface-900 px-4 py-2 text-xs font-bold text-surface-800 dark:text-surface-200 shrink-0 self-start sm:self-auto">
            <Building2 className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
            <span className="tabular-nums">
              {items.length} {items.length === 1 ? 'Listing' : 'Listings'}
            </span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 sm:py-8 max-w-7xl">
        <Suspense
          fallback={
            <div className="h-24 animate-pulse bg-surface-200/70 dark:bg-surface-800 rounded-2xl mb-6" />
          }
        >
          <PropertyFilters showBhk={showBhk} showRadius={showRadius} />
        </Suspense>

        {/* Client Presentation Toolbar: Type Chips + Verified Toggle + Sort */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL' as const, label: 'All Types' },
              { id: 'PLOT' as const, label: 'Plots / Land' },
              { id: 'VILLA' as const, label: 'Villas' },
              { id: 'APARTMENT' as const, label: 'Apartments' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                  typeFilter === tab.id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-surface-200 bg-white text-surface-700 hover:border-brand-400 dark:border-surface-800 dark:bg-surface-900 dark:text-surface-300'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setVerifiedOnly((prev) => !prev)}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors ${
                verifiedOnly
                  ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                  : 'border-surface-200 bg-white text-surface-700 hover:border-brand-400 dark:border-surface-800 dark:bg-surface-900 dark:text-surface-300'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              <span>Verified Only</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-surface-500" />
            <select
              aria-label="Sort properties"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 rounded-xl border border-surface-200 bg-white px-3 text-xs font-semibold text-surface-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-surface-800 dark:bg-surface-900 dark:text-white"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="area-desc">Area: Largest First</option>
            </select>
          </div>
        </div>

        {/* Listings First */}
        <DiscoveryGridTransition filterKey={`${filterKey}-${verifiedOnly}-${typeFilter}-${sortBy}`}>
          {items.length === 0 ? (
            <ArchitecturalPanel
              elevation="1"
              className="flex flex-col items-center justify-center py-12 px-5 text-center"
            >
              <div className="w-14 h-14 bg-surface-100 dark:bg-surface-800 rounded-2xl flex items-center justify-center mb-4">
                <Search className="h-7 w-7 text-surface-400" />
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white mb-2">
                No Matching Properties Found
              </h2>
              <p className="text-surface-600 dark:text-surface-400 text-center max-w-md mb-6 text-sm sm:text-base">
                {emptyDescription}
              </p>

              {/* Helpful Nearby Bengaluru Areas */}
              <div className="mb-6 max-w-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-surface-500 mb-2.5">
                  Try Nearby Bengaluru Corridors
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {SITE_CONFIG.localities.primary.map((loc) => (
                    <Link
                      key={loc.name}
                      href={`/buy?search=${encodeURIComponent(loc.name)}`}
                      className="min-h-[36px] inline-flex items-center rounded-full border border-surface-200 bg-surface-50 px-3.5 py-1 text-xs font-semibold text-surface-700 hover:border-brand-500 hover:text-brand-700 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200"
                    >
                      {loc.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href={resetHref}>
                  <Button variant="outline" className="h-11 rounded-xl font-semibold px-5">
                    Reset Filters
                  </Button>
                </Link>
                {verifiedOnly || typeFilter !== 'ALL' ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setVerifiedOnly(false)
                      setTypeFilter('ALL')
                    }}
                    className="h-11 rounded-xl font-semibold px-5"
                  >
                    Show All ({rawItems.length})
                  </Button>
                ) : null}
                <a
                  href={buildWhatsAppUrl(
                    'Hello Nestara Estates, I did not find what I was looking for in search. Can your Bengaluru advisor help?'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    WhatsApp Concierge
                  </Button>
                </a>
              </div>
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
                  isVerified={property.is_verified || property.verification_status === 'VERIFIED'}
                  verificationStatus={property.verification_status}
                  verificationChecks={property.verification_checks}
                  propertyType={property.type ?? null}
                  purpose={property.purpose}
                />
              ))}
            </div>
          )}
        </DiscoveryGridTransition>

        {/* Bengaluru Locality Proof & Verification Band */}
        <ArchitecturalPanel elevation="1" className="mt-10 p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brass-600 dark:text-brass-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Bengaluru Verification &amp; Localities
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white">
                Explore Key Bengaluru Corridors With Document Clarity
              </h2>
              <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                Looking for plots, land parcels, or villas in a specific belt? Pick a corridor below or speak directly with our Bengaluru advisory desk.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {SITE_CONFIG.localities.primary.map((loc) => (
                  <Link
                    key={loc.name}
                    href={`/buy?search=${encodeURIComponent(loc.name)}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-surface-200 bg-surface-50 px-3.5 py-1 text-xs font-semibold text-surface-700 hover:border-brand-500 hover:text-brand-700 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200"
                  >
                    <MapPin className="h-3 w-3 text-brand-600" />
                    <span>{loc.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
              <Link href="/verification" className="w-full sm:w-auto lg:w-full">
                <Button variant="outline" className="w-full h-11 rounded-xl border-surface-300 font-semibold justify-between">
                  <span>View 4-Step Verification Checklist</span>
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <a
                href={buildWhatsAppUrl('Hello Nestara Estates, I need help shortlisting verified Bengaluru properties.')}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto lg:w-full"
              >
                <Button className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Chat With Bengaluru Advisor
                </Button>
              </a>
            </div>
          </div>
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
