import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { BuyerDirectChat } from '@/components/buyer/BuyerDirectChat'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { Heart, MessageSquare, ArrowRight } from 'lucide-react'
import { formatDisplayLocation, formatDisplayTitle } from '@/lib/listingFormat'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Buyer Dashboard',
}

export default async function BuyerDashboard({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>
}) {
  const resolvedParams = await searchParams
  const tab = resolvedParams.tab || 'enquiries'

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in.</div>
  }

  const [{ data: enquiries }, { data: savedProps }] = await Promise.all([
    supabase
      .from('enquiries')
      .select(`
        id, message, status, created_at,
        properties ( id, title, location, city, price )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('saved_properties')
      .select(`
        id,
        property_id,
        properties (
          id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose, status,
          property_media ( url, media_type )
        )
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  const enquiryCount = enquiries?.length ?? 0
  const savedCount = savedProps?.length ?? 0

  return (
    <div key={tab} className="space-y-6">
      {/* Header + Quick KPI Chips */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-surface-100 dark:border-surface-800">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Buyer Experience
          </span>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-surface-900 dark:text-white tracking-tight mt-0.5">
            {tab === 'saved' ? 'Saved Properties' : 'My Enquiries'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/buyer?tab=enquiries"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              tab !== 'saved'
                ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800 text-surface-600 dark:text-surface-400'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span className="tabular-nums">{enquiryCount} Enquiries</span>
          </Link>
          <Link
            href="/dashboard/buyer?tab=saved"
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
              tab === 'saved'
                ? 'border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800 text-surface-600 dark:text-surface-400'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            <span className="tabular-nums">{savedCount} Saved</span>
          </Link>
        </div>
      </div>

      {tab === 'enquiries' && (
        <div className="space-y-4">
          {(enquiries as unknown as {
            id: string
            message: string | null
            status: string
            created_at: string
            properties: { id: string; title: string; location: string; city: string; price: number } | null
          }[] | null)?.map((enquiry) => {
            if (!enquiry.properties) return null
            return (
              <ArchitecturalPanel key={enquiry.id} elevation="1" className="p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                  <div>
                    <Link
                      href={`/property/${enquiry.properties.id}`}
                      className="font-bold text-lg hover:underline text-brand-600 dark:text-brand-400"
                    >
                      {formatDisplayTitle(enquiry.properties.title)}
                    </Link>
                    <p className="text-sm text-surface-500 dark:text-surface-400 mt-0.5">
                      {formatDisplayLocation(enquiry.properties.location, enquiry.properties.city)}
                    </p>
                    {enquiry.message && (
                      <p className="text-sm mt-2.5 italic text-surface-600 dark:text-surface-300 bg-surface-50 dark:bg-surface-950 rounded-xl px-3.5 py-2.5 border border-surface-100 dark:border-surface-800">
                        &ldquo;{enquiry.message}&rdquo;
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                    <span className="px-2.5 py-1 bg-brass-50 text-brass-700 border border-brass-200 dark:bg-brass-700/20 dark:text-brass-300 rounded-full text-xs font-bold uppercase tracking-wider">
                      {enquiry.status}
                    </span>
                    <span className="text-xs text-surface-400 tabular-nums">
                      {new Date(enquiry.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="w-full flex justify-end pt-3 border-t border-surface-100 dark:border-surface-800">
                  <BuyerDirectChat
                    initialEnquiryId={enquiry.id}
                    propertyId={enquiry.properties.id}
                    buyerId={user.id}
                  />
                </div>
              </ArchitecturalPanel>
            )
          })}

          {(!enquiries || enquiries.length === 0) && (
            <ArchitecturalPanel elevation="1" className="py-8 px-5 text-center">
              <MessageSquare className="h-9 w-9 text-surface-300 mx-auto mb-3" />
              <p className="text-surface-600 dark:text-surface-400 text-sm mb-4">
                You haven&apos;t made any property enquiries yet.
              </p>
              <Link href="/buy">
                <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold h-10 px-5">
                  Explore Verified Homes <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </ArchitecturalPanel>
          )}
        </div>
      )}

      {tab === 'saved' && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(savedProps as unknown as {
            id: string
            properties: {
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
              property_media?: { url: string; media_type: string }[] | null
            } | null
          }[] | null)?.map((saved) => {
            const property = saved.properties
            if (!property) return null
            return (
              <PropertyCard
                key={saved.id}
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
                isFavorited={true}
              />
            )
          })}

          {(!savedProps || savedProps.length === 0) && (
            <ArchitecturalPanel elevation="1" className="col-span-full py-8 px-5 text-center">
              <Heart className="h-9 w-9 text-surface-300 mx-auto mb-3" />
              <p className="text-surface-600 dark:text-surface-400 text-sm mb-4">
                You haven&apos;t saved any properties yet. Tap the heart icon on any listing to shortlist it here.
              </p>
              <Link href="/buy">
                <Button className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold h-10 px-5">
                  Browse Bengaluru Properties <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </ArchitecturalPanel>
          )}
        </div>
      )}
    </div>
  )
}
