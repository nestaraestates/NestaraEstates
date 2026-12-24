'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function NavLinks({ isProfessional }: { isProfessional?: boolean }) {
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
    { name: 'Tools', href: '/tools' },
  ]

  return (
    <nav aria-label="Primary Navigation" className="hidden md:ml-6 md:flex md:items-center md:gap-4 lg:gap-5">
      {links.map((link) => {
        const isActive = pathname === link.href
        return (
          <Link
            key={link.name}
            href={link.href}
            className={`text-sm font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'text-brass-600 dark:text-brass-400 font-bold'
                : 'text-surface-600 hover:text-surface-900 dark:text-surface-400 dark:hover:text-white'
            }`}
          >
            {link.name}
          </Link>
        )
      })}
    </nav>
  )
}
