import type { Metadata } from 'next'
import Link from 'next/link'
import { Target, Eye, ShieldCheck, MapPin, FileCheck2, Phone, MessageCircle } from 'lucide-react'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { Button } from '@/components/ui/button'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

export const metadata: Metadata = {
  title: 'About Us - Transparent Bengaluru Real Estate Advisory',
  description:
    'Learn about Nestara Estates in Bengaluru, focused on verified residential plots, land, villas, and transparent document checks.',
  keywords: [
    'about Nestara Estates',
    'Bengaluru real estate advisory',
    'verified plots Bengaluru',
    'property verification platform',
  ],
  alternates: {
    canonical: '/about',
  },
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl space-y-14">
      <ArchitecturalSectionHeader
        as="h1"
        eyebrow="Bengaluru Real Estate"
        title="About Nestara Estates"
        description="We focus on clear-title plots, land parcels, and residential homes across Bengaluru — prioritizing document transparency and direct human advisory over hype."
        align="center"
      />

      {/* Mission & Approach */}
      <div className="grid md:grid-cols-2 gap-6">
        <ArchitecturalPanel elevation="2" className="p-6 sm:p-8">
          <div className="bg-brand-50 dark:bg-brand-950/50 w-12 h-12 flex items-center justify-center rounded-2xl mb-5 text-brand-700 dark:text-brand-300">
            <Target className="h-6 w-6" />
          </div>
          <h2 className="font-serif-display text-2xl font-semibold mb-3 text-surface-900 dark:text-white">
            Our Focus
          </h2>
          <p className="text-surface-600 dark:text-surface-400 leading-relaxed text-sm sm:text-base">
            To simplify buying and selling plots, villas, and homes in Bengaluru by putting document verification status, accurate area specs, and direct contact upfront.
          </p>
        </ArchitecturalPanel>

        <ArchitecturalPanel elevation="2" className="p-6 sm:p-8">
          <div className="bg-brass-50 dark:bg-brass-700/20 w-12 h-12 flex items-center justify-center rounded-2xl mb-5 text-brass-600 dark:text-brass-300">
            <Eye className="h-6 w-6" />
          </div>
          <h2 className="font-serif-display text-2xl font-semibold mb-3 text-surface-900 dark:text-white">
            Honest Listings Only
          </h2>
          <p className="text-surface-600 dark:text-surface-400 leading-relaxed text-sm sm:text-base">
            Listings only display the Verified badge once structured legal and physical checks are completed; unreviewed submissions remain clearly marked Pending.
          </p>
        </ArchitecturalPanel>
      </div>

      {/* Core Pillars */}
      <div>
        <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-center mb-8 text-surface-900 dark:text-white">
          How We Work
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <ArchitecturalPanel elevation="1" className="p-6 text-center">
            <div className="mx-auto bg-brand-50 dark:bg-brand-950/50 w-12 h-12 flex items-center justify-center rounded-2xl mb-4 text-brand-700 dark:text-brand-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Structured Verification</h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm">
              Title deed continuity, encumbrance checks, Khata/tax receipts, and site visits before a property receives the Verified badge.
            </p>
          </ArchitecturalPanel>
          <ArchitecturalPanel elevation="1" className="p-6 text-center">
            <div className="mx-auto bg-brass-50 dark:bg-brass-700/20 w-12 h-12 flex items-center justify-center rounded-2xl mb-4 text-brass-600 dark:text-brass-300">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Bengaluru Corridor Depth</h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm">
              Focused coverage across Whitefield, Sarjapur Road, Electronic City, Hebbal, Devanahalli, Hoskote, KR Puram, and Kolar Road.
            </p>
          </ArchitecturalPanel>
          <ArchitecturalPanel elevation="1" className="p-6 text-center">
            <div className="mx-auto bg-brand-50 dark:bg-brand-950/50 w-12 h-12 flex items-center justify-center rounded-2xl mb-4 text-brand-700 dark:text-brand-300">
              <FileCheck2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold mb-2">Direct Access, No Spam</h3>
            <p className="text-surface-600 dark:text-surface-400 text-sm">
              Reach our Bengaluru advisory desk directly via Call or WhatsApp without mandatory account gates.
            </p>
          </ArchitecturalPanel>
        </div>
      </div>

      {/* Contact CTA */}
      <ArchitecturalPanel elevation="2" tone="dark" className="p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="font-serif-display text-2xl font-semibold text-white">
            Planning a Site Visit in Bengaluru?
          </h3>
          <p className="text-sm text-surface-300 mt-1">
            {SITE_CONFIG.legal.reraNote}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a href={SITE_CONFIG.contact.primaryPhoneHref}>
            <Button variant="outline" className="h-11 rounded-xl border-white/25 text-white hover:bg-white/10">
              <Phone className="mr-2 h-4 w-4" /> Call {SITE_CONFIG.contact.primaryPhone}
            </Button>
          </a>
          <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
            <Button className="h-11 rounded-xl bg-brand-500 hover:bg-brand-400 text-white font-semibold">
              <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp Desk
            </Button>
          </a>
          <Link href="/buy">
            <Button variant="secondary" className="h-11 rounded-xl font-semibold">
              Browse Listings
            </Button>
          </Link>
        </div>
      </ArchitecturalPanel>
    </div>
  )
}
