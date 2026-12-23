'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, Phone, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'
import type { User as SupabaseUser } from '@supabase/supabase-js'

export function MobileMenu({
  isProfessional,
  user,
  onSignOut,
}: {
  isProfessional?: boolean
  user: SupabaseUser | null
  onSignOut: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const primaryLinks = [
    { name: 'Buy Properties', href: '/buy' },
    { name: 'Plots & Land', href: '/buy?search=plot' },
    { name: 'Bengaluru Localities', href: '/#localities' },
    { name: 'Sell / List Property', href: '/list-property' },
    { name: 'Verification Process', href: '/verification' },
    { name: 'About Nestara', href: '/about' },
    { name: 'Contact Desk', href: '/contact' },
  ]

  const secondaryLinks = [
    { name: 'Rent Properties', href: '/rent' },
    { name: 'Commercial', href: '/commercial' },
    { name: 'Build Your Home', href: '/build-your-home' },
    { name: 'Hire Professionals', href: '/professionals' },
    isProfessional
      ? { name: 'Pro Dashboard', href: '/dashboard/professional' }
      : { name: 'Join as Pro', href: '/join-professional' },
    { name: 'EMI & Area Tools', href: '/tools' },
    { name: 'Android App', href: '/downloads' },
  ]

  return (
    <div className="md:hidden">
      <Button
        variant="ghost"
        size="icon"
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className="h-11 w-11 rounded-xl text-surface-800 dark:text-surface-200"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isOpen && (
        <div className="absolute left-0 top-16 w-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-surface-50 border-b border-surface-200 p-4 flex flex-col gap-2 shadow-xl z-50 dark:bg-surface-950 dark:border-surface-800">
          {/* Direct Call & WhatsApp inside mobile drawer */}
          <div className="grid grid-cols-2 gap-2 pb-3 mb-2 border-b border-surface-200 dark:border-surface-800">
            <a
              href={SITE_CONFIG.contact.primaryPhoneHref}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-surface-300 bg-white text-sm font-semibold text-surface-900 dark:border-surface-700 dark:bg-surface-900 dark:text-white"
            >
              <Phone className="h-4 w-4 text-brand-600" />
              Call Desk
            </a>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>

          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-surface-400">
            Explore Bengaluru
          </p>
          {primaryLinks.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`min-h-[44px] flex items-center text-sm font-medium px-3 py-2 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300 font-semibold'
                    : 'text-surface-800 hover:bg-surface-100 dark:text-surface-200 dark:hover:bg-surface-900'
                }`}
              >
                {link.name}
              </Link>
            )
          })}

          <div className="h-px bg-surface-200 dark:bg-surface-800 my-1" />
          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-surface-400">
            More Services
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {secondaryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="min-h-[44px] flex items-center text-xs font-medium px-3 py-2 rounded-xl text-surface-600 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-900"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="h-px bg-surface-200 dark:bg-surface-800 my-2" />
          {user ? (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                onSignOut()
              }}
              className="min-h-[44px] text-left text-sm font-semibold px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
            >
              Log Out
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="min-h-[44px] flex items-center justify-center text-sm font-semibold px-3 py-2 rounded-xl bg-surface-900 text-white dark:bg-brand-600"
            >
              Log In / Register
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
