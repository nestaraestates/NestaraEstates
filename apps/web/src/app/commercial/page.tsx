import type { Metadata } from 'next'
import { Suspense } from "react";
import { createStaticClient } from '@/utils/supabase/static'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Filter } from 'lucide-react'

import { PropertyFilters } from '@/components/properties/PropertyFilters'
import { RealtimePropertiesListener } from '@/components/properties/RealtimePropertiesListener'

export const metadata: Metadata = {
  title: 'Commercial Properties for Sale & Lease - Offices, Retail & Land',
  description: 'Find prime commercial spaces, retail shops, offices, and plots for lease or purchase across top business districts on Nestara Estates.',
  keywords: [
    'commercial real estate',
    'office space for rent',
    'commercial shops for sale',
    'industrial plots',
    'commercial lease',
    'Nestara Estates'
  ],
  alternates: {
    canonical: '/commercial',
  },
}

export default async function CommercialPropertiesPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const resolvedParams = await searchParams;
  const search = typeof resolvedParams.search === 'string' ? resolvedParams.search : ''
  const minPrice = typeof resolvedParams.minPrice === 'string' ? resolvedParams.minPrice : ''
  const maxPrice = typeof resolvedParams.maxPrice === 'string' ? resolvedParams.maxPrice : ''

  const supabase = createStaticClient()

  let query = supabase
    .from('properties')
    .select(`
      id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, purpose,
      property_media ( url, media_type )
    `)
    .eq('property_type', 'COMMERCIAL')
    .eq('status', 'AVAILABLE')
    .neq('verification_status', 'REJECTED')
    .order('created_at', { ascending: false })

  if (search) {
    let orQuery = `title.ilike.%${search}%,city.ilike.%${search}%,location.ilike.%${search}%`
    if (search.length >= 3) {
      const partial = search.substring(0, 3)
      orQuery += `,title.ilike.%${partial}%,city.ilike.%${partial}%,location.ilike.%${partial}%`
    }
    query = query.or(orQuery)
  }
  if (minPrice) {
    query = query.gte('price', parseInt(minPrice))
  }
  if (maxPrice) {
    query = query.lte('price', parseInt(maxPrice))
  }

  const { data: properties } = await query

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <RealtimePropertiesListener />
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white sm:text-2xl">Commercial Properties</h1>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">Discover premium commercial spaces verified for your business.</p>
      </div>

      <Suspense fallback={<div className="h-20 animate-pulse bg-zinc-100 rounded-xl"></div>}><PropertyFilters /></Suspense>

      {/* Grid - Mobile: 1 col, Tablet: 2 cols, Desktop: 3/4 cols */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {properties?.map((property) => (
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
            imageUrl={property.property_media?.find((m: any) => m.media_type === 'IMAGE')?.url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'}
            isVerified={property.is_verified}
            purpose={property.purpose}
          />
        ))}

        {(!properties || properties.length === 0) && (
          <div className="col-span-full py-12 text-center text-zinc-500">
            No properties found matching your criteria.
          </div>
        )}
      </div>
    </div>
  )
}
