import type { Metadata } from 'next'
import { createStaticClient } from '@/utils/supabase/static'
import {
  DiscoveryListingView,
  type DiscoveryPropertyItem,
} from '@/components/properties/DiscoveryListingView'

export const metadata: Metadata = {
  title: 'Rent Apartments, Flats & Houses - Verified Rental Listings',
  description: 'Browse verified rental properties, flats, apartments, and houses with transparent monthly rent and zero brokerage spam on Nestara Estates.',
  keywords: [
    'rent apartments',
    'flats for rent',
    'house rentals',
    'villas for rent',
    'rental properties',
    'verified rentals',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/rent',
  },
}

export default async function RentPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams
  const search = typeof resolvedParams.search === 'string' ? resolvedParams.search : ''
  const minPrice = typeof resolvedParams.minPrice === 'string' ? resolvedParams.minPrice : ''
  const maxPrice = typeof resolvedParams.maxPrice === 'string' ? resolvedParams.maxPrice : ''
  const bhk = typeof resolvedParams.bhk === 'string' ? resolvedParams.bhk : ''

  const supabase = createStaticClient()

  let query = supabase
    .from('properties')
    .select(`
      id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose,
      property_media ( url, media_type )
    `)
    .eq('purpose', 'RENT')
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
  if (bhk) {
    if (bhk === '4') {
      query = query.gte('bhk', 4)
    } else {
      query = query.eq('bhk', parseInt(bhk))
    }
  }

  const { data: properties } = (await query) as unknown as {
    data: DiscoveryPropertyItem[] | null
  }

  const filterKey = JSON.stringify({ search, minPrice, maxPrice, bhk })

  return (
    <DiscoveryListingView
      eyebrow="Verified Rental Portfolio"
      title="Properties for Rent"
      description="Discover premium rental homes verified for your comfort and peace of mind."
      filterKey={filterKey}
      properties={properties}
      emptyDescription="No rental properties matched your criteria. Try clearing or widening your search filters."
      resetHref="/rent"
    />
  )
}
