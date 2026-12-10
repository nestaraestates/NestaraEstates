'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Scale } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

interface ComparedProperty {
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
  type: string
  description: string | null
  property_media?: { url: string; media_type: string }[] | null
}

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'

export function CompareMatrix() {
  const searchParams = useSearchParams()
  const idsParam = searchParams.get('ids')
  const ids = idsParam ? idsParam.split(',').filter(Boolean) : []

  const [properties, setProperties] = useState<ComparedProperty[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProperties() {
      const currentIds = idsParam ? idsParam.split(',').filter(Boolean) : []
      if (currentIds.length === 0) {
        setProperties([])
        setLoading(false)
        return
      }
      const supabase = createClient()
      const { data } = await supabase
        .from('properties')
        .select(`
          id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, purpose, type, description,
          property_media ( url, media_type )
        `)
        .in('id', currentIds)

      setProperties((data as unknown as ComparedProperty[]) || [])
      setLoading(false)
    }
    void loadProperties()
  }, [idsParam])

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin h-8 w-8 mx-auto border-4 border-brand-500 rounded-full border-t-transparent" />
      </div>
    )
  }

  if (ids.length === 0 || properties.length === 0) {
    return (
      <ArchitecturalPanel elevation="1" className="py-14 px-6 text-center max-w-xl mx-auto">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-brand-50 dark:bg-brand-950/50 flex items-center justify-center text-brand-600 dark:text-brand-400">
          <Scale className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-black mb-2 text-surface-900 dark:text-white">
          Compare Properties
        </h2>
        <p className="text-surface-500 dark:text-surface-400 mb-6">
          You haven&apos;t selected any properties to compare yet. Tap the compare icon on any listing to add it here.
        </p>
        <Link href="/buy">
          <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold h-11 px-6">
            Browse Properties
          </Button>
        </Link>
      </ArchitecturalPanel>
    )
  }

  return (
    <div className="overflow-x-auto pb-8">
      <div className="flex gap-5 min-w-max">
        {properties.map((property) => (
          <div key={property.id} className="w-[340px] flex-shrink-0 space-y-4">
            <PropertyCard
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
                FALLBACK_IMAGE
              }
              isVerified={property.is_verified}
              purpose={property.purpose}
            />

            <ArchitecturalPanel elevation="1" className="overflow-hidden">
              <CardContent className="p-0">
                <div className="grid grid-cols-2 text-sm border-b border-surface-100 dark:border-surface-800">
                  <div className="p-3 bg-surface-50 dark:bg-surface-900/70 font-semibold text-surface-600 dark:text-surface-400">
                    Type
                  </div>
                  <div className="p-3 font-medium text-surface-900 dark:text-white">{property.type}</div>
                </div>
                <div className="grid grid-cols-2 text-sm border-b border-surface-100 dark:border-surface-800">
                  <div className="p-3 bg-surface-50 dark:bg-surface-900/70 font-semibold text-surface-600 dark:text-surface-400">
                    Price
                  </div>
                  <div className="p-3 font-bold text-brand-600 dark:text-brand-400 tabular-nums">
                    {formatIndianCurrencyShort(property.price)}
                  </div>
                </div>
                <div className="grid grid-cols-2 text-sm border-b border-surface-100 dark:border-surface-800">
                  <div className="p-3 bg-surface-50 dark:bg-surface-900/70 font-semibold text-surface-600 dark:text-surface-400">
                    Area
                  </div>
                  <div className="p-3 tabular-nums">{property.area_sqft || 0} sqft</div>
                </div>
                <div className="grid grid-cols-2 text-sm border-b border-surface-100 dark:border-surface-800">
                  <div className="p-3 bg-surface-50 dark:bg-surface-900/70 font-semibold text-surface-600 dark:text-surface-400">
                    Bedrooms
                  </div>
                  <div className="p-3 tabular-nums">{property.bhk || 0}</div>
                </div>
                <div className="grid grid-cols-2 text-sm border-b border-surface-100 dark:border-surface-800">
                  <div className="p-3 bg-surface-50 dark:bg-surface-900/70 font-semibold text-surface-600 dark:text-surface-400">
                    Bathrooms
                  </div>
                  <div className="p-3 tabular-nums">{property.bathrooms || 0}</div>
                </div>
                <div className="grid grid-cols-2 text-sm">
                  <div className="p-3 bg-surface-50 dark:bg-surface-900/70 font-semibold text-surface-600 dark:text-surface-400">
                    Verification
                  </div>
                  <div className="p-3">
                    {property.is_verified ? (
                      <span className="text-brand-600 dark:text-brand-400 font-bold">Verified</span>
                    ) : (
                      <span className="text-surface-500">Unverified</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </ArchitecturalPanel>
          </div>
        ))}
      </div>
    </div>
  )
}
