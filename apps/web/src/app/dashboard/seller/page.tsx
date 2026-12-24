import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { SellerDirectChat } from '@/components/seller/SellerDirectChat'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { Building2, ShieldCheck, MessageSquare, Plus, Store } from 'lucide-react'
import { formatDisplayTitle, resolveEffectiveVerification } from '@/lib/listingFormat'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Seller Dashboard',
}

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
        id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose, status,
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
  const verifiedCount =
    properties?.filter((p) => resolveEffectiveVerification(p).isVerified).length ?? 0
  const leadCount = enquiries?.length ?? 0

  return (
    <div key={tab} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-surface-100 dark:border-surface-800">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Seller Experience
          </span>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-surface-900 dark:text-white tracking-tight mt-0.5">
            {tab === 'inbox' ? 'Seller Inbox' : 'My Listings'}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/seller?tab=listings"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              tab !== 'inbox'
                ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800 text-surface-600 dark:text-surface-400'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>My Listings</span>
          </Link>
          <Link
            href="/dashboard/seller?tab=inbox"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              tab === 'inbox'
                ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800 text-surface-600 dark:text-surface-400'
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            <span>Seller Inbox ({leadCount})</span>
          </Link>
          <Link href="/list-property">
            <Button className="h-10 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-sm font-semibold">
              <Plus className="h-4 w-4 mr-1.5" />
              Add Property
            </Button>
          </Link>
        </div>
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
          <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/50 text-brand-600 dark:text-brand-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">Verified</p>
            <p className="text-xl font-black tabular-nums text-surface-900 dark:text-white">{verifiedCount}</p>
          </div>
        </ArchitecturalPanel>

        <ArchitecturalPanel elevation="1" className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-brass-50 dark:bg-brass-700/20 text-brass-600 dark:text-brass-300">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">Leads</p>
            <p className="text-xl font-black tabular-nums text-surface-900 dark:text-white">{leadCount}</p>
          </div>
        </ArchitecturalPanel>
      </div>

      {tab !== 'inbox' && (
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
            verification_status?: string | null
            verification_checks?: Record<string, unknown> | null
            type?: string | null
            purpose: 'BUY' | 'RENT'
            status: string
            property_media?: { url: string; media_type: string }[] | null
          }) => (
            <div key={property.id} className="relative space-y-3">
              <div className="absolute top-3 right-14 z-20">
                <span
                  className={`px-2.5 py-1 text-[10px] font-bold rounded-full text-white shadow-sm ${
                    property.status === 'AVAILABLE' ? 'bg-brand-600' : 'bg-red-600'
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
                  '/showcase/build-4-final.webp'
                }
                isVerified={property.is_verified || property.verification_status === 'VERIFIED'}
                verificationStatus={property.verification_status}
                verificationChecks={property.verification_checks}
                propertyType={property.type ?? null}
                purpose={property.purpose}
              />

              <div className="flex flex-wrap gap-2 justify-center items-center">
                <SellerDirectChat propertyId={property.id} sellerId={user.id} />
              </div>
            </div>
          ))}

          {(!properties || properties.length === 0) && (
            <ArchitecturalPanel elevation="1" className="col-span-full border-dashed border-2 py-8 px-5 text-center">
              <Building2 className="h-9 w-9 text-surface-300 mx-auto mb-3" />
              <p className="text-surface-600 dark:text-surface-400 text-sm mb-4">
                You haven&apos;t listed any properties yet.
              </p>
              <Link href="/list-property">
                <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold h-10 px-5">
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
            className="p-5 bg-brass-50/70 dark:bg-brass-700/15 border-brass-200 dark:border-brass-600/40"
          >
            <h3 className="font-bold text-brass-700 dark:text-brass-300 mb-1">
              Nestara Negotiation Shield Active
            </h3>
            <p className="text-sm text-surface-700 dark:text-surface-300">
              We protect your privacy. Nestara Agents handle direct buyer screening and verification queries before sharing qualified offers.
            </p>
          </ArchitecturalPanel>

          {!enquiries || enquiries.length === 0 ? (
            <ArchitecturalPanel elevation="1" className="border-dashed border-2 py-8 px-5 text-center">
              <MessageSquare className="h-9 w-9 text-surface-300 mx-auto mb-3" />
              <p className="text-surface-600 dark:text-surface-400 text-sm mb-4">
                No buyer leads received yet.
              </p>
              <Link href="/dashboard/seller?tab=listings">
                <Button variant="outline" className="rounded-xl font-semibold h-10 px-5">
                  View My Listings
                </Button>
              </Link>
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
                          {formatDisplayTitle(enq.properties?.title)}
                        </Link>
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-brass-50 text-brass-700 border border-brass-200 dark:bg-brass-700/20 dark:text-brass-300 font-bold text-xs rounded-full uppercase">
                      {enq.status || 'Nestara Agent Reviewing'}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-surface-600 dark:text-surface-400">
                      A Nestara advisor is handling this lead and will coordinate directly when ready.
                    </p>
                    <p className="text-xs text-surface-400 mt-2 mb-2 sm:mb-0 tabular-nums">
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
