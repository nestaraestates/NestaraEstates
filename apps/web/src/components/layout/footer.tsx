'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Phone, Mail, MapPin, MessageCircle, ShieldCheck } from 'lucide-react'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

export function Footer() {
  const pathname = usePathname()

  if (pathname?.startsWith('/admin')) {
    return null
  }

  return (
    <footer className="border-t border-surface-200 bg-surface-900 text-surface-100 pb-40 md:pb-8 dark:border-surface-800 dark:bg-surface-950">
      <div className="container mx-auto max-w-7xl px-4 pt-12 pb-6 sm:pt-16 sm:pb-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Legal Status */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <span className="font-serif-display text-2xl font-semibold tracking-tight text-white">
                {SITE_CONFIG.brandName}
              </span>
            </Link>
            <p className="text-sm text-surface-300 leading-relaxed">
              Verified plots, land, villas, and homes across {SITE_CONFIG.city}, {SITE_CONFIG.state}. Transparent document checks and direct advisory support.
            </p>
            <div className="rounded-xl border border-brass-500/30 bg-brass-500/10 p-3 text-xs text-brass-200 leading-relaxed">
              <div className="flex items-center gap-1.5 font-semibold text-brass-300 mb-1">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>RERA &amp; Registration Disclosure</span>
              </div>
              {SITE_CONFIG.legal.reraNote}
            </div>
          </div>

          {/* Bengaluru Corridors */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-brass-300 mb-4">
              Bengaluru Localities
            </h3>
            <ul className="space-y-2 text-sm text-surface-300">
              {SITE_CONFIG.localities.primary.map((loc) => (
                <li key={loc.name}>
                  <Link
                    href={`/buy?search=${encodeURIComponent(loc.name)}`}
                    className="inline-block py-0.5 hover:text-white transition-colors"
                  >
                    {loc.name}
                  </Link>
                </li>
              ))}
              {SITE_CONFIG.localities.secondary.map((loc) => (
                <li key={loc.name}>
                  <Link
                    href={`/buy?search=${encodeURIComponent(loc.name)}`}
                    className="inline-block py-0.5 text-surface-400 hover:text-white transition-colors"
                  >
                    {loc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore & Platform Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-brass-300 mb-4">
              Explore Nestara
            </h3>
            <ul className="space-y-2 text-sm text-surface-300">
              <li><Link href="/buy" className="hover:text-white transition-colors">Buy Properties</Link></li>
              <li><Link href="/buy?search=plot" className="hover:text-white transition-colors">Plots &amp; Land</Link></li>
              <li><Link href="/list-property" className="hover:text-white transition-colors">Sell / List Property</Link></li>
              <li><Link href="/verification" className="hover:text-white transition-colors">Verification Process</Link></li>
              <li><Link href="/tools" className="hover:text-white transition-colors">EMI &amp; Area Calculators</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Desk</Link></li>
              <li className="pt-2 border-t border-white/10 flex flex-wrap gap-x-3 gap-y-1 text-xs text-surface-400">
                <Link href="/rent" className="hover:text-white">Rent</Link>
                <Link href="/commercial" className="hover:text-white">Commercial</Link>
                <Link href="/build-your-home" className="hover:text-white">Build Home</Link>
                <Link href="/professionals" className="hover:text-white">Hire Pros</Link>
                <Link href="/downloads" className="hover:text-white">Android App</Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-brass-300 mb-4">
              Bengaluru Advisory Desk
            </h3>
            <div className="space-y-2.5 text-sm text-surface-300">
              <a
                href={SITE_CONFIG.contact.primaryPhoneHref}
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4 text-brand-400 shrink-0" />
                <span className="tabular-nums">{SITE_CONFIG.contact.primaryPhone}</span>
              </a>
              <a
                href={SITE_CONFIG.contact.secondaryPhoneHref}
                className="flex items-center gap-2.5 text-surface-400 hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4 text-surface-500 shrink-0" />
                <span className="tabular-nums">{SITE_CONFIG.contact.secondaryPhone} (Alternate)</span>
              </a>
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-brand-300 hover:text-brand-200 transition-colors"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>WhatsApp: {SITE_CONFIG.contact.whatsappDisplay}</span>
              </a>
              <a
                href={SITE_CONFIG.contact.emailHref}
                className="flex items-center gap-2.5 hover:text-white transition-colors break-all"
              >
                <Mail className="h-4 w-4 text-brand-400 shrink-0" />
                <span>{SITE_CONFIG.contact.email}</span>
              </a>
              <div className="flex items-start gap-2.5 text-surface-400 pt-1">
                <MapPin className="h-4 w-4 text-brass-400 shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.city}, {SITE_CONFIG.state}, {SITE_CONFIG.country}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-surface-400">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.brandName} · {SITE_CONFIG.city}, {SITE_CONFIG.state}.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>

        {/* Centered PawarClick Credit */}
        <div className="mt-5 pt-4 border-t border-white/5 text-center">
          {SITE_CONFIG.credit.url ? (
            <a
              href={SITE_CONFIG.credit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs tracking-wide text-brass-300/80 hover:text-brass-200 transition-colors"
            >
              {SITE_CONFIG.credit.label}
            </a>
          ) : (
            <span className="inline-block text-xs tracking-wide text-brass-300/75">
              {SITE_CONFIG.credit.label}
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
