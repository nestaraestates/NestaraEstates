import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  Phone,
  MessageCircle,
  MapPin,
  ArrowRight,
  FileCheck2,
  Compass,
} from 'lucide-react'
import { createStaticClient } from '@/utils/supabase/static'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { ArchitecturalReveal } from '@/components/FadeIn'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { Hero3DSection } from '@/components/showcase/Homepage3DExperience'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'
import { resolveEffectiveVerification } from '@/lib/listingFormat'

export const revalidate = 60

export const metadata: Metadata = {
  title: {
    absolute: 'Nestara Estates — Verified Plots, Land & Homes in Bengaluru',
  },
  description:
    'Discover verified residential plots, land parcels, villas, and homes in Bengaluru across Whitefield, Sarjapur Road, Electronic City, Hebbal, Devanahalli, and Hoskote.',
  keywords: [
    'Bengaluru real estate',
    'plots in Bengaluru',
    'verified property listings Bengaluru',
    'villas Sarjapur Road',
    'Whitefield land',
    'Devanahalli plots',
    'Hoskote plots',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Nestara Estates — Verified Plots, Land & Homes in Bengaluru',
    description:
      'Explore live verified properties across Bengaluru with clear document checks and direct advisory support.',
    url: SITE_CONFIG.siteUrl,
    type: 'website',
  },
}

