'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Phone, MessageCircle, CalendarCheck } from 'lucide-react'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

const HIDDEN_PREFIXES = [
  '/admin',
  '/property/',
  '/login',
  '/signup',
  '/forgot-password',
  '/verify-reset-code',
  '/update-password',
  '/onboarding',
  '/dashboard',
  '/inbox',
  '/notifications',
  '/list-property',
  '/edit-property',
]

/**
 * Global no-login-wall Call, WhatsApp, and Book Site Visit floating action bar.
 * Shown on public discovery/marketing pages; hidden on auth/account pages and when footer enters view.
 */
export function StickyContactBar() {
  const pathname = usePathname()
  const [footerVisible, setFooterVisible] = useState(false)

  const isHiddenRoute = Boolean(
    pathname && HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  )

  useEffect(() => {
    if (isHiddenRoute) return
    const footerEl = document.querySelector('footer')
    if (!footerEl) return

    const observer = new IntersectionObserver(
      (entries) => {
        setFooterVisible(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.05 }
    )
    observer.observe(footerEl)
    return () => observer.disconnect()
  }, [isHiddenRoute, pathname])

  if (isHiddenRoute) {
    return null
  }

  const visitUrl = buildWhatsAppUrl(
    'Hello Nestara Estates, I would like to book a site visit for a Bengaluru property.'
  )

  const visibilityClass = footerVisible
    ? 'opacity-0 pointer-events-none translate-y-2'
    : 'opacity-100 translate-y-0'

  return (
    <>
      {/* Desktop Floating Action Pill */}
      <div
        className={`hidden md:flex fixed bottom-5 right-5 z-40 items-center gap-2 rounded-2xl border border-surface-200/90 bg-white/95 p-2 shadow-xl backdrop-blur-md transition-all duration-200 dark:border-surface-800 dark:bg-surface-900/95 ${visibilityClass}`}
      >
        <a
          href={SITE_CONFIG.contact.primaryPhoneHref}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-surface-200 bg-surface-50 px-3.5 text-xs font-semibold text-surface-900 hover:border-brand-400 hover:text-brand-700 transition-colors dark:border-surface-700 dark:bg-surface-800 dark:text-white"
        >
          <Phone className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <span>Call</span>
        </a>
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 px-4 text-xs font-semibold text-white transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp</span>
        </a>
        <a
          href={visitUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-brass-500 hover:bg-brass-600 px-4 text-xs font-semibold text-white transition-colors"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book Visit</span>
        </a>
      </div>

      {/* Mobile Compact Sticky Strip above Bottom Nav */}
      <div
        className={`md:hidden fixed bottom-[80px] left-2.5 right-2.5 z-40 grid grid-cols-3 gap-1.5 rounded-2xl border border-surface-200/90 bg-white/96 p-1.5 shadow-lg backdrop-blur-md transition-all duration-200 dark:border-surface-800 dark:bg-surface-900/96 ${visibilityClass}`}
      >
        <a
          href={SITE_CONFIG.contact.primaryPhoneHref}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-surface-100 text-xs font-semibold text-surface-900 dark:bg-surface-800 dark:text-white"
        >
          <Phone className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <span>Call</span>
        </a>
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-brand-600 text-xs font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp</span>
        </a>
        <a
          href={visitUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-brass-500 text-xs font-semibold text-white"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book Visit</span>
        </a>
      </div>
    </>
  )
}
