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

export const dynamic = 'force-dynamic'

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

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'admin' || profile?.role === 'ADMIN') {
    redirect('/admin/crm')
  }

  const { data: buyerEnquiries } = await supabase
    .from('enquiries')
    .select('id, message, status, created_at, properties(id, title, location, city)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const { data: sellerProperties } = await supabase
    .from('properties')
    .select('id, title, location, city, status, is_verified')
    .eq('owner_id', user.id)

  const { data: sellerLeads } = await supabase
    .from('enquiries')
    .select('id, message, status, created_at, properties!inner(id, title)')
    .eq('properties.owner_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 max-w-5xl flex items-center gap-4">
          <div className="bg-brand-100 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 p-3.5 rounded-2xl arch-elevation-1">
            <InboxIcon className="h-7 w-7" />
          </div>
          <ArchitecturalSectionHeader
            eyebrow="Direct Communications"
            title="Messages Hub"
            description="Manage all your buyer and seller conversations with Nestara Agents."
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
        {/* Segmented Architectural Tabs */}
        <div className="grid grid-cols-2 gap-4">
          <Link
            href="?view=buyer"
            className={`flex items-center justify-center gap-2.5 p-4 rounded-2xl border-2 arch-transition font-bold text-base sm:text-lg ${
              view === 'buyer'
                ? 'border-brand-500 bg-brand-50 text-brand-700 arch-elevation-1 dark:bg-brand-950/50 dark:text-brand-300'
                : 'border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 hover:border-surface-300'
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            Buyer Inbox
          </Link>
          <Link
            href="?view=seller"
            className={`flex items-center justify-center gap-2.5 p-4 rounded-2xl border-2 arch-transition font-bold text-base sm:text-lg ${
              view === 'seller'
                ? 'border-amber-500 bg-amber-50 text-amber-700 arch-elevation-1 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-400 hover:border-surface-300'
            }`}
          >
            <Store className="h-5 w-5" />
            Seller Inbox
          </Link>
        </div>

        <ArchitecturalPanel elevation="2" className="p-5 sm:p-6 min-h-[500px]">
          {view === 'buyer' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-600" /> My Buying Enquiries
              </h2>

              {!buyerEnquiries || buyerEnquiries.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-surface-200 dark:border-surface-800 rounded-2xl">
                  <MessageSquare className="h-10 w-10 text-surface-300 mx-auto mb-3" />
                  <p className="text-surface-500 font-medium">
                    You haven&apos;t enquired about any properties yet.
                  </p>
                  <Link
                    href="/buy"
                    className="text-brand-600 dark:text-brand-400 font-bold mt-2 inline-flex items-center gap-1 hover:underline"
                  >
                    Browse Properties <ArrowRight className="h-4 w-4" />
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
                              {enq.properties.title}
                            </Link>
                            <p className="text-sm text-surface-500 mb-2">
                              {enq.properties.location}, {enq.properties.city}
                            </p>
                            <div className="bg-surface-50 dark:bg-surface-950 p-3 rounded-xl border border-surface-100 dark:border-surface-800 italic text-sm text-surface-600 dark:text-surface-300">
                              &ldquo;{enq.message}&rdquo;
                            </div>
                          </div>
                          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-full text-xs font-bold uppercase">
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
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-surface-900 dark:text-white mb-2 flex items-center gap-2">
                  <Store className="h-5 w-5 text-amber-600" /> Direct Property Support
                </h2>
                <p className="text-sm text-surface-500 mb-4">
                  Chat with Nestara agents directly regarding your listed properties (verification, updates, etc).
                </p>

                {!sellerProperties || sellerProperties.length === 0 ? (
                  <div className="text-center py-10 border-2 border-dashed border-surface-200 dark:border-surface-800 rounded-2xl">
                    <p className="text-surface-500 font-medium">
                      You haven&apos;t listed any properties to sell.
                    </p>
                    <Link
                      href="/list-property"
                      className="text-amber-600 font-bold mt-2 inline-flex items-center gap-1 hover:underline"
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
                            {prop.title}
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
                <div className="pt-8 border-t border-surface-200 dark:border-surface-800">
                  <h2 className="text-xl font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-amber-600" /> Buyer Leads on your Properties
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
                        className="p-5 bg-amber-50/40 dark:bg-amber-950/20 border-amber-200/70 dark:border-amber-900/50"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-bold text-amber-800 dark:text-amber-400">
                            Lead for: {lead.properties.title}
                          </span>
                          <span className="text-xs text-surface-500 tabular-nums">
                            {new Date(lead.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-surface-600 dark:text-surface-400">
                          An agent is actively handling a buyer enquiry for this property. We will contact you once an official offer is prepared.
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
