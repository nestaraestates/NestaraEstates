import { createStaticClient } from '@/utils/supabase/static'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Briefcase, ShieldCheck, Camera, User } from 'lucide-react'
import { formatIndianNumber } from '@/utils/format'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ProfessionalsFilter } from './ProfessionalsFilter'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { DiscoveryGridTransition } from '@/components/properties/DiscoveryGridTransition'

export const metadata: Metadata = {
  title: 'Hire Real Estate Professionals - Builders, Designers & Transporters',
  description: 'Find and hire verified home construction contractors, interior designers, architects, and logistics professionals on Nestara Estates.',
  keywords: [
    'hire builders',
    'interior designers India',
    'construction contractors',
    'home renovation services',
    'transporters packers movers',
    'hire architect',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/professionals',
  },
}

interface ProfessionalItem {
  id: string
  company_name: string | null
  category: string
  sub_category: string | null
  years_experience: number | null
  base_price_amount: number | null
  pricing_model: string | null
  verification_level: number
  profiles?: { full_name: string | null; avatar_url: string | null } | null
  professional_portfolios?: { media_urls: string[] }[] | null
}

export default async function ProfessionalsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const resolvedParams = await searchParams
  const category = typeof resolvedParams.category === 'string' ? resolvedParams.category : ''
  const search = typeof resolvedParams.search === 'string' ? resolvedParams.search : ''

  const supabase = createStaticClient()

  let query = supabase
    .from('professional_profiles')
    .select(`
      *,
      profiles (full_name, avatar_url),
      professional_portfolios (media_urls)
    `)
    .eq('is_available', true)

  if (category && category !== 'ALL') {
    query = query.eq('category', category)
  }
  if (search) {
    query = query.ilike('company_name', `%${search}%`)
  }

  const { data: professionals, error } = (await query) as unknown as {
    data: ProfessionalItem[] | null
    error: unknown
  }

  const filterKey = JSON.stringify({ category, search })

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 sm:py-10 max-w-7xl">
          <ArchitecturalSectionHeader
            eyebrow="Nestara Pro Directory"
            title="Global Service Directory"
            description="Find verified experts to design, build, renovate, and transport across your projects."
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="flex flex-col gap-8 md:flex-row">
          {/* Sidebar Filters */}
          <div className="w-full md:w-72 shrink-0">
            <ProfessionalsFilter defaultCategory={category} defaultSearch={search} />
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {Boolean(error) && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl mb-6 border border-red-200">
                Error loading professionals.
              </div>
            )}

            <DiscoveryGridTransition filterKey={filterKey}>
              {!professionals || professionals.length === 0 ? (
                <ArchitecturalPanel elevation="1" className="text-center py-14 px-6">
                  <p className="text-surface-500 dark:text-surface-400">
                    No professionals found matching your criteria.
                  </p>
                </ArchitecturalPanel>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {professionals.map((pro) => {
                    const name = pro.company_name || pro.profiles?.full_name || 'Unknown'
                    const firstMedia =
                      pro.professional_portfolios &&
                      pro.professional_portfolios.length > 0 &&
                      pro.professional_portfolios[0].media_urls.length > 0
                        ? pro.professional_portfolios[0].media_urls[0]
                        : null

                    return (
                      <Card
                        key={pro.id}
                        className="group overflow-hidden rounded-2xl border border-surface-200/90 dark:border-surface-800 bg-white dark:bg-surface-900 arch-elevation-1 arch-transition hover:arch-elevation-3 hover:-translate-y-1 flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-surface-100 dark:bg-surface-800 relative overflow-hidden">
                          {firstMedia ? (
                            <img
                              src={firstMedia}
                              alt={name}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                          ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-surface-400">
                              <Camera className="w-8 h-8 mb-2 opacity-50" />
                              <span className="text-xs">No Portfolio</span>
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/35 to-transparent" />
                          {pro.verification_level > 2 && (
                            <div
                              title="Verified Professional"
                              className="absolute top-3 right-3 bg-brand-600/95 text-white p-1.5 rounded-full shadow-md backdrop-blur-sm border border-white/20"
                            >
                              <ShieldCheck className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5 flex-1 flex flex-col">
                          <div className="flex gap-3 items-start mb-3">
                            {pro.profiles?.avatar_url ? (
                              <img
                                src={pro.profiles.avatar_url}
                                alt={name}
                                loading="lazy"
                                decoding="async"
                                className="w-10 h-10 rounded-full object-cover border border-surface-200 shadow-sm shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-surface-100 dark:bg-surface-800 flex items-center justify-center shrink-0 shadow-sm">
                                <User className="w-5 h-5 text-surface-500" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                                {pro.category} {pro.sub_category ? `- ${pro.sub_category}` : ''}
                              </div>
                              <h3 className="font-bold text-lg leading-tight line-clamp-1 text-surface-900 dark:text-white">
                                {name}
                              </h3>
                            </div>
                          </div>

                          <div className="space-y-2 mt-1 text-sm text-surface-600 dark:text-surface-400">
                            <div className="flex items-center gap-2">
                              <Briefcase className="w-4 h-4 text-brand-500 shrink-0" />
                              <span>{pro.years_experience ?? 0} Years Experience</span>
                            </div>
                            {pro.base_price_amount && (
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-surface-900 dark:text-white tabular-nums">
                                  ₹{formatIndianNumber(pro.base_price_amount)}
                                </span>
                                <span className="text-xs">
                                  {pro.pricing_model === 'PER_HOUR'
                                    ? '/ hr'
                                    : pro.pricing_model === 'PER_SQFT'
                                      ? '/ sq.ft'
                                      : ''}
                                </span>
                              </div>
                            )}
                          </div>

                          <Link href={`/professionals/${pro.id}`} className="block mt-auto pt-4">
                            <Button className="w-full h-10 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
                              View Profile
                            </Button>
                          </Link>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              )}
            </DiscoveryGridTransition>
          </div>
        </div>
      </div>
    </div>
  )
}
