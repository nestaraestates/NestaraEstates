'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, SlidersHorizontal } from 'lucide-react'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export function ProfessionalsFilter({
  defaultCategory,
  defaultSearch,
}: {
  defaultCategory: string
  defaultSearch: string
}) {
  const router = useRouter()
  const [search, setSearch] = useState(defaultSearch)
  const [category, setCategory] = useState(defaultCategory || 'ALL')

  const applyFilters = () => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category && category !== 'ALL') params.set('category', category)
    router.push(`/professionals?${params.toString()}`)
  }

  return (
    <ArchitecturalPanel elevation="2" className="p-5 space-y-6 sticky top-24">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-surface-600 dark:text-surface-400 border-b border-surface-100 dark:border-surface-800 pb-3">
        <SlidersHorizontal className="h-3.5 w-3.5 text-brand-500" />
        <span>Filter Experts</span>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 mb-2.5">Search</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-400" />
          <Input
            placeholder="Company or name..."
            className="pl-9 h-10 rounded-xl bg-surface-50/70 dark:bg-surface-950"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
          />
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 mb-2.5">Category</h3>
        <div className="space-y-2 flex flex-col">
          {['ALL', 'WORKER', 'DESIGNER', 'TRANSPORTER'].map((cat) => {
            const active = category === cat
            return (
              <label
                key={cat}
                className={`flex items-center gap-2.5 cursor-pointer rounded-xl border px-3 py-2 text-sm transition-colors ${
                  active
                    ? 'border-brand-400 bg-brand-50/70 text-brand-800 font-semibold dark:border-brand-700 dark:bg-brand-950/40 dark:text-brand-300'
                    : 'border-surface-200/80 dark:border-surface-800 text-surface-700 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-800/50'
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  checked={active}
                  onChange={() => setCategory(cat)}
                  className="accent-brand-600"
                />
                <span>
                  {cat === 'ALL' ? 'All Categories' : cat.charAt(0) + cat.slice(1).toLowerCase()}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      <Button
        onClick={applyFilters}
        className="w-full h-10 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold shadow-sm"
      >
        Apply Filters
      </Button>
    </ArchitecturalPanel>
  )
}
