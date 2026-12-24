import type { Metadata } from 'next'
import { createStaticClient } from '@/utils/supabase/static'
import {
  DiscoveryListingView,
  type DiscoveryPropertyItem,
} from '@/components/properties/DiscoveryListingView'

export const metadata: Metadata = {
  title: 'Commercial Properties for Sale & Lease - Offices, Retail & Land',
  description: 'Find prime commercial spaces, retail shops, offices, and plots for lease or purchase across top business districts on Nestara Estates.',
  keywords: [
    'commercial real estate',
    'office space for rent',
    'commercial shops for sale',
    'industrial plots',
    'commercial lease',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/commercial',
  },
}

export default async function CommercialPropertiesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams
  const search = typeof resolvedParams.search === 'string' ? resolvedParams.search : ''
  const minPrice = typeof resolvedParams.minPrice === 'string' ? resolvedParams.minPrice : ''
  const maxPrice = typeof resolvedParams.maxPrice === 'string' ? resolvedParams.maxPrice : ''

  const supabase = createStaticClient()

  let query = supabase
    .from('properties')
    .select(`
      id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose,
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

  const { data: properties } = (await query) as unknown as {
    data: DiscoveryPropertyItem[] | null
  }

  const filterKey = JSON.stringify({ search, minPrice, maxPrice })

  return (
    <DiscoveryListingView
      eyebrow="Commercial Portfolio"
      title="Commercial Properties"
      description="Discover verified offices, retail spaces, and commercial plots for sale or lease."
      filterKey={filterKey}
      properties={properties}
      showBhk={false}
      emptyDescription="No commercial properties matched your criteria. Try adjusting your search or budget range."
      resetHref="/commercial"
    />
  )
}
