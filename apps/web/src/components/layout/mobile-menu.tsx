'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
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

  const links = [
    { name: 'Buy', href: '/buy' },
    { name: 'Rent', href: '/rent' },
    { name: 'Commercial', href: '/commercial' },
    { name: 'Build Home', href: '/build-your-home' },
    { name: 'Hire Pros', href: '/professionals' },
    isProfessional
      ? { name: 'Pro Dashboard', href: '/dashboard/professional' }
      : { name: 'Join as Pro', href: '/join-professional' },
    { name: 'Verification', href: '/verification' },
    { name: 'Tools', href: '/tools' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Get the Android App', href: '/downloads' },
    { name: 'List Your Property', href: '/list-property' },
  ]

  return (
    <div className="md:hidden shrink-0">
      <Button
        variant="ghost"
        size="icon"
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className="min-h-[44px] min-w-[44px] text-surface-700 dark:text-surface-300"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isOpen && (
        <div className="absolute left-0 top-16 w-full max-h-[calc(100dvh-4rem)] overflow-y-auto bg-white border-b border-surface-200 p-4 flex flex-col gap-2 shadow-lg z-50 dark:bg-surface-950 dark:border-surface-800">
          {links.map((link) => {
            const isActive = pathname === link.href
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`text-base font-medium px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-brass-50 text-brass-600 dark:bg-brass-700/20 dark:text-brass-300 font-bold'
                    : 'text-surface-700 hover:text-surface-900 hover:bg-surface-50 dark:text-surface-300 dark:hover:text-white dark:hover:bg-surface-900'
                }`}
              >
                {link.name}
              </Link>
            )
          })}
          <div className="h-px bg-surface-200 dark:bg-surface-800 my-2" />
          {user ? (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                onSignOut()
              }}
              className="text-left text-base font-medium px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 dark:text-red-500 dark:hover:bg-red-950/30"
            >
              Log Out
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="text-left text-base font-medium px-3 py-2.5 rounded-lg text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/30"
            >
              Log In
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