export default async function Home() {
  const supabase = createStaticClient()

  // Fetch all available, verified properties (preserving existing query behavior)
  const { data: properties } = await supabase
    .from('properties')
    .select(`
      id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, purpose, type, status, verification_status, verification_checks,
      property_media ( url, media_type )
    `)
    .eq('status', 'AVAILABLE')
    .eq('verification_status', 'VERIFIED')
    .order('created_at', { ascending: false })

  const worldNodes = (properties || []).map((p: {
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
    type?: string | null
    property_media?: { url: string; media_type: string }[] | null
  }) => ({
    id: p.id,
    title: p.title,
    price: p.price,
    location: p.location,
    city: p.city,
    bhk: p.bhk,
    bathrooms: p.bathrooms,
    area_sqft: p.area_sqft,
    is_verified: resolveEffectiveVerification(p).isVerified,
    purpose: p.purpose,
    property_type: p.type ?? null,
    imageUrl: p.property_media?.find((m) => m.media_type === 'IMAGE')?.url,
  }))

  return (
    <div className="flex-1 bg-surface-50 dark:bg-surface-950">
      {/* Golden-Hour Bengaluru Hero + Search */}
      <Hero3DSection properties={worldNodes} />

      {/* Mobile-First Live Listings Section (placed immediately after Hero before heavy sections) */}
      <section className="container mx-auto max-w-7xl px-4 py-12 lg:py-16">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <ArchitecturalSectionHeader
            eyebrow="Live Bengaluru Portfolio"
            title="Featured Properties"
            description="Live listings from our Bengaluru portfolio. Listings earn the Verified badge only after legal and physical checks pass."
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link href="/buy?search=plot">
              <Button
                variant="outline"
                className="h-11 rounded-xl border-surface-300 bg-white font-semibold text-surface-800 hover:bg-surface-100 dark:border-surface-700 dark:bg-surface-900 dark:text-surface-200"
              >
                Plots &amp; Land
              </Button>
            </Link>
            <Link href="/buy">
              <Button className="h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-5">
                Browse All Listings <ArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {properties && properties.length > 0 ? (
          <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {properties.map((property: {
              id: string
              title: string
              price: number
              location: string
              city: string
              bhk: number | null
              bathrooms: number | null
              area_sqft: number | null
              verification_status: string
              verification_checks?: Record<string, unknown> | null
              purpose: 'BUY' | 'RENT'
              type?: string | null
              property_media?: { url: string; media_type: string }[] | null
            }) => {
              const imageMedia = property.property_media?.find((m) => m.media_type === 'IMAGE')

              return (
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
                  imageUrl={imageMedia?.url || '/showcase/build-4-final.webp'}
                  isVerified={property.verification_status === 'VERIFIED'}
                  verificationStatus={property.verification_status}
                  verificationChecks={property.verification_checks}
                  propertyType={property.type ?? null}
                  purpose={property.purpose}
                />
              )
            })}
          </div>
        ) : (
          <ArchitecturalPanel elevation="1" className="flex flex-col items-center justify-center text-center py-12 px-6">
            <div className="rounded-2xl bg-surface-100 p-4 mb-4 dark:bg-surface-800">
              <Search className="h-8 w-8 text-surface-400" />
            </div>
            <h3 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white mb-2">
              No Verified Properties Currently Highlighted
            </h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm sm:text-base max-w-md mb-6">
              Explore all active listings in Buy Discovery or reach out directly on WhatsApp for upcoming Bengaluru plots and villas.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/buy">
                <Button className="h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6">
                  Explore Buy Page
                </Button>
              </Link>
              <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="h-11 rounded-xl border-surface-300 font-semibold px-6">
                  WhatsApp Concierge
                </Button>
              </a>
            </div>
          </ArchitecturalPanel>
        )}
      </section>

      {/* Bengaluru Corridors Served */}
      <section
        id="localities"
        className="scroll-mt-20 border-y border-surface-200 bg-white py-14 lg:py-20 dark:border-surface-800 dark:bg-surface-900/50"
      >
        <div className="container mx-auto max-w-7xl px-4">
          <ArchitecturalReveal>
            <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <ArchitecturalSectionHeader
                eyebrow="Corridors We Serve"
                title="Explore Bengaluru Growth Belts"
                description="Filter plots, land parcels, and residential homes across key Bengaluru corridors."
              />
              <div className="flex flex-wrap items-center gap-2">
                {SITE_CONFIG.localities.secondary.map((sec) => (
                  <Link
                    key={sec.name}
                    href={`/buy?search=${encodeURIComponent(sec.name)}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-surface-200 bg-surface-50 px-3.5 py-1 text-xs font-semibold text-surface-700 hover:border-brand-500 hover:text-brand-700 transition-colors dark:border-surface-700 dark:bg-surface-800 dark:text-surface-200"
                  >
                    <Compass className="h-3.5 w-3.5 text-brass-500" />
                    {sec.name}
                  </Link>
                ))}
              </div>
            </div>
          </ArchitecturalReveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SITE_CONFIG.localities.primary.map((loc) => (
              <Link
                key={loc.name}
                href={`/buy?search=${encodeURIComponent(loc.name)}`}
                className="group rounded-2xl border border-surface-200 bg-surface-50/70 p-5 arch-elevation-1 hover:border-brand-400 hover:bg-white arch-transition dark:border-surface-800 dark:bg-surface-900 dark:hover:border-brand-600"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-brass-600 dark:text-brass-400">
                      {loc.corridor}
                    </span>
                    <h3 className="mt-1 font-serif-display text-xl font-semibold text-surface-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                      {loc.name}
                    </h3>
                  </div>
                  <div className="rounded-xl bg-brand-50 p-2.5 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                    <MapPin className="h-4 w-4" />
                  </div>
                </div>
                <p className="mt-2 text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                  {loc.highlight}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
                  <span>View listings in {loc.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Evidence: Verification Process & Document Checklist + Generic Advisory Desk */}
      <section className="container mx-auto max-w-7xl px-4 py-14 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Verification Criteria & Document Checklist */}
          <div className="lg:col-span-7 space-y-6">
            <ArchitecturalSectionHeader
              eyebrow="Verification Standard"
              title="How Nestara Verifies Properties"
              description="Listings receive the Verified badge only after structured legal and physical checks pass; otherwise they remain clearly marked Pending."
            />

            <div className="grid gap-3.5 sm:grid-cols-2">
              {SITE_CONFIG.verificationChecklist.map((item) => (
                <ArchitecturalPanel key={item.key} elevation="1" className="p-4 flex items-start gap-3">
                  <div className="rounded-xl bg-brand-50 p-2 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 shrink-0 mt-0.5">
                    <FileCheck2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-surface-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-surface-600 dark:text-surface-400 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </ArchitecturalPanel>
              ))}
            </div>

            <div>
              <Link href="/verification">
                <Button variant="outline" className="h-11 rounded-xl border-surface-300 font-semibold">
                  <ShieldCheck className="mr-2 h-4 w-4 text-brand-600" />
                  Read Full 4-Step Verification Process
                </Button>
              </Link>
            </div>
          </div>

          {/* Bengaluru Advisory Desk Card (No fake advisor names/reviews) */}
          <div className="lg:col-span-5">
            <ArchitecturalPanel elevation="2" tone="dark" className="p-6 sm:p-8 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-brass-400/35 bg-brass-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brass-300">
                Direct Bengaluru Desk
              </div>

              <div>
                <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white">
                  {SITE_CONFIG.advisory.deskName}
                </h3>
                <p className="mt-2 text-sm text-surface-300 leading-relaxed">
                  {SITE_CONFIG.advisory.note}
                </p>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-surface-400">Languages</span>
                  <span className="font-semibold text-white">
                    {SITE_CONFIG.advisory.languages.join(' · ')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-surface-400">Coverage</span>
                  <span className="font-semibold text-white">Bengaluru &amp; Peripheral Growth Belts</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-surface-400">Contact</span>
                  <span className="font-semibold text-brass-300 tabular-nums">
                    {SITE_CONFIG.contact.primaryPhone}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={SITE_CONFIG.contact.primaryPhoneHref}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                >
                  <Phone className="h-4 w-4 text-brass-300" />
                  <span>Call Desk</span>
                </a>
                <a
                  href={buildWhatsAppUrl('Hello Nestara Estates, I want to schedule a site visit in Bengaluru.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-400 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp / Visit</span>
                </a>
              </div>
            </ArchitecturalPanel>
          </div>
        </div>
      </section>

      {/* Owner Listing Promotion */}
      <section className="container mx-auto max-w-7xl px-4 pb-16 lg:pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-brand-700 p-8 sm:p-12 lg:p-14 text-center arch-elevation-2">
          <div className="mx-auto max-w-2xl space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brass-300/40 bg-brass-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brass-200">
              For Owners &amp; Developers
            </span>
            <h2 className="font-serif-display text-2xl sm:text-4xl font-semibold text-white">
              List Your Bengaluru Plot or Home
            </h2>
            <p className="text-brand-100 text-base sm:text-lg leading-relaxed">
              Submit your property details for structured verification and connect with genuine buyers without spam.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/list-property">
                <Button
                  size="lg"
                  className="h-12 rounded-xl bg-white text-brand-800 hover:bg-surface-50 font-semibold px-8"
                >
                  Start Listing
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-xl border-white/30 bg-transparent text-white hover:bg-white/10 font-semibold px-6"
                >
                  Talk to Advisor
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
