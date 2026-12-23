'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, MapPin, ArrowRight } from 'lucide-react'
import { SITE_CONFIG } from '@/config/site'

const ALL_LOCALITIES = [
  ...SITE_CONFIG.localities.primary.map((l) => ({ name: l.name, corridor: l.corridor })),
  ...SITE_CONFIG.localities.secondary.map((l) => ({ name: l.name, corridor: l.corridor })),
]

export function HomeSearch() {
  const router = useRouter()
  const [purpose, setPurpose] = useState<'buy' | 'rent'>('buy')
  const [searchQuery, setSearchQuery] = useState('')
  const [propertyFocus, setPropertyFocus] = useState<'' | 'plot' | 'villa' | 'apartment'>('')
  const [bhk, setBhk] = useState('')
  const [budgetIdx, setBudgetIdx] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const filteredLocalities = ALL_LOCALITIES.filter((loc) =>
    !searchQuery.trim()
      ? true
      : loc.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        loc.corridor.toLowerCase().includes(searchQuery.trim().toLowerCase())
  )

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()

    const combinedSearch = [searchQuery.trim(), propertyFocus].filter(Boolean).join(' ')
    if (combinedSearch) params.set('search', combinedSearch)
    if (bhk && propertyFocus !== 'plot') params.set('bhk', bhk)

    if (budgetIdx !== '') {
      const preset = SITE_CONFIG.budgetPresets[Number(budgetIdx)]
      if (preset) {
        if (preset.minPrice) params.set('minPrice', preset.minPrice)
        if (preset.maxPrice) params.set('maxPrice', preset.maxPrice)
      }
    }

    router.push(`/${purpose}?${params.toString()}`)
  }

  return (
    <div ref={containerRef} className="w-full">
      <form onSubmit={handleSearch} className="space-y-3">
        {/* Top Mode & Type Quick Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex bg-surface-100 p-1 rounded-xl border border-surface-200 dark:bg-surface-800 dark:border-surface-700">
            <button
              type="button"
              onClick={() => setPurpose('buy')}
              className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                purpose === 'buy'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-surface-600 hover:text-surface-900 dark:text-surface-300'
              }`}
            >
              Buy
            </button>
            <button
              type="button"
              onClick={() => setPurpose('rent')}
              className={`min-h-[36px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                purpose === 'rent'
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-surface-600 hover:text-surface-900 dark:text-surface-300'
              }`}
            >
              Rent
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: '' as const, label: 'All Types' },
              { id: 'plot' as const, label: 'Plots & Land' },
              { id: 'villa' as const, label: 'Villas' },
              { id: 'apartment' as const, label: 'Apartments' },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setPropertyFocus(item.id)}
                className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                  propertyFocus === item.id
                    ? 'border-brand-600 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-950/60 dark:text-brand-300'
                    : 'border-surface-200 bg-white text-surface-600 hover:border-surface-300 dark:border-surface-700 dark:bg-surface-900 dark:text-surface-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Input Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          {/* Locality Autocomplete */}
          <div className="sm:col-span-5 relative">
            <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-600 pointer-events-none" />
            <Input
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setShowSuggestions(true)
              }}
              placeholder="Bengaluru locality (e.g. Whitefield, Devanahalli)..."
              aria-label="Search Bengaluru locality"
              className="w-full pl-10 h-12 bg-surface-50 border-surface-200 focus-visible:ring-brand-600 rounded-xl text-sm text-surface-900 dark:bg-surface-950 dark:border-surface-800 dark:text-white"
            />

            {showSuggestions && filteredLocalities.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-surface-200 bg-white shadow-xl z-40 py-1.5 max-h-60 overflow-y-auto dark:border-surface-800 dark:bg-surface-900">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-surface-400">
                  Bengaluru Corridors
                </div>
                {filteredLocalities.map((loc) => (
                  <button
                    key={loc.name}
                    type="button"
                    onClick={() => {
                      setSearchQuery(loc.name)
                      setShowSuggestions(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-left text-sm hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                  >
                    <span className="font-medium text-surface-900 dark:text-white">{loc.name}</span>
                    <span className="text-xs text-surface-500">{loc.corridor}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* BHK / Area Config */}
          <div className="sm:col-span-2">
            <select
              aria-label="Select BHK configuration"
              value={propertyFocus === 'plot' ? '' : bhk}
              disabled={propertyFocus === 'plot'}
              onChange={(e) => setBhk(e.target.value)}
              className="h-12 w-full rounded-xl border border-surface-200 bg-surface-50 px-3 text-sm text-surface-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 disabled:opacity-50 dark:border-surface-800 dark:bg-surface-950 dark:text-white"
            >
              <option value="">{propertyFocus === 'plot' ? 'Plot Area' : 'Any BHK'}</option>
              <option value="2">2 BHK</option>
              <option value="3">3 BHK</option>
              <option value="4">4+ BHK</option>
            </select>
          </div>

          {/* Budget Presets */}
          <div className="sm:col-span-3">
            <select
              aria-label="Select budget range"
              value={budgetIdx}
              onChange={(e) => setBudgetIdx(e.target.value)}
              className="h-12 w-full rounded-xl border border-surface-200 bg-surface-50 px-3 text-sm text-surface-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-surface-800 dark:bg-surface-950 dark:text-white"
            >
              <option value="">Budget (₹L / Cr)</option>
              {SITE_CONFIG.budgetPresets.map((preset, idx) => (
                <option key={preset.label} value={String(idx)}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          {/* Submit */}
          <div className="sm:col-span-2">
            <Button
              type="submit"
              className="w-full h-12 px-5 bg-brand-600 hover:bg-brand-700 text-white font-semibold rounded-xl shadow-sm flex items-center justify-center gap-2"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </Button>
          </div>
        </div>

        {/* Quick Locality Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          <span className="text-surface-500 font-medium mr-1">Popular:</span>
          {SITE_CONFIG.localities.primary.map((loc) => (
            <button
              key={loc.name}
              type="button"
              onClick={() => router.push(`/buy?search=${encodeURIComponent(loc.name)}`)}
              className="inline-flex items-center gap-1 rounded-full bg-surface-100 hover:bg-brand-50 hover:text-brand-700 px-2.5 py-1 text-xs font-medium text-surface-700 transition-colors dark:bg-surface-800 dark:text-surface-300 dark:hover:bg-brand-950/60"
            >
              <span>{loc.name}</span>
              <ArrowRight className="h-3 w-3 opacity-60" />
            </button>
          ))}
        </div>
      </form>
    </div>
  )
}
