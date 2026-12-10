import { createClient } from '@/utils/supabase/server'
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { SellerDirectChat } from '@/components/seller/SellerDirectChat'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { Building2, ShieldCheck, MessageSquare, Plus } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function SellerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const resolvedParams = await searchParams
  const tab = resolvedParams.tab || 'listings'

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in.</div>
  }

  const [{ data: properties }, { data: enquiries }] = await Promise.all([
    supabase
      .from('properties')
      .select(`
        id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, purpose, status,
        property_media ( url, media_type )
      `)
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('enquiries')
      .select('*, properties!inner(id, title)')
      .eq('properties.owner_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  const listingCount = properties?.length ?? 0
  const verifiedCount = properties?.filter((p) => p.is_verified).length ?? 0
  const leadCount = enquiries?.length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-surface-100 dark:border-surface-800">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Seller Experience
          </span>
          <h1 className="text-2xl font-black text-surface-900 dark:text-white tracking-tight mt-0.5">
            {tab === 'inbox' ? 'Seller Inbox' : 'My Listings'}
          </h1>
        </div>
        <Link href="/list-property">
          <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm font-bold">
            <Plus className="h-4 w-4 mr-1.5" />
            Add New Property
          </Button>
        </Link>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-3 gap-3">
        <ArchitecturalPanel elevation="1" className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">Listings</p>
            <p className="text-xl font-black tabular-nums text-surface-900 dark:text-white">{listingCount}</p>
          </div>
        </ArchitecturalPanel>

        <ArchitecturalPanel elevation="1" className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">Verified</p>
            <p className="text-xl font-black tabular-nums text-surface-900 dark:text-white">{verifiedCount}</p>
          </div>
        </ArchitecturalPanel>

        <ArchitecturalPanel elevation="1" className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">Leads</p>
            <p className="text-xl font-black tabular-nums text-surface-900 dark:text-white">{leadCount}</p>
          </div>
        </ArchitecturalPanel>
      </div>

      {tab === 'listings' && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {properties?.map((property: {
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
            status: string
            property_media?: { url: string; media_type: string }[] | null
          }) => (
            <div key={property.id} className="relative space-y-3">
              <div className="absolute top-3 left-24 z-20">
                <span
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-full text-white shadow-sm ${
                    property.status === 'AVAILABLE' ? 'bg-emerald-600' : 'bg-red-600'
                  }`}
                >
                  {property.status}
                </span>
              </div>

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
                  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'
                }
                isVerified={property.is_verified}
                purpose={property.purpose}
              />

              <div className="flex flex-wrap gap-2 justify-center items-center">
                <SellerDirectChat propertyId={property.id} sellerId={user.id} />
              </div>
            </div>
          ))}

          {(!properties || properties.length === 0) && (
            <ArchitecturalPanel elevation="1" className="col-span-full border-dashed border-2 py-12 text-center">
              <p className="text-surface-500 mb-4">You haven&apos;t listed any properties yet.</p>
              <Link href="/list-property">
                <Button variant="outline" className="rounded-xl font-bold">
                  List a Property Now
                </Button>
              </Link>
            </ArchitecturalPanel>
          )}
        </div>
      )}

      {tab === 'inbox' && (
        <div className="space-y-4">
          <ArchitecturalPanel
            elevation="1"
            className="p-5 bg-amber-50/70 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50"
          >
            <h3 className="font-bold text-amber-800 dark:text-amber-400 mb-1.5">
              Nestara Negotiation Shield Active
            </h3>
            <p className="text-sm text-amber-700 dark:text-amber-500">
              We protect your privacy. Nestara Agents handle all direct communication, filtering out spam and lowball offers so you only see serious buyers.
            </p>
          </ArchitecturalPanel>

          {!enquiries || enquiries.length === 0 ? (
            <ArchitecturalPanel elevation="1" className="border-dashed border-2 py-12 text-center">
              <p className="text-surface-500">No active leads at the moment.</p>
            </ArchitecturalPanel>
          ) : (
            enquiries.map((enq: {
              id: string
              property_id: string
              status: string | null
              created_at: string
              properties?: { id?: string; title?: string } | null
            }) => (
              <ArchitecturalPanel key={enq.id} elevation="1" className="overflow-hidden">
                <CardHeader className="pb-3 border-b border-surface-100 dark:border-surface-800 bg-surface-50/60 dark:bg-surface-900/40">
                  <div className="flex justify-between items-center gap-3">
                    <div>
                      <CardTitle className="text-lg">
                        Buyer Lead #{enq.id.substring(0, 6).toUpperCase()}
                      </CardTitle>
                      <p className="text-sm text-surface-500 mt-1">
                        Interested in:{' '}
                        <Link
                          href={`/property/${enq.property_id}`}
                          className="text-brand-600 dark:text-brand-400 hover:underline font-semibold"
                        >
                          {enq.properties?.title}
                        </Link>
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 font-bold text-xs rounded-full uppercase">
                      {enq.status || 'Nestara Agent Reviewing'}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-surface-600 dark:text-surface-400">
                      A Nestara professional is currently managing this lead. We will call you directly when an official offer is ready to review.
                    </p>
                    <p className="text-xs text-surface-400 mt-2 mb-4 sm:mb-0 tabular-nums">
                      Received: {new Date(enq.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="w-full sm:w-auto flex justify-end shrink-0">
                    <SellerDirectChat
                      propertyId={enq.properties?.id || enq.property_id}
                      sellerId={user.id}
                    />
                  </div>
                </CardContent>
              </ArchitecturalPanel>
            ))
          )}
        </div>
      )}
    </div>
  )
}
