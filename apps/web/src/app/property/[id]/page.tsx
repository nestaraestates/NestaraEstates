import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from 'next/link'
import { deleteProperty } from './actions'
import { EmiCalculator } from '@/components/calculators/EmiCalculator'
import { RentVsBuyCalculator } from '@/components/calculators/RentVsBuyCalculator'
import { RoiCalculator } from '@/components/calculators/RoiCalculator'
import { PropertyMap } from '@/components/properties/PropertyMap'
import { PropertyGallery } from '@/components/properties/PropertyGallery'
import { PropertyCard } from '@/components/properties/PropertyCard'
import { Button } from '@/components/ui/button'
import {
  ShieldCheck,
  MapPin,
  BedDouble,
  Bath,
  Square,
  Building2,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { FavoriteButton } from '@/components/properties/FavoriteButton'
import { ShareButton } from '@/components/properties/ShareButton'
import { FadeIn, ArchitecturalReveal } from '@/components/FadeIn'
import { BuyerInteractionTabs } from '@/components/buyer/BuyerInteractionTabs'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'
import { PropertySpatialStudy } from '@/components/3d/PropertySpatialStudy'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

interface PropertyMediaRow {
  url: string
  media_type: string
  is_featured?: boolean
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const resolvedParams = await params
  const { id } = resolvedParams
  const supabase = await createClient()
  const { data: property } = await supabase
    .from('properties')
    .select('title, description, price, city, location, property_media(url, media_type)')
    .eq('id', id)
    .single()

  if (!property) {
    return {
      title: 'Property Not Found | Nestara Estates',
    }
  }

  const publicImages =
    (property.property_media as PropertyMediaRow[] | null)?.filter(
      (m) => m.media_type === 'IMAGE'
    ) || []
  const imageUrl =
    publicImages[0]?.url ||
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=2075'
  const displayLocation = property.location.includes('|')
    ? property.location.split('|')[1].trim()
    : property.location.trim()
  const cleanCity = property.city.trim()
  const finalLocation =
    displayLocation.toLowerCase() === cleanCity.toLowerCase()
      ? displayLocation
      : `${displayLocation}, ${cleanCity}`

  const title = `${property.title} in ${finalLocation} | Nestara Estates`
  const description =
    property.description?.substring(0, 160) ||
    `Verified property in ${finalLocation}. Check out this amazing real estate opportunity on Nestara Estates.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: imageUrl }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  }
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const { id } = resolvedParams
  const supabase = await createClient()
  const [userRes, propertyRes] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from('properties')
      .select(`
        *,
        profiles ( full_name, phone_number, email ),
        property_media ( url, media_type, is_featured )
      `)
      .eq('id', id)
      .single(),
  ])

  const {
    data: { user },
  } = userRes
  const { data: property, error } = propertyRes

  if (error || !property) {
    notFound()
  }

  let isFavorited = false
  let userProfile = null
  let existingEnquiryId = null

  const relatedPromise = supabase
    .from('properties')
    .select(
      'id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, purpose, property_media(url, media_type)'
    )
    .eq('status', 'AVAILABLE')
    .eq('verification_status', 'VERIFIED')
    .eq('purpose', property.purpose)
    .neq('id', id)
    .order('created_at', { ascending: false })
    .limit(4)

  if (user) {
    const [savedPropRes, profileRes, enqRes] = await Promise.all([
      supabase
        .from('saved_properties')
        .select('id')
        .eq('user_id', user.id)
        .eq('property_id', id)
        .single(),
      supabase
        .from('profiles')
        .select('full_name, email, phone_number, address')
        .eq('id', user.id)
        .single(),
      supabase
        .from('enquiries')
        .select('id')
        .eq('property_id', id)
        .eq('user_id', user.id)
        .single(),
    ])

    if (savedPropRes.data) isFavorited = true
    userProfile = profileRes.data
    if (enqRes.data) existingEnquiryId = enqRes.data.id
  }

  const { data: relatedProperties } = await relatedPromise

  const isOwner = user?.id === property.owner_id
  const formattedPrice = formatIndianCurrencyShort(property.price)

  const mediaRows = (property.property_media as PropertyMediaRow[] | null) || []
  const publicImages = mediaRows.filter((m) => m.media_type === 'IMAGE')
  const floorplans = mediaRows.filter((m) => m.media_type === 'FLOORPLAN')
  const videos = mediaRows.filter((m) => m.media_type === 'VIDEO')

  const defaultImage =
    publicImages[0]?.url ||
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=2075'

  const displayLocation = property.location.includes('|')
    ? property.location.split('|')[1].trim()
    : property.location.trim()

  const cleanCity = property.city.trim()
  const finalLocationText =
    displayLocation.toLowerCase() === cleanCity.toLowerCase()
      ? displayLocation
      : `${displayLocation}, ${cleanCity}`

  const amenitiesList: string[] = Array.isArray(property.amenities) ? property.amenities : []

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      {/* Architectural Property Hero Band */}
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/90 dark:bg-surface-900/60 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <FadeIn delay={0.05}>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-brand-50 dark:bg-brand-950/60 px-3 py-1 text-xs font-bold text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                    FOR {property.purpose}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-surface-100 dark:bg-surface-800 px-3 py-1 text-xs font-bold text-surface-700 dark:text-surface-300 border border-surface-200 dark:border-surface-700">
                    {property.type}
                  </span>
                  {property.is_verified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> VERIFIED
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-surface-900 dark:text-white">
                  {property.title}
                </h1>
                <div className="flex items-center text-sm sm:text-base font-medium text-surface-600 dark:text-surface-400">
                  <MapPin className="h-4 w-4 mr-1.5 text-brand-500 shrink-0" />
                  <span>{finalLocationText}</span>
                </div>
              </div>

              <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
                <div className="text-3xl sm:text-4xl font-black text-brand-600 dark:text-brand-400 tracking-tight tabular-nums">
                  {formattedPrice}{' '}
                  {property.purpose === 'RENT' && (
                    <span className="text-lg font-medium text-surface-500">/ mo</span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ShareButton title={property.title} />
                  <FavoriteButton propertyId={property.id} initiallyFavorited={isFavorited} mode="text" />
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Gallery / Real Floorplan / Video Assets */}
        <FadeIn delay={0.12}>
          <PropertyGallery
            media={publicImages}
            defaultImage={defaultImage}
            floorplans={floorplans}
            videos={videos}
          />
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-10">
            {/* Architectural Specifications Grid */}
            <ArchitecturalReveal>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {[
                  { label: 'Bedrooms', value: `${property.bhk ?? 0} BHK`, icon: BedDouble },
                  { label: 'Bathrooms', value: `${property.bathrooms ?? 0}`, icon: Bath },
                  { label: 'Super Area', value: `${property.area_sqft ?? 0} sq.ft`, icon: Square },
                  { label: 'Property Type', value: String(property.type), icon: Building2 },
                ].map((spec) => (
                  <ArchitecturalPanel key={spec.label} elevation="1" className="p-4 flex items-center gap-3">
                    <div className="p-2.5 bg-brand-50 dark:bg-brand-950/50 rounded-xl text-brand-600 dark:text-brand-400 shrink-0">
                      <spec.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">
                        {spec.label}
                      </p>
                      <p className="font-bold text-surface-900 dark:text-white truncate tabular-nums">
                        {spec.value}
                      </p>
                    </div>
                  </ArchitecturalPanel>
                ))}
              </div>
            </ArchitecturalReveal>

            {/* Description & Amenities */}
            <ArchitecturalReveal>
              <ArchitecturalPanel elevation="1" className="p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-extrabold text-surface-900 dark:text-white mb-3">
                    Architectural Overview & Description
                  </h2>
                  <p className="text-surface-600 dark:text-surface-400 leading-relaxed whitespace-pre-wrap">
                    {property.description
                      ? property.description
                      : 'No description provided by the seller.'}
                  </p>
                </div>

                {amenitiesList.length > 0 && (
                  <div className="pt-5 border-t border-surface-100 dark:border-surface-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 mb-3">
                      Amenities & Features
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {amenitiesList.map((amenity) => (
                        <span
                          key={amenity}
                          className="inline-flex items-center rounded-full border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800/70 px-3 py-1 text-xs font-semibold text-surface-700 dark:text-surface-200"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </ArchitecturalPanel>
            </ArchitecturalReveal>

            {/* Interactive 3D Architectural Massing & Cutaway Spatial Study */}
            <ArchitecturalReveal>
              <PropertySpatialStudy
                title={property.title}
                propertyType={property.type ?? null}
                bhk={property.bhk ?? null}
                areaSqft={property.area_sqft ?? null}
                hasFloorplanAsset={floorplans.length > 0}
              />
            </ArchitecturalReveal>

            {/* Verification Trust Panel */}
            <ArchitecturalReveal>
              <ArchitecturalPanel
                elevation="1"
                className={`p-6 ${
                  property.is_verified
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900'
                    : 'bg-brand-50/60 dark:bg-brand-950/20 border-brand-200 dark:border-brand-900'
                }`}
              >
                <h3
                  className={`text-xl font-bold ${
                    property.is_verified
                      ? 'text-emerald-900 dark:text-emerald-400'
                      : 'text-brand-900 dark:text-brand-400'
                  } mb-4 flex items-center`}
                >
                  <ShieldCheck className="mr-2 h-6 w-6" />
                  {property.is_verified
                    ? 'Verification Status: Verified'
                    : 'Verification Status: Pending/Unverified'}
                </h3>

                {(() => {
                  const checks = property.verification_checks || {
                    title_document: property.is_verified ? 'Verified' : 'Pending',
                    identity_verification: property.is_verified ? 'Verified' : 'Pending',
                    encumbrances: property.is_verified ? 'Verified' : 'Pending',
                    tax_receipts: property.is_verified ? 'Verified' : 'Pending',
                  }

                  const labels: Record<string, string> = {
                    title_document: 'Title Document',
                    identity_verification: 'Identity Verification',
                    encumbrances: 'Encumbrances Check',
                    tax_receipts: 'Tax Receipts',
                  }

                  return (
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      {Object.entries(checks).map(([key, value]) => {
                        const isCheckVerified = value === 'Verified'
                        const isPending = value === 'Pending'

                        return (
                          <div
                            key={key}
                            className={`flex items-center gap-2 rounded-xl bg-white/75 dark:bg-surface-900/60 px-3.5 py-2.5 border border-black/5 dark:border-white/5 font-medium ${
                              isCheckVerified
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : isPending
                                  ? 'text-brand-700 dark:text-brand-400'
                                  : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {isCheckVerified ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : isPending ? (
                              <ShieldCheck className="h-4 w-4 text-brand-500 dark:text-brand-400 shrink-0" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-500 dark:text-red-400 shrink-0" />
                            )}
                            <span>
                              {labels[key] || key}: {String(value)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )
                })()}
              </ArchitecturalPanel>
            </ArchitecturalReveal>

            {/* Financial Tools */}
            <section>
              <h2 className="text-2xl font-extrabold text-surface-900 dark:text-white mb-5">
                Financial Tools
              </h2>
              {property.purpose === 'BUY' && (
                <div className="space-y-6">
                  <EmiCalculator defaultPrice={property.price} />
                  <RentVsBuyCalculator defaultPrice={property.price} />
                </div>
              )}
              {property.purpose === 'RENT' && <RoiCalculator defaultPrice={0} />}
            </section>

            {/* Location Map */}
            <section className="pb-4">
              <h2 className="text-2xl font-extrabold text-surface-900 dark:text-white mb-5">
                Location Map
              </h2>
              {isOwner ? (
                <PropertyMap location={`${property.location}, ${property.city}`} />
              ) : (
                <ArchitecturalPanel
                  elevation="1"
                  className="w-full h-[380px] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden"
                >
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'url("https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=800")',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      filter: 'blur(8px)',
                    }}
                  />

                  <div className="relative z-10 bg-white/90 dark:bg-surface-950/90 p-6 rounded-2xl arch-elevation-2 backdrop-blur-md max-w-sm border border-surface-200/80 dark:border-surface-800">
                    <div className="w-12 h-12 bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 rounded-full flex items-center justify-center mx-auto mb-4">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-lg mb-2 text-surface-900 dark:text-white">
                      Location Protected
                    </h3>
                    <p className="text-sm text-surface-600 dark:text-surface-400 mb-4">
                      To protect the seller&apos;s privacy, the exact map pin is hidden.
                    </p>
                    <a href="#contact-agent" className="block w-full">
                      <Button
                        variant="outline"
                        className="w-full rounded-xl font-bold text-brand-700 border-brand-200 hover:bg-brand-50 dark:border-brand-900 dark:text-brand-400 dark:hover:bg-brand-950/30"
                      >
                        Contact Agent for Details
                      </Button>
                    </a>
                  </div>
                </ArchitecturalPanel>
              )}
            </section>
          </div>

          {/* Right Rail: Sticky Owner Actions or Buyer Enquiry/Chat */}
          <div className="lg:col-span-1" id="contact-agent">
            <div className="sticky top-24">
              {isOwner ? (
                <ArchitecturalPanel
                  elevation="2"
                  className="bg-brand-50/70 dark:bg-brand-950/20 border-brand-200 dark:border-brand-900 p-6 text-center"
                >
                  <div className="mx-auto w-12 h-12 bg-brand-100 dark:bg-brand-900/50 rounded-full flex items-center justify-center mb-4">
                    <ShieldCheck className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-surface-900 dark:text-white">
                    Your Listing
                  </h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
                    You are the owner of this property. You cannot send an enquiry to yourself.
                  </p>
                  <div className="space-y-3">
                    <Link href="/dashboard/seller" className="block">
                      <Button
                        variant="outline"
                        className="w-full rounded-xl border-brand-200 hover:bg-brand-100 text-brand-700 dark:border-brand-900/50 dark:text-brand-400 dark:hover:bg-brand-900/50"
                      >
                        Dashboard
                      </Button>
                    </Link>
                    <Link href={`/edit-property/${property.id}`} className="block w-full">
                      <Button className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
                        Edit Listing
                      </Button>
                    </Link>
                    <form action={deleteProperty as unknown as (formData: FormData) => Promise<void>}>
                      <input type="hidden" name="property_id" value={property.id} />
                      <Button type="submit" variant="destructive" className="w-full rounded-xl">
                        Delete Listing
                      </Button>
                    </form>
                  </div>
                </ArchitecturalPanel>
              ) : user ? (
                <BuyerInteractionTabs
                  propertyId={property.id}
                  buyerId={user.id}
                  initialEnquiryId={existingEnquiryId}
                  profile={userProfile}
                  hasEnquiry={!!existingEnquiryId}
                />
              ) : (
                <BuyerInteractionTabs
                  propertyId={property.id}
                  buyerId={null}
                  initialEnquiryId={null}
                  profile={null}
                  hasEnquiry={false}
                />
              )}
            </div>
          </div>
        </div>

        {/* Related Verified Properties Presentation */}
        {relatedProperties && relatedProperties.length > 0 && (
          <section className="mt-16 pt-12 border-t border-surface-200/80 dark:border-surface-800/80">
            <ArchitecturalReveal>
              <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <ArchitecturalSectionHeader
                  eyebrow="Continue Exploring"
                  title="Similar Verified Properties"
                  description="Explore other verified listings available in the same category."
                />
                <Link href={property.purpose === 'RENT' ? '/rent' : '/buy'}>
                  <Button variant="outline" className="rounded-xl font-bold">
                    Browse All {property.purpose === 'RENT' ? 'Rentals' : 'For Sale'}
                  </Button>
                </Link>
              </div>
            </ArchitecturalReveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProperties.map((rel: {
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
                property_media?: PropertyMediaRow[] | null
              }) => (
                <PropertyCard
                  key={rel.id}
                  id={rel.id}
                  title={rel.title}
                  price={rel.price}
                  location={rel.location}
                  city={rel.city}
                  bhk={rel.bhk || 0}
                  bathrooms={rel.bathrooms || 0}
                  area={rel.area_sqft || 0}
                  imageUrl={
                    rel.property_media?.find((m) => m.media_type === 'IMAGE')?.url ||
                    'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'
                  }
                  isVerified={rel.is_verified}
                  purpose={rel.purpose}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
