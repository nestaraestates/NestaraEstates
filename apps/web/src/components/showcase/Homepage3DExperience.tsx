'use client'

import Link from 'next/link'
import {
  ShieldCheck,
  MapPin,
  ArrowRight,
  Phone,
  MessageCircle,
  CheckCircle2,
} from 'lucide-react'
import { HomeSearch } from '@/components/properties/HomeSearch'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

export function Hero3DSection({
  properties = [],
}: {
  properties?: { id: string; isVerified?: boolean }[]
}) {
  const verifiedCount = properties.filter((p) => p.isVerified).length
  const countLabel =
    verifiedCount > 0
      ? `${verifiedCount} Verified · ${properties.length} Live`
      : `${properties.length} Live ${properties.length === 1 ? 'Listing' : 'Listings'}`

  return (
    <section className="relative overflow-hidden border-b border-surface-200 bg-surface-50 dark:border-surface-800 dark:bg-surface-950">
      <div className="container mx-auto max-w-7xl px-4 py-8 sm:py-12 lg:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
                <MapPin className="h-3.5 w-3.5" />
                Bengaluru Plots, Land &amp; Villas
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass-300/70 bg-brass-50 px-3 py-1 text-xs font-semibold text-brass-700 dark:border-brass-600/40 dark:bg-brass-700/20 dark:text-brass-300 tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {countLabel}
              </span>
            </div>

            <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[54px] font-semibold tracking-tight leading-[1.08] text-surface-900 dark:text-white">
              Verified Land, Plots &amp; Homes Across{' '}
              <span className="text-brand-600 dark:text-brand-400">Bengaluru.</span>
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-surface-600 dark:text-surface-300 leading-relaxed">
              Browse live listings across Whitefield, Sarjapur Road, Electronic City, Hebbal, Devanahalli, and Hoskote — backed by transparent document checks and direct advisory support.
            </p>

            {/* Primary Search Card */}
            <div className="rounded-2xl border border-surface-200/90 bg-white p-4 sm:p-5 arch-elevation-2 dark:border-surface-800 dark:bg-surface-900">
              <HomeSearch />
            </div>

            {/* Direct Trust + Contact Row */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={SITE_CONFIG.contact.primaryPhoneHref}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-surface-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-surface-800 hover:border-brand-500 hover:text-brand-700 transition-colors dark:border-surface-700 dark:bg-surface-900 dark:text-surface-200"
              >
                <Phone className="h-4 w-4 text-brand-600" />
                <span className="tabular-nums">Call {SITE_CONFIG.contact.primaryPhone}</span>
              </a>
              <a
                href={buildWhatsAppUrl('Hello Nestara Estates, I am looking for verified plots or villas in Bengaluru.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Advisor</span>
              </a>
              <Link
                href="/buy?search=plot"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300"
              >
                <span>Browse Plots</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Golden-Hour Architectural Photography Column */}
          <div className="lg:col-span-5 space-y-3">
            <div className="relative overflow-hidden rounded-3xl border border-surface-200/80 bg-surface-900 arch-elevation-3 dark:border-surface-800">
              <div className="aspect-[4/3] sm:aspect-[16/11] lg:aspect-[4/4.3] w-full overflow-hidden">
                <img
                  src="/showcase/build-4-final.webp"
                  alt="Golden hour contemporary residential villa architecture"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

              {/* Bottom Caption - Clearly Generic Editorial Visual */}
              <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brass-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Document-First Discovery
                </p>
                <p className="mt-1 text-sm font-medium text-white/95">
                  Title, EC, Khata &amp; on-ground inspection checklist on every listing.
                </p>
                <p className="mt-2 text-[11px] text-white/70">
                  Illustrative architectural photography. Live listings appear below.
                </p>
              </div>
            </div>

            {/* Real Plot & Verification Proof Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/buy?search=plot"
                className="group flex items-center gap-3 rounded-2xl border border-surface-200 bg-white p-2.5 arch-elevation-1 hover:border-brand-400 transition-colors dark:border-surface-800 dark:bg-surface-900"
              >
                <img
                  src="/showcase/build-1-plot.webp"
                  alt="Residential plotted development at golden hour"
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-surface-900 dark:text-white group-hover:text-brand-600 transition-colors">
                    Plots &amp; Land
                  </p>
                  <p className="text-[11px] text-surface-500 truncate">
                    Devanahalli, Hoskote, Sarjapur
                  </p>
                </div>
              </Link>

              <Link
                href="/verification"
                className="group flex items-center gap-3 rounded-2xl border border-surface-200 bg-white p-2.5 arch-elevation-1 hover:border-brand-400 transition-colors dark:border-surface-800 dark:bg-surface-900"
              >
                <img
                  src="/showcase/interior-daylight.webp"
                  alt="Bright architectural residence interior"
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-16 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-surface-900 dark:text-white group-hover:text-brand-600 transition-colors">
                    4-Step Verification
                  </p>
                  <p className="text-[11px] text-surface-500 truncate">
                    Title, EC, Khata &amp; site check
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function InteractiveSpacesShowcase() {
  return null
}

export function ScrollToBuildSection() {
  return null
}
