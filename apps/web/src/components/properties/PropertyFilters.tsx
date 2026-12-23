'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, SlidersHorizontal, MapPin, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react'
import { useLocation } from '@/components/layout/LocationContext'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { SITE_CONFIG } from '@/config/site'

interface PropertyFiltersProps {
  showBhk?: boolean
  showRadius?: boolean
}

export function PropertyFilters({
  showBhk = true,
  showRadius = true,
}: PropertyFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { location } = useLocation()

  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [bhk, setBhk] = useState(searchParams.get('bhk') || '')
  const [radius, setRadius] = useState(searchParams.get('radius') || '')
  const [isLocating, setIsLocating] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const activeFilterCount = [search, minPrice, maxPrice, bhk, radius].filter(Boolean).length

  const navigateWithParams = (overrides?: {
    search?: string
    minPrice?: string
    maxPrice?: string
    bhk?: string
  }) => {
    const nextSearch = overrides?.search !== undefined ? overrides.search : search
    const nextMin = overrides?.minPrice !== undefined ? overrides.minPrice : minPrice
    const nextMax = overrides?.maxPrice !== undefined ? overrides.maxPrice : maxPrice
    const nextBhk = overrides?.bhk !== undefined ? overrides.bhk : bhk

    const params = new URLSearchParams()
    if (nextSearch) params.set('search', nextSearch)
    if (nextMin) params.set('minPrice', nextMin)
    if (nextMax) params.set('maxPrice', nextMax)
    if (nextBhk) params.set('bhk', nextBhk)

    if (radius && location.lat && location.lng) {
      params.set('lat', location.lat.toString())
      params.set('lng', location.lng.toString())
      params.set('radius', radius)
    }

    router.push(`?${params.toString()}`)
  }

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault()

    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (minPrice) params.set('minPrice', minPrice)
    if (maxPrice) params.set('maxPrice', maxPrice)
    if (bhk) params.set('bhk', bhk)

    if (radius) {
      if (location.lat && location.lng) {
        params.set('lat', location.lat.toString())
        params.set('lng', location.lng.toString())
        params.set('radius', radius)
        setMobileFiltersOpen(false)
        router.push(`?${params.toString()}`)
      } else {
        setIsLocating(true)
        navigator.geolocation.getCurrentPosition(
          (position) => {
            params.set('lat', position.coords.latitude.toString())
            params.set('lng', position.coords.longitude.toString())
            params.set('radius', radius)
            setIsLocating(false)
            setMobileFiltersOpen(false)
            router.push(`?${params.toString()}`)
          },
          () => {
            setIsLocating(false)
            alert(
              'Could not get your location. Please select it from the navbar or enable location permissions.'
            )
          }
        )
      }
      return
    }

    setMobileFiltersOpen(false)
    router.push(`?${params.toString()}`)
  }

  const handleClear = () => {
    setSearch('')
    setMinPrice('')
    setMaxPrice('')
    setBhk('')
    setRadius('')
    setMobileFiltersOpen(false)
    router.push('?')
  }

  return (
    <ArchitecturalPanel elevation="1" className="p-4 sm:p-5 mb-6">
      {/* Header + Mobile Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-surface-700 dark:text-surface-300">
          <SlidersHorizontal className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
          <span>Search &amp; Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
              {activeFilterCount} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {location.city && location.city !== 'Anywhere' && (
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
              <MapPin className="h-3 w-3" />
              <span>Area: {location.city}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="md:hidden inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-surface-300 bg-surface-50 px-3 text-xs font-semibold text-surface-800 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
          >
            <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
            {mobileFiltersOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Bengaluru Locality Chips (Always visible & fast one-tap) */}
      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto scrollbar-hide pb-1">
        <button
          type="button"
          onClick={() => {
            setSearch('')
            navigateWithParams({ search: '' })
          }}
          className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
            !search
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-surface-200 bg-surface-50 text-surface-700 hover:border-brand-400 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200'
          }`}
        >
          All Bengaluru
        </button>
        {SITE_CONFIG.localities.primary.map((loc) => {
          const isSelected = search.toLowerCase() === loc.name.toLowerCase()
          return (
            <button
              key={loc.name}
              type="button"
              onClick={() => {
                setSearch(loc.name)
                navigateWithParams({ search: loc.name })
              }}
              className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-surface-200 bg-surface-50 text-surface-700 hover:border-brand-400 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200'
              }`}
            >
              {loc.name}
            </button>
          )
        })}
        {SITE_CONFIG.localities.secondary.map((loc) => {
          const isSelected = search.toLowerCase() === loc.name.toLowerCase()
          return (
            <button
              key={loc.name}
              type="button"
              onClick={() => {
                setSearch(loc.name)
                navigateWithParams({ search: loc.name })
              }}
              className={`min-h-[36px] shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                isSelected
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-surface-200 bg-white text-surface-600 hover:border-brand-400 dark:border-surface-700 dark:bg-surface-900 dark:text-surface-300'
              }`}
            >
              {loc.name}
            </button>
          )
        })}
      </div>

      {/* Collapsible Filter Form (Open on desktop, drawer-style on mobile) */}
      <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} md:block mt-4 pt-4 border-t border-surface-100 dark:border-surface-800 space-y-3`}>
        {/* Budget Preset Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-surface-500 mr-1">Budget:</span>
          {SITE_CONFIG.budgetPresets.map((preset) => {
            const active = minPrice === preset.minPrice && maxPrice === preset.maxPrice
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMinPrice(preset.minPrice)
                  setMaxPrice(preset.maxPrice)
                  navigateWithParams({
                    minPrice: preset.minPrice,
                    maxPrice: preset.maxPrice,
                  })
                }}
                className={`min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-brass-500 bg-brass-50 text-brass-700 dark:bg-brass-700/25 dark:text-brass-200'
                    : 'border-surface-200 bg-surface-50 text-surface-700 hover:border-brass-400 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-300'
                }`}
              >
                {preset.label}
              </button>
            )
          })}
        </div>

        <form
          onSubmit={handleApplyFilters}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="sm:col-span-2 lg:col-span-4 space-y-1.5">
            <label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
              Locality, Title or Type
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-400" />
              <Input
                placeholder="Whitefield, plot, villa, title..."
                className="pl-9 h-11 rounded-xl bg-surface-50 dark:bg-surface-950 border-surface-200 dark:border-surface-800"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
              Min Price (₹)
            </label>
            <Input
              type="number"
              placeholder="₹ 0"
              className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950 border-surface-200 dark:border-surface-800"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
              Max Price (₹)
            </label>
            <Input
              type="number"
              placeholder="Any"
              className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950 border-surface-200 dark:border-surface-800"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          {showBhk && (
            <div className="lg:col-span-1 space-y-1.5">
              <label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
                BHK
              </label>
              <select
                aria-label="Filter by bedrooms"
                className="flex h-11 w-full rounded-xl border border-surface-200 bg-surface-50 px-2.5 py-2 text-sm text-surface-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-surface-800 dark:bg-surface-950 dark:text-white"
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
              >
                <option value="">Any</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>
          )}

          {showRadius && (
            <div className="lg:col-span-1 space-y-1.5">
              <label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
                Radius
              </label>
              <select
                aria-label="Filter by search radius"
                className="flex h-11 w-full rounded-xl border border-surface-200 bg-surface-50 px-2.5 py-2 text-sm text-surface-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-surface-800 dark:bg-surface-950 dark:text-white"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
              >
                <option value="">Any</option>
                <option value="5">5 km</option>
                <option value="10">10 km</option>
                <option value="25">25 km</option>
                <option value="50">50 km</option>
              </select>
            </div>
          )}

          <div className="sm:col-span-2 lg:col-span-2 flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="h-11 rounded-xl px-3 border-surface-300 dark:border-surface-700"
              title="Reset filters"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only sm:ml-1.5">Clear</span>
            </Button>
            <Button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold shadow-sm"
            >
              {isLocating ? 'Locating...' : 'Apply'}
            </Button>
          </div>
        </form>
      </div>
    </ArchitecturalPanel>
  )
}
