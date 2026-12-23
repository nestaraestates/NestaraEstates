'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'

export function NavLinks({ isProfessional }: { isProfessional?: boolean }) {
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const primaryLinks = [
    { name: 'Buy', href: '/buy' },
    { name: 'Plots', href: '/buy?search=plot' },
    { name: 'Localities', href: '/#localities' },
    { name: 'Sell', href: '/list-property' },
    { name: 'About', href: '/about' },
  ]

  const moreLinks = [
    { name: 'Verification Process', href: '/verification' },
    { name: 'EMI & Area Tools', href: '/tools' },
    { name: 'Rent Properties', href: '/rent' },
    { name: 'Commercial', href: '/commercial' },
    { name: 'Build Your Home', href: '/build-your-home' },
    { name: 'Hire Professionals', href: '/professionals' },
    isProfessional
      ? { name: 'Pro Dashboard', href: '/dashboard/professional' }
      : { name: 'Join as Pro', href: '/join-professional' },
    { name: 'Contact Desk', href: '/contact' },
    { name: 'Android App', href: '/downloads' },
  ]

  return (
    <nav aria-label="Primary Navigation" className="hidden md:ml-6 md:flex md:items-center md:gap-5">
      {primaryLinks.map((link) => {
        const isActive =
          link.href === '/buy'
            ? pathname === '/buy'
            : pathname === link.href
        return (
          <Link
            key={link.name}
            href={link.href}
            className={`text-sm font-medium whitespace-nowrap transition-colors py-1.5 ${
              isActive
                ? 'text-brand-600 dark:text-brand-400 font-semibold border-b-2 border-brass-500'
                : 'text-surface-700 hover:text-brand-600 dark:text-surface-300 dark:hover:text-white'
            }`}
          >
            {link.name}
          </Link>
        )
      })}

      {/* Grouped Secondary Routes (preserves all existing routes without clutter) */}
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          aria-expanded={moreOpen}
          className="inline-flex items-center gap-1 text-sm font-medium text-surface-600 hover:text-brand-600 dark:text-surface-300 dark:hover:text-white py-1.5 transition-colors"
        >
          <span>More</span>
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
        </button>

        {moreOpen && (
          <div className="absolute left-0 top-full mt-2 w-56 rounded-2xl border border-surface-200 bg-white p-2 shadow-xl z-50 dark:border-surface-800 dark:bg-surface-900">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-surface-400">
              Platform Services
            </div>
            {moreLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`block rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? 'bg-brand-50 text-brand-700 font-semibold dark:bg-brand-950/60 dark:text-brand-300'
                    : 'text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-800'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
