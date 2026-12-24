import Link from 'next/link'
import { MapPin, BedDouble, Bath, Square, ShieldCheck, Clock, Compass } from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FavoriteButton } from './FavoriteButton'
import { CompareToggleButton } from './CompareToggleButton'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'
import {
  extractDisplayAreaSqft,
  formatDisplayLocation,
  formatDisplayTitle,
  resolveEffectiveVerification,
} from '@/lib/listingFormat'

interface PropertyCardProps {
  id: string
  title: string
  price: number
  location: string
  city: string
  bhk: number
  bathrooms: number
  area: number
  imageUrl: string
  isVerified: boolean
  purpose: 'BUY' | 'RENT'
  propertyType?: string | null
  verificationStatus?: string | null
  verificationChecks?: Record<string, unknown> | null
  isFavorited?: boolean
}

function formatLandOrArea(areaSqft: number, isLand: boolean, customLabel?: string): string {
  if (!areaSqft || areaSqft <= 0) return 'Area on request'
  if (customLabel) return customLabel
  if (isLand && areaSqft >= 43560) {
    const acres = areaSqft / 43560
    return `${acres.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Acres`
  }
  if (isLand && areaSqft >= 2178) {
    const guntas = areaSqft / 1089
    return `${areaSqft.toLocaleString('en-IN')} sqft (${guntas.toFixed(1)} Guntas)`
  }
  return `${areaSqft.toLocaleString('en-IN')} sq.ft`
}

export function PropertyCard({
  id,
  title,
  price,
  location,
  city,
  bhk,
  bathrooms,
  area,
  imageUrl,
  isVerified,
  purpose,
  propertyType,
  verificationStatus,
  verificationChecks,
  isFavorited = false,
}: PropertyCardProps) {
  const cleanTitle = formatDisplayTitle(title)
  const finalLocationText = formatDisplayLocation(location, city)

  const formattedPrice = price > 0 ? formatIndianCurrencyShort(price) : 'Price on Request'
  const normalizedType = (propertyType || '').toUpperCase()
  const isLandOrPlot =
    normalizedType === 'PLOT' || (bhk === 0 && bathrooms === 0 && normalizedType !== 'APARTMENT')

  const typeLabel =
    normalizedType === 'PLOT'
      ? 'Plot / Land'
      : normalizedType === 'VILLA'
        ? 'Villa'
        : normalizedType === 'INDEPENDENT_HOUSE'
          ? 'Independent House'
          : normalizedType === 'COMMERCIAL'
            ? 'Commercial'
            : normalizedType === 'APARTMENT'
              ? 'Apartment'
              : isLandOrPlot
                ? 'Plot / Land'
                : 'Property'

  const areaInfo = extractDisplayAreaSqft(area, cleanTitle)
  const effectiveArea = areaInfo.sqft

  const rateText =
    price > 0 && effectiveArea > 0
      ? isLandOrPlot && effectiveArea >= 43560
        ? `${formatIndianCurrencyShort(Math.round(price / (effectiveArea / 43560)))} / Acre`
        : `₹${Math.round(price / effectiveArea).toLocaleString('en-IN')} / sq.ft`
      : null

  const { isVerified: effectiveVerified } = resolveEffectiveVerification({
    is_verified: isVerified,
    verification_status: verificationStatus,
    verification_checks: verificationChecks,
  })

  // Build clean non-zero spec pills so 0 BHK / 0 Bath / 0 sqft never look broken
  const specs: { label: string; icon: typeof BedDouble }[] = []
  if (isLandOrPlot) {
    specs.push({ label: typeLabel, icon: Compass })
    specs.push({
      label: formatLandOrArea(effectiveArea, true, areaInfo.customLabel),
      icon: Square,
    })
    if (rateText) {
      specs.push({ label: rateText, icon: MapPin })
    }
  } else {
    if (bhk > 0) specs.push({ label: `${bhk} BHK`, icon: BedDouble })
    if (bathrooms > 0) specs.push({ label: `${bathrooms} Bath`, icon: Bath })
    if (effectiveArea > 0) {
      specs.push({ label: `${effectiveArea.toLocaleString('en-IN')} sq.ft`, icon: Square })
    }
    if (specs.length === 0) {
      specs.push({ label: typeLabel, icon: Compass })
    }
  }

  return (
    <Card className="group flex flex-col overflow-hidden rounded-2xl border border-surface-200 bg-white arch-elevation-1 arch-transition hover:arch-elevation-3 hover:-translate-y-0.5 hover:border-brand-300 dark:border-surface-800 dark:bg-surface-900 dark:hover:border-brand-700 relative py-0 gap-0">
      {/* 4:3 Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-100 dark:bg-surface-800">
        <img
          src={imageUrl}
          alt={cleanTitle}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/40 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

        {/* Favorite & Compare */}
        <div className="absolute right-3 top-3 flex flex-col gap-2 z-10">
          <FavoriteButton propertyId={id} initiallyFavorited={isFavorited} />
          <CompareToggleButton propertyId={id} />
        </div>

        {/* Purpose & Type */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5 z-10">
          <span className="rounded-full bg-surface-900/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            For {purpose}
          </span>
          {propertyType && (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-surface-900 backdrop-blur-md">
              {typeLabel}
            </span>
          )}
        </div>

        {/* Location Chip */}
        <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md truncate max-w-[92%]">
            <MapPin className="h-3 w-3 shrink-0 text-brass-300" />
            <span className="truncate">{finalLocationText}</span>
          </span>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between mb-2 gap-2">
          <div>
            <div className="text-xl sm:text-2xl font-bold text-brand-700 dark:text-brand-300 tracking-tight tabular-nums">
              {formattedPrice}
              {purpose === 'RENT' && price > 0 && (
                <span className="text-xs font-medium text-surface-500"> / mo</span>
              )}
            </div>
            {!isLandOrPlot && rateText && (
              <p className="text-[11px] font-medium text-surface-500 tabular-nums">
                {rateText}
              </p>
            )}
          </div>

          {effectiveVerified ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full border border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800 shrink-0">
              <ShieldCheck className="h-3.5 w-3.5" /> Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-brass-700 bg-brass-50 px-2.5 py-1 rounded-full border border-brass-200 dark:bg-brass-700/20 dark:text-brass-300 dark:border-brass-600/40 shrink-0">
              <Clock className="h-3.5 w-3.5" /> Verification Pending
            </span>
          )}
        </div>

        <h3 className="mb-3 line-clamp-2 text-base font-bold text-surface-900 dark:text-white leading-snug group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
          {cleanTitle}
        </h3>

        <div
          className={`mt-auto grid gap-2 border-t border-surface-100 pt-3.5 text-xs font-semibold text-surface-700 dark:border-surface-800 dark:text-surface-300 ${
            specs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
          }`}
        >
          {specs.map((spec, idx) => {
            const isFullSpan = specs.length === 3 && idx === 2
            return (
              <div
                key={spec.label}
                className={`flex items-center justify-center gap-1.5 rounded-xl bg-surface-50 py-2 px-2.5 text-center dark:bg-surface-800/60 border border-surface-200/70 dark:border-surface-800 ${
                  isFullSpan ? 'col-span-2 flex-row' : 'flex-col'
                }`}
              >
                <spec.icon className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
                <span className="tabular-nums leading-tight">{spec.label}</span>
              </div>
            )
          })}
        </div>
      </CardContent>

      <CardFooter className="p-4 sm:p-5 pt-0 bg-transparent border-t-0">
        <Link href={`/property/${id}`} className="w-full">
          <Button className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold h-11 text-sm rounded-xl arch-transition shadow-sm">
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}
