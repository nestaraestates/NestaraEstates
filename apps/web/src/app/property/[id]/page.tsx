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
  Clock,
  Phone,
  MessageCircle,
  CalendarCheck,
  Compass,
  FileCheck2,
  ChevronRight,
} from 'lucide-react'
import { FavoriteButton } from '@/components/properties/FavoriteButton'
import { ShareButton } from '@/components/properties/ShareButton'
import { FadeIn, ArchitecturalReveal } from '@/components/FadeIn'
import { BuyerInteractionTabs } from '@/components/buyer/BuyerInteractionTabs'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'
import {
  extractDisplayAreaSqft,
  formatDisplayLocation,
  formatDisplayTitle,
  resolveEffectiveVerification,
} from '@/lib/listingFormat'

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
      title: 'Property Not Found',
    }
  }

  const publicImages =
    (property.property_media as PropertyMediaRow[] | null)?.filter(
      (m) => m.media_type === 'IMAGE'
    ) || []
  const imageUrl = publicImages[0]?.url || '/showcase/build-4-final.webp'
  const finalLocation = formatDisplayLocation(property.location, property.city)
  const cleanTitle = formatDisplayTitle(property.title)

  const title = `${cleanTitle} in ${finalLocation}`
  const description =
    property.description?.substring(0, 160) ||
    `Property in ${finalLocation}. Check specifications, verification status, and direct contact on Nestara Estates.`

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
      'id, title, price, location, city, bhk, bathrooms, area_sqft, is_verified, verification_status, verification_checks, type, purpose, property_media(url, media_type)'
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
  const formattedPrice =
    property.price > 0 ? formatIndianCurrencyShort(property.price) : 'Price on Request'

  const mediaRows = (property.property_media as PropertyMediaRow[] | null) || []
  const publicImages = mediaRows.filter((m) => m.media_type === 'IMAGE')
  const floorplans = mediaRows.filter((m) => m.media_type === 'FLOORPLAN')
  const videos = mediaRows.filter((m) => m.media_type === 'VIDEO')

  const defaultImage = publicImages[0]?.url || '/showcase/build-4-final.webp'
  const cleanTitle = formatDisplayTitle(property.title)
  const finalLocationText = formatDisplayLocation(property.location, property.city)

  const amenitiesList: string[] = Array.isArray(property.amenities) ? property.amenities : []
  const { isVerified: isVerifiedFlag } = resolveEffectiveVerification({
    is_verified: property.is_verified,
    verification_status: property.verification_status,
    verification_checks: property.verification_checks as Record<string, unknown> | null,
  })

  const normalizedType = String(property.type || '').toUpperCase()
  const isLandOrPlot =
    normalizedType === 'PLOT' ||
    ((!property.bhk || property.bhk === 0) &&
      (!property.bathrooms || property.bathrooms === 0) &&
      normalizedType !== 'APARTMENT')

  const areaInfo = extractDisplayAreaSqft(property.area_sqft, cleanTitle)
  const areaSqft = areaInfo.sqft
  const pricePerSqft =
    property.price > 0 && areaSqft > 0
      ? isLandOrPlot && areaSqft >= 43560
        ? `${formatIndianCurrencyShort(Math.round(property.price / (areaSqft / 43560)))} / Acre`
        : `₹${Math.round(property.price / areaSqft).toLocaleString('en-IN')} / sq.ft`
      : null

  const acresText =
    areaInfo.customLabel ||
    (areaSqft >= 43560
      ? `${(areaSqft / 43560).toLocaleString('en-IN', { maximumFractionDigits: 2 })} Acres`
      : areaSqft >= 1089
        ? `${(areaSqft / 1089).toFixed(1)} Guntas`
        : null)

  // Smart spec cards — avoid showing 0 BHK / 0 Bath / 0 sqft awkwardly
  const specCards = isLandOrPlot
    ? [
        { label: 'Category', value: normalizedType === 'PLOT' ? 'Plot / Land' : String(property.type || 'Plot'), icon: Compass },
        {
          label: areaInfo.isEstimatedFromTitle ? 'Area (from title)' : 'Total Area',
          value: areaInfo.customLabel || (areaSqft > 0 ? `${areaSqft.toLocaleString('en-IN')} sq.ft` : 'On Request'),
          sub: areaSqft > 0 ? `${areaSqft.toLocaleString('en-IN')} sq.ft` : undefined,
          icon: Square,
        },
        { label: 'Rate', value: pricePerSqft || 'On Request', icon: Building2 },
        { label: 'Verification', value: isVerifiedFlag ? 'Verified' : 'Pending', icon: ShieldCheck },
      ]
    : [
        {
          label: 'Bedrooms',
          value: property.bhk && property.bhk > 0 ? `${property.bhk} BHK` : 'Details on call',
          icon: BedDouble,
        },
        {
          label: 'Bathrooms',
          value: property.bathrooms && property.bathrooms > 0 ? `${property.bathrooms}` : 'Details on call',
          icon: Bath,
        },
        {
          label: 'Super Area',
          value: areaSqft > 0 ? `${areaSqft.toLocaleString('en-IN')} sq.ft` : 'On Request',
          sub: pricePerSqft || undefined,
          icon: Square,
        },
        { label: 'Property Type', value: String(property.type || 'Residential'), icon: Building2 },
      ]

  const whatsappPropertyUrl = buildWhatsAppUrl(
    `Hello Nestara Estates, I am interested in "${cleanTitle}" (${finalLocationText}) priced at ${formattedPrice}. Please share documents and visit slots.`
  )
  const visitPropertyUrl = buildWhatsAppUrl(
    `Hello Nestara Estates, I would like to book a site visit for "${cleanTitle}" in ${finalLocationText}.`
  )

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      {/* Editorial Property Header Band */}
      <div className="border-b border-surface-200 dark:border-surface-800 bg-white dark:bg-surface-900/70">
        <div className="container mx-auto px-4 py-6 sm:py-8 max-w-7xl">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-xs text-surface-500">
            <Link href="/" className="hover:text-brand-600">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={property.purpose === 'RENT' ? '/rent' : '/buy'} className="hover:text-brand-600">
              {property.purpose === 'RENT' ? 'Rent' : 'Buy'}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="truncate font-medium text-surface-700 dark:text-surface-300">
              {finalLocationText}
            </span>
          </nav>

          <FadeIn delay={0.04}>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-surface-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    FOR {property.purpose}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-surface-100 dark:bg-surface-800 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-surface-700 dark:text-surface-200 border border-surface-200 dark:border-surface-700">
                    {property.type}
                  </span>
                  {isVerifiedFlag ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 dark:bg-brand-950/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brass-50 dark:bg-brass-700/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brass-700 dark:text-brass-300 border border-brass-200 dark:border-brass-600/40">
                      <Clock className="h-3.5 w-3.5" /> Verification Pending
                    </span>
                  )}
                </div>

                <h1 className="font-serif-display text-2xl sm:text-4xl font-semibold tracking-tight text-surface-900 dark:text-white leading-[1.12]">
                  {cleanTitle}
                </h1>

                <div className="flex items-center text-sm sm:text-base font-medium text-surface-600 dark:text-surface-400">
                  <MapPin className="h-4 w-4 mr-1.5 text-brand-600 shrink-0" />
                  <span>{finalLocationText}</span>
                </div>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2.5 shrink-0">
                <div>
                  <div className="text-3xl sm:text-4xl font-bold text-brand-700 dark:text-brand-300 tracking-tight tabular-nums">
                    {formattedPrice}{' '}
                    {property.purpose === 'RENT' && property.price > 0 && (
                      <span className="text-base font-medium text-surface-500">/ mo</span>
                    )}
                  </div>
                  {pricePerSqft && (
                    <p className="text-xs font-medium text-surface-500 md:text-right tabular-nums">
                      {pricePerSqft}{acresText ? ` · ${acresText}` : ''}
                    </p>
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
        {/* Gallery / Floorplan / Video Assets */}
        <FadeIn delay={0.1}>
          <PropertyGallery
            media={publicImages}
            defaultImage={defaultImage}
            floorplans={floorplans}
            videos={videos}
          />
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Specifications Grid */}
            <ArchitecturalReveal>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                {specCards.map((spec) => (
                  <ArchitecturalPanel key={spec.label} elevation="1" className="p-4 flex items-start gap-3">
                    <div className="p-2.5 bg-brand-50 dark:bg-brand-950/50 rounded-xl text-brand-700 dark:text-brand-300 shrink-0">
                      <spec.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-surface-500">
                        {spec.label}
                      </p>
                      <p className="font-bold text-sm sm:text-base text-surface-900 dark:text-white truncate tabular-nums">
                        {spec.value}
                      </p>
                      {spec.sub && (
                        <p className="text-[11px] text-surface-500 truncate tabular-nums">{spec.sub}</p>
                      )}
                    </div>
                  </ArchitecturalPanel>
                ))}
              </div>
            </ArchitecturalReveal>

            {/* Description & Amenities */}
            <ArchitecturalReveal>
              <ArchitecturalPanel elevation="1" className="p-6 space-y-6">
                <div>
                  <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white mb-3">
                    Property Overview
                  </h2>
                  <p className="text-surface-700 dark:text-surface-300 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                    {property.description
                      ? property.description
                      : 'Detailed site notes, road access, and document copies are available on call or WhatsApp.'}
                  </p>
                </div>

                {amenitiesList.length > 0 && (
                  <div className="pt-5 border-t border-surface-100 dark:border-surface-800">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-surface-500 mb-3">
                      Amenities &amp; Features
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

            {/* Verification Trust Panel & Document Checklist */}
            <ArchitecturalReveal>
              <ArchitecturalPanel
                elevation="1"
                className={`p-6 space-y-5 ${
                  isVerifiedFlag
                    ? 'bg-brand-50/70 dark:bg-brand-950/20 border-brand-200 dark:border-brand-800'
                    : 'bg-brass-50/70 dark:bg-brass-700/15 border-brass-200 dark:border-brass-600/40'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3
                    className={`font-serif-display text-2xl font-semibold flex items-center gap-2 ${
                      isVerifiedFlag
                        ? 'text-brand-800 dark:text-brand-300'
                        : 'text-brass-700 dark:text-brass-300'
                    }`}
                  >
                    <ShieldCheck className="h-6 w-6 shrink-0" />
                    {isVerifiedFlag
                      ? 'Verification Status: Verified'
                      : 'Verification Status: Pending Review'}
                  </h3>
                  <Link
                    href="/verification"
                    className="text-xs font-semibold text-brand-700 underline hover:text-brand-800 dark:text-brand-300"
                  >
                    How verification works
                  </Link>
                </div>

                {(() => {
                  const checks = property.verification_checks || {
                    title_document: isVerifiedFlag ? 'Verified' : 'Pending',
                    identity_verification: isVerifiedFlag ? 'Verified' : 'Pending',
                    encumbrances: isVerifiedFlag ? 'Verified' : 'Pending',
                    tax_receipts: isVerifiedFlag ? 'Verified' : 'Pending',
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
                            className={`flex items-center gap-2.5 rounded-xl bg-white/85 dark:bg-surface-900/70 px-3.5 py-2.5 border border-black/5 dark:border-white/5 font-medium ${
                              isCheckVerified
                                ? 'text-brand-700 dark:text-brand-300'
                                : isPending
                                  ? 'text-brass-700 dark:text-brass-300'
                                  : 'text-red-600 dark:text-red-400'
                            }`}
                          >
                            {isCheckVerified ? (
                              <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-400 shrink-0" />
                            ) : isPending ? (
                              <Clock className="h-4 w-4 text-brass-600 dark:text-brass-400 shrink-0" />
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

                {/* Standard Due-Diligence Checklist */}
                <div className="pt-4 border-t border-black/10 dark:border-white/10">
                  <p className="text-xs font-bold uppercase tracking-wider text-surface-600 dark:text-surface-400 mb-2.5 flex items-center gap-1.5">
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Documents To Request Before Token / Booking
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2 text-xs text-surface-700 dark:text-surface-300">
                    {SITE_CONFIG.verificationChecklist.map((item) => (
                      <div key={item.key} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-600 shrink-0" />
                        <span>{item.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ArchitecturalPanel>
            </ArchitecturalReveal>

            {/* Bengaluru Locality & Site Visit Proof */}
            <ArchitecturalReveal>
              <ArchitecturalPanel elevation="1" className="p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brass-600 dark:text-brass-400">
                      Locality &amp; Site Inspection
                    </span>
                    <h2 className="mt-1 font-serif-display text-2xl font-semibold text-surface-900 dark:text-white">
                      {finalLocationText}
                    </h2>
                  </div>
                  <a
                    href={visitPropertyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 px-4 text-xs sm:text-sm font-semibold text-white transition-colors"
                  >
                    <CalendarCheck className="h-4 w-4" />
                    <span>Book Guided Site Visit</span>
                  </a>
                </div>
                <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                  Request exact survey boundary walkthroughs, approach road verification, and physical document inspection during an accompanied visit with our Bengaluru desk.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {SITE_CONFIG.localities.primary.map((loc) => (
                    <Link
                      key={loc.name}
                      href={`/buy?search=${encodeURIComponent(loc.name)}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-surface-200 bg-surface-50 px-3 py-1 text-xs font-medium text-surface-700 hover:border-brand-400 dark:border-surface-700 dark:bg-surface-800 dark:text-surface-300"
                    >
                      <MapPin className="h-3 w-3 text-brand-600" />
                      {loc.name}
                    </Link>
                  ))}
                </div>
              </ArchitecturalPanel>
            </ArchitecturalReveal>

            {/* Financial Tools */}
            <section>
              <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white mb-5">
                Financial &amp; Loan Planning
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
              <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white mb-5">
                Location &amp; Privacy
              </h2>
              {isOwner ? (
                <PropertyMap location={`${property.location}, ${property.city}`} />
              ) : (
                <ArchitecturalPanel
                  elevation="1"
                  className="w-full h-[340px] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden"
                >
                  <div className="relative z-10 bg-surface-50 dark:bg-surface-900 p-6 rounded-2xl arch-elevation-2 max-w-sm border border-surface-200 dark:border-surface-800">
                    <div className="w-12 h-12 bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 rounded-full flex items-center justify-center mx-auto mb-3">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-base mb-1.5 text-surface-900 dark:text-white">
                      Exact Pin Protected ({finalLocationText})
                    </h3>
                    <p className="text-xs text-surface-600 dark:text-surface-400 mb-4 leading-relaxed">
                      Request a guided site visit or exact survey/location pin directly via WhatsApp or call.
                    </p>
                    <a
                      href={visitPropertyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full"
                    >
                      <Button className="w-full h-11 rounded-xl font-semibold bg-brand-600 hover:bg-brand-700 text-white">
                        Request Site Visit Pin
                      </Button>
                    </a>
                  </div>
                </ArchitecturalPanel>
              )}
            </section>
          </div>

          {/* Right Rail: Sticky Owner Actions or Direct Contact + Buyer Enquiry/Chat */}
          <div className="lg:col-span-1" id="contact-agent">
            <div className="sticky top-24 space-y-4">
              {isOwner ? (
                <ArchitecturalPanel
                  elevation="2"
                  className="bg-brand-50/70 dark:bg-brand-950/20 border-brand-200 dark:border-brand-900 p-6 text-center"
                >
                  <div className="mx-auto w-12 h-12 bg-brand-100 dark:bg-brand-900/50 rounded-full flex items-center justify-center mb-4">
                    <ShieldCheck className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold mb-2 text-surface-900 dark:text-white">
                    Your Listing
                  </h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
                    You are the owner of this property. Manage or edit your listing below.
                  </p>
                  <div className="space-y-3">
                    <Link href="/dashboard/seller" className="block">
                      <Button
                        variant="outline"
                        className="w-full h-11 rounded-xl border-brand-200 hover:bg-brand-100 text-brand-700 dark:border-brand-900/50 dark:text-brand-400"
                      >
                        Seller Dashboard
                      </Button>
                    </Link>
                    <Link href={`/edit-property/${property.id}`} className="block w-full">
                      <Button className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold">
                        Edit Listing
                      </Button>
                    </Link>
                    <form action={deleteProperty as unknown as (formData: FormData) => Promise<void>}>
                      <input type="hidden" name="property_id" value={property.id} />
                      <Button type="submit" variant="destructive" className="w-full h-11 rounded-xl">
                        Delete Listing
                      </Button>
                    </form>
                  </div>
                </ArchitecturalPanel>
              ) : (
                <BuyerInteractionTabs
                  propertyId={property.id}
                  propertyTitle={property.title}
                  buyerId={user?.id ?? null}
                  initialEnquiryId={existingEnquiryId}
                  profile={userProfile}
                  hasEnquiry={!!existingEnquiryId}
                />
              )}
            </div>
          </div>
        </div>

        {/* Related Verified Properties Presentation */}
        {relatedProperties && relatedProperties.length > 0 && (
          <section className="mt-16 pt-12 border-t border-surface-200 dark:border-surface-800">
            <ArchitecturalReveal>
              <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <ArchitecturalSectionHeader
                  eyebrow="Continue Exploring"
                  title="Similar Verified Properties"
                  description="Explore other verified listings currently active on Nestara Estates."
                />
                <Link href={property.purpose === 'RENT' ? '/rent' : '/buy'}>
                  <Button variant="outline" className="h-11 rounded-xl font-semibold">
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
                verification_status?: string | null
                verification_checks?: Record<string, unknown> | null
                type?: string | null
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
                    '/showcase/build-4-final.webp'
                  }
                  isVerified={rel.is_verified || rel.verification_status === 'VERIFIED'}
                  verificationStatus={rel.verification_status}
                  verificationChecks={rel.verification_checks}
                  propertyType={rel.type ?? null}
                  purpose={rel.purpose}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Property Bar (Price + Call + WhatsApp + Book Visit) */}
      {!isOwner && (
        <div className="md:hidden fixed bottom-[80px] left-2.5 right-2.5 z-40 flex items-center justify-between gap-2 rounded-2xl border border-surface-200 bg-white/96 p-2 shadow-xl backdrop-blur-md dark:border-surface-800 dark:bg-surface-900/96">
          <div className="pl-2 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-surface-500">Price</p>
            <p className="text-sm font-bold text-brand-700 dark:text-brand-300 truncate tabular-nums">
              {formattedPrice}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={SITE_CONFIG.contact.primaryPhoneHref}
              aria-label="Call advisor"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-surface-300 bg-surface-50 text-surface-900 dark:border-surface-700 dark:bg-surface-800 dark:text-white"
            >
              <Phone className="h-4 w-4 text-brand-600" />
            </a>
            <a
              href={whatsappPropertyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
            <a
              href={visitPropertyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-brass-500 px-3 text-xs font-semibold text-white"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Visit</span>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
