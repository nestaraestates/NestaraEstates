import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Inbox as InboxIcon, ShoppingBag, Store, ArrowRight, MessageSquare } from 'lucide-react'
import { BuyerDirectChat } from '@/components/buyer/BuyerDirectChat'
import { SellerDirectChat } from '@/components/seller/SellerDirectChat'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { formatDisplayLocation, formatDisplayTitle } from '@/lib/listingFormat'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Messages Hub',
}

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const resolvedParams = await searchParams
  const view = typeof resolvedParams.view === 'string' ? resolvedParams.view : 'buyer'
  const openChat = typeof resolvedParams.openChat === 'string' ? resolvedParams.openChat : ''

  // Fetch profile & inbox datasets in parallel to reduce load latency
  const [profileRes, buyerRes, sellerPropsRes, sellerLeadsRes] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).single(),
    supabase
      .from('enquiries')
      .select('id, message, status, created_at, properties(id, title, location, city)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('properties')
      .select('id, title, location, city, status, is_verified')
      .eq('owner_id', user.id),
    supabase
      .from('enquiries')
      .select('id, message, status, created_at, properties!inner(id, title)')
      .eq('properties.owner_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  const profile = profileRes.data
  if (profile?.role === 'admin' || profile?.role === 'ADMIN') {
    redirect('/admin/crm')
  }

  const buyerEnquiries = buyerRes.data
  const sellerProperties = sellerPropsRes.data
  const sellerLeads = sellerLeadsRes.data

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-7 max-w-5xl flex items-center gap-4">
          <div className="bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 p-3.5 rounded-2xl border border-brand-200 dark:border-brand-800">
            <InboxIcon className="h-6 w-6" />
          </div>
          <ArchitecturalSectionHeader
            as="h1"
            eyebrow="Direct Communications"
            title="Messages Hub"
            description="Manage your buyer and seller conversations with Nestara advisors."
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-7 max-w-5xl space-y-6">
        {/* Segmented Tabs with explicit paths */}
        <div className="grid grid-cols-2 gap-3.5">
          <Link
            href="/inbox?view=buyer"
            className={`flex min-h-[52px] items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 arch-transition font-bold text-sm sm:text-base ${
              view !== 'seller'
                ? 'border-brand-600 bg-brand-50 text-brand-700 arch-elevation-1 dark:bg-brand-950/50 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 hover:border-surface-300'
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            <span>Buyer Inbox</span>
          </Link>
          <Link
            href="/inbox?view=seller"
            className={`flex min-h-[52px] items-center justify-center gap-2.5 p-3.5 rounded-2xl border-2 arch-transition font-bold text-sm sm:text-base ${
              view === 'seller'
                ? 'border-brass-500 bg-brass-50 text-brass-700 arch-elevation-1 dark:bg-brass-700/20 dark:text-brass-300'
                : 'border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 hover:border-surface-300'
            }`}
          >
            <Store className="h-5 w-5" />
            <span>Seller Inbox</span>
          </Link>
        </div>

        <ArchitecturalPanel key={view} elevation="2" className="p-5 sm:p-6 min-h-[260px]">
          {view !== 'seller' && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-surface-900 dark:text-white flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-600" /> My Buying Enquiries
              </h2>

              {!buyerEnquiries || buyerEnquiries.length === 0 ? (
                <div className="text-center py-8 px-4 border-2 border-dashed border-surface-200 dark:border-surface-800 rounded-2xl">
                  <MessageSquare className="h-9 w-9 text-surface-300 mx-auto mb-2.5" />
                  <p className="text-surface-600 dark:text-surface-400 text-sm font-medium">
                    You haven&apos;t enquired about any properties yet.
                  </p>
                  <Link
                    href="/buy"
                    className="text-brand-600 dark:text-brand-400 font-semibold text-sm mt-2 inline-flex items-center gap-1 hover:underline"
                  >
                    Browse Bengaluru Properties <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {(buyerEnquiries as unknown as {
                    id: string
                    message: string | null
                    status: string
                    created_at: string
                    properties: { id: string; title: string; location: string; city: string } | null
                  }[]).map((enq) => {
                    if (!enq.properties) return null
                    return (
                      <ArchitecturalPanel key={enq.id} elevation="1" className="p-5">
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                          <div>
                            <Link
                              href={`/property/${enq.properties.id}`}
                              className="font-bold text-lg text-brand-700 dark:text-brand-400 hover:underline"
                            >
                              {formatDisplayTitle(enq.properties.title)}
                            </Link>
                            <p className="text-sm text-surface-500 mb-2">
                              {formatDisplayLocation(enq.properties.location, enq.properties.city)}
                            </p>
                            <div className="bg-surface-50 dark:bg-surface-950 p-3 rounded-xl border border-surface-100 dark:border-surface-800 italic text-sm text-surface-600 dark:text-surface-300">
                              &ldquo;{enq.message}&rdquo;
                            </div>
                          </div>
                          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                            <span className="px-3 py-1 bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 rounded-full text-xs font-bold uppercase">
                              {enq.status}
                            </span>
                            <span className="text-xs text-surface-400 font-medium tabular-nums">
                              {new Date(enq.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                          <BuyerDirectChat
                            initialEnquiryId={enq.id}
                            propertyId={enq.properties.id}
                            buyerId={user.id}
                            autoOpen={openChat === enq.id}
                          />
                        </div>
                      </ArchitecturalPanel>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {view === 'seller' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-surface-900 dark:text-white mb-1.5 flex items-center gap-2">
                  <Store className="h-5 w-5 text-brass-600" /> Direct Property Support
                </h2>
                <p className="text-sm text-surface-500 mb-4">
                  Chat with Nestara agents directly regarding your listed properties and verification checks.
                </p>

                {!sellerProperties || sellerProperties.length === 0 ? (
                  <div className="text-center py-8 px-4 border-2 border-dashed border-surface-200 dark:border-surface-800 rounded-2xl">
                    <p className="text-surface-600 dark:text-surface-400 text-sm font-medium">
                      You haven&apos;t listed any properties to sell yet.
                    </p>
                    <Link
                      href="/list-property"
                      className="text-brand-600 dark:text-brand-400 font-semibold text-sm mt-2 inline-flex items-center gap-1 hover:underline"
                    >
                      List a Property <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    {sellerProperties.map((prop: { id: string; title: string; city: string }) => (
                      <ArchitecturalPanel
                        key={prop.id}
                        elevation="1"
                        className="p-5 flex flex-col justify-between"
                      >
                        <div>
                          <h3 className="font-bold text-surface-900 dark:text-white line-clamp-1">
                            {formatDisplayTitle(prop.title)}
                          </h3>
                          <p className="text-xs text-surface-500 mb-3">{prop.city}</p>
                        </div>
                        <SellerDirectChat
                          propertyId={prop.id}
                          sellerId={user.id}
                          autoOpen={openChat === prop.id}
                        />
                      </ArchitecturalPanel>
                    ))}
                  </div>
                )}
              </div>

              {sellerLeads && sellerLeads.length > 0 && (
                <div className="pt-6 border-t border-surface-200 dark:border-surface-800">
                  <h2 className="text-lg font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-brass-600" /> Buyer Leads on Your Properties
                  </h2>
                  <div className="space-y-4">
                    {(sellerLeads as unknown as {
                      id: string
                      created_at: string
                      properties: { id: string; title: string }
                    }[]).map((lead) => (
                      <ArchitecturalPanel
                        key={lead.id}
                        elevation="1"
                        className="p-5 bg-brass-50/40 dark:bg-brass-700/15 border-brass-200/70 dark:border-brass-600/40"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-bold text-brass-700 dark:text-brass-300">
                            Lead for: {formatDisplayTitle(lead.properties.title)}
                          </span>
                          <span className="text-xs text-surface-500 tabular-nums">
                            {new Date(lead.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-surface-600 dark:text-surface-400">
                          An agent is handling a buyer enquiry for this property and will coordinate once an offer is ready.
                        </p>
                        <div className="mt-4">
                          <SellerDirectChat
                            propertyId={lead.properties.id}
                            sellerId={user.id}
                            autoOpen={openChat === lead.properties.id}
                          />
                        </div>
                      </ArchitecturalPanel>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
