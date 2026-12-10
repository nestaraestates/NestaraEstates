import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ShieldCheck, Search, Building2, TrendingUp } from 'lucide-react'
import { createStaticClient } from '@/utils/supabase/static'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { ArchitecturalReveal } from '@/components/FadeIn'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
  PerspectiveTiltCard,
} from '@/components/design-system/ArchitecturalSurface'
import {
  Hero3DSection,
  InteractiveSpacesShowcase,
  ScrollToBuildSection,
} from '@/components/showcase/Homepage3DExperience'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Nestara Estates - Find Verified Properties You Can Trust',
  description: 'Discover, buy, rent, and compare verified real estate listings. Connect with trusted agents, builders, designers, and home construction professionals across India.',
  keywords: [
    'real estate India',
    'verified property listings',
    'buy houses apartments',
    'rent flats',
    'commercial space',
    'hire builders designers',
    'Nestara Estates'
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Nestara Estates - Find Verified Properties You Can Trust',
    description: 'Discover, buy, rent, and compare verified real estate listings. Connect with trusted agents, builders, designers, and home construction professionals across India.',
    url: 'https://nestaraestates.com',
    type: 'website',
  },
}

export default async function Home() {
  const supabase = createStaticClient()
  
  // Fetch all available, verified properties
  const { data: properties } = await supabase
    .from('properties')
    .select(`
      id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, purpose, type, status, verification_status,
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
    is_verified: p.is_verified,
    purpose: p.purpose,
    property_type: p.type ?? null,
    imageUrl: p.property_media?.find((m) => m.media_type === 'IMAGE')?.url,
  }))

  return (
    <div className="flex-1 bg-surface-50 dark:bg-surface-950">
      {/* Live Navigable 3D Architectural World Hero */}
      <Hero3DSection properties={worldNodes} />

      {/* Main Featured Properties Showcase (Verified Supabase Records) */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24">
        <ArchitecturalReveal>
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <ArchitecturalSectionHeader
              eyebrow="Verified Portfolio"
              title="Featured Properties"
              description="Explore our hand-picked selection of verified premium listings for sale and rent."
            />
            <Link href="/buy" className="shrink-0">
              <Button variant="outline" size="lg" className="border-surface-300 text-surface-700 font-bold hover:bg-surface-100 hover:text-surface-900 rounded-xl h-12 px-6 arch-elevation-1 arch-transition dark:border-surface-700 dark:text-surface-300 dark:hover:bg-surface-800">
                View Map Search
              </Button>
            </Link>
          </div>
        </ArchitecturalReveal>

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
              purpose: 'BUY' | 'RENT'
              property_media?: { url: string; media_type: string }[] | null
            }, idx: number) => {
              const imageMedia = property.property_media?.find((m) => m.media_type === 'IMAGE')
              
              return (
                <ArchitecturalReveal key={property.id} delay={Math.min(idx * 0.05, 0.25)}>
                  <PerspectiveTiltCard maxTiltDeg={3}>
                    <PropertyCard
                      id={property.id}
                      title={property.title}
                      price={property.price}
                      location={property.location}
                      city={property.city}
                      bhk={property.bhk || 0}
                      bathrooms={property.bathrooms || 0}
                      area={property.area_sqft || 0}
                      imageUrl={imageMedia?.url || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'}
                      isVerified={property.verification_status === 'VERIFIED'}
                      purpose={property.purpose}
                    />
                  </PerspectiveTiltCard>
                </ArchitecturalReveal>
              )
            })}
          </div>
        ) : (
          <ArchitecturalPanel elevation="1" className="flex flex-col items-center justify-center text-center py-12">
            <div className="rounded-full bg-surface-100 p-4 mb-6 dark:bg-surface-800">
              <Search className="h-10 w-10 text-surface-400" />
            </div>
            <h3 className="text-2xl font-black text-surface-900 dark:text-white mb-3">No verified properties yet</h3>
            <p className="text-surface-500 dark:text-surface-400 text-lg max-w-md">Check back soon for new exclusive listings added to our platform.</p>
          </ArchitecturalPanel>
        )}
      </section>

      {/* Scroll-Based Architectural Storytelling */}
      <ScrollToBuildSection />

      {/* Lazy-Loaded Conceptual Spatial Architecture Explorer */}
      <InteractiveSpacesShowcase />

      {/* Why Nestara Section */}
      <section className="bg-white dark:bg-surface-950 py-16 lg:py-20 border-t border-surface-100 dark:border-surface-900">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <ArchitecturalReveal>
            <ArchitecturalSectionHeader
              eyebrow="Built For Confidence"
              title="Why Choose Nestara"
              description="The modern, transparent, and secure approach to real estate transactions."
              align="center"
              className="mb-14 md:mb-16"
            />
          </ArchitecturalReveal>
          
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Trust', desc: 'Transparent and reliable information for every property.', icon: ShieldCheck },
              { title: 'Verification', desc: 'Structured legal and identity verification services.', icon: Building2 },
              { title: 'Technology', desc: 'Making discovery and decisions easier than ever.', icon: Search },
              { title: 'Convenience', desc: 'Everything you need in one centralized platform.', icon: TrendingUp },
            ].map((feature, idx) => (
              <ArchitecturalReveal key={feature.title} delay={idx * 0.06}>
                <PerspectiveTiltCard maxTiltDeg={4} className="h-full">
                  <ArchitecturalPanel elevation="1" className="group flex h-full flex-col items-center bg-surface-50/90 dark:bg-surface-900 p-6 text-center hover:arch-elevation-2">
                    <div className="mb-6 rounded-xl bg-brand-100 dark:bg-brand-900/30 p-5 text-brand-600 dark:text-brand-400 arch-transition group-hover:scale-110">
                      <feature.icon className="h-8 w-8" />
                    </div>
                    <h3 className="mb-3 text-xl font-bold text-surface-900 dark:text-white">{feature.title}</h3>
                    <p className="text-surface-600 dark:text-surface-400 font-medium leading-relaxed">{feature.desc}</p>
                  </ArchitecturalPanel>
                </PerspectiveTiltCard>
              </ArchitecturalReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Promotion Section for Owners */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
        <ArchitecturalReveal className="max-w-5xl mx-auto">
          <div className="relative overflow-hidden bg-brand-600 dark:bg-brand-700 rounded-[2.5rem] p-6 sm:p-12 md:p-16 flex flex-col items-center text-center arch-elevation-3 arch-rim-top">
            {/* Controlled Architectural Depth Lighting */}
            <div className="pointer-events-none absolute top-0 left-0 w-72 h-72 bg-brand-400 rounded-full blur-3xl opacity-35 -translate-x-1/2 -translate-y-1/2" />
            <div className="pointer-events-none absolute bottom-0 right-0 w-72 h-72 bg-brand-900 rounded-full blur-3xl opacity-55 translate-x-1/2 translate-y-1/2" />
            
            <div className="relative z-10 flex flex-col items-center">
              <span className="inline-block px-4 py-1.5 rounded-full bg-brand-500/35 border border-white/25 text-white font-bold text-sm tracking-wide mb-6 backdrop-blur-sm">
                FOR OWNERS & DEALERS
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white mb-6 tracking-tight">
                List Your Property Today
              </h3>
              <p className="text-brand-100 text-lg md:text-xl mb-10 leading-relaxed max-w-2xl font-medium">
                Our specialized Nestara Agents handle tedious negotiations and verifications for you, filtering out spam to connect you only with serious, verified buyers.
              </p>
              <Link href="/list-property">
                <Button size="lg" className="bg-white text-brand-700 hover:bg-surface-50 font-black px-10 h-14 text-lg rounded-xl arch-elevation-2 arch-transition hover:scale-[1.03]">
                  Start Listing For Free
                </Button>
              </Link>
            </div>
          </div>
        </ArchitecturalReveal>
      </section>
    </div>
  )
}
