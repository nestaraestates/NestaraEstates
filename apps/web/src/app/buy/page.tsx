import type { Metadata } from 'next'
import { createStaticClient } from '@/utils/supabase/static'
import {
  DiscoveryListingView,
  type DiscoveryPropertyItem,
} from '@/components/properties/DiscoveryListingView'

export const metadata: Metadata = {
  title: 'Buy Properties & Homes - Verified Real Estate Listings',
  description: 'Explore verified houses, apartments, villas, and residential plots for sale. Filter by budget, BHK, and location on Nestara Estates.',
  keywords: [
    'buy property',
    'houses for sale',
    'apartments for sale',
    'villas for sale',
    'buy land plot',
    'verified property listings',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/buy',
  },
}

export default async function BuyPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams
  const search = typeof resolvedParams.search === 'string' ? resolvedParams.search : ''
  const minPrice = typeof resolvedParams.minPrice === 'string' ? resolvedParams.minPrice : ''
  const maxPrice = typeof resolvedParams.maxPrice === 'string' ? resolvedParams.maxPrice : ''
  const bhk = typeof resolvedParams.bhk === 'string' ? resolvedParams.bhk : ''
  const radius = typeof resolvedParams.radius === 'string' ? parseInt(resolvedParams.radius) : 0
  const lat = typeof resolvedParams.lat === 'string' ? parseFloat(resolvedParams.lat) : 0
  const lng = typeof resolvedParams.lng === 'string' ? parseFloat(resolvedParams.lng) : 0

  const supabase = createStaticClient()

  let query
  if (radius > 0 && lat && lng) {
    query = supabase
      .rpc('get_properties_within_radius', {
        user_lat: lat,
        user_lng: lng,
        radius_km: radius,
      })
      .select(
        'id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose, property_media(url, media_type)'
      )
      .eq('purpose', 'BUY')
      .neq('verification_status', 'REJECTED')
  } else {
    query = supabase
      .from('properties')
      .select(
        'id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose, property_media(url, media_type)'
      )
      .eq('purpose', 'BUY')
      .eq('status', 'AVAILABLE')
      .neq('verification_status', 'REJECTED')
  }
  query = query.order('created_at', { ascending: false })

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

  const filterKey = JSON.stringify({ search, minPrice, maxPrice, bhk, radius, lat, lng })

  return (
    <DiscoveryListingView
      eyebrow="Verified Buy Portfolio"
      title="Properties for Sale"
      description="Find your dream home from our verified listings across apartments, villas, and plots."
      filterKey={filterKey}
      properties={properties}
      emptyDescription="We couldn't find any properties matching your current location or filters. Try adjusting your search radius or price range."
      resetHref="/buy"
    />
  )
}
