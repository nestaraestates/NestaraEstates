'use client'

import { User, Heart, Building, MessageSquare, Inbox, Store } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export function DashboardSidebar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab')

  const isActive = (path: string, expectedTab?: string, isDefaultTab?: boolean) => {
    if (pathname !== path) return false
    if (expectedTab) {
      return tab === expectedTab || (Boolean(isDefaultTab) && !tab)
    }
    return !tab
  }

  const navItemClass = (active: boolean) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold arch-transition ${
      active
        ? 'bg-brand-50 text-brand-700 arch-elevation-1 border border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800'
        : 'text-surface-600 dark:text-surface-400 hover:bg-surface-100/80 dark:hover:bg-surface-800/60 hover:text-surface-900 dark:hover:text-white'
    }`

  return (
    <aside className="w-full md:w-72 flex-shrink-0">
      <ArchitecturalPanel elevation="1" className="p-5 sticky top-24">
        <div className="mb-5 pb-4 border-b border-surface-100 dark:border-surface-800">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Workspace
          </span>
          <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white tracking-tight mt-0.5">
            My Account
          </h2>
          <p className="text-surface-500 dark:text-surface-400 text-xs mt-1">
            Manage properties, enquiries, and profile settings
          </p>
        </div>

        <nav className="flex flex-col gap-1.5">
          <div className="text-[11px] font-bold text-surface-400 uppercase tracking-wider px-3 mt-1 mb-1">
            Buying &amp; Renting
          </div>

          <Link href="/dashboard/buyer?tab=saved" className={navItemClass(isActive('/dashboard/buyer', 'saved'))}>
            <Heart className={`h-4 w-4 ${isActive('/dashboard/buyer', 'saved') ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400'}`} />
            Saved Properties
          </Link>

          <Link href="/dashboard/buyer?tab=enquiries" className={navItemClass(isActive('/dashboard/buyer', 'enquiries', true))}>
            <MessageSquare className={`h-4 w-4 ${isActive('/dashboard/buyer', 'enquiries', true) ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400'}`} />
            My Enquiries
          </Link>

          <Link href="/dashboard/service-requests" className={navItemClass(isActive('/dashboard/service-requests'))}>
            <Inbox className={`h-4 w-4 ${isActive('/dashboard/service-requests') ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400'}`} />
            Service Requests
          </Link>

          <div className="text-[11px] font-bold text-surface-400 uppercase tracking-wider px-3 mt-5 mb-1">
            Selling &amp; Leasing
          </div>

          <Link href="/dashboard/seller?tab=listings" className={navItemClass(isActive('/dashboard/seller', 'listings', true))}>
            <Building className={`h-4 w-4 ${isActive('/dashboard/seller', 'listings', true) ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400'}`} />
            My Listings
          </Link>

          <Link href="/dashboard/seller?tab=inbox" className={navItemClass(isActive('/dashboard/seller', 'inbox'))}>
            <Store className={`h-4 w-4 ${isActive('/dashboard/seller', 'inbox') ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400'}`} />
            Seller Inbox
          </Link>

          <div className="text-[11px] font-bold text-surface-400 uppercase tracking-wider px-3 mt-5 mb-1">
            Account &amp; Settings
          </div>

          <Link href="/dashboard/profile" className={navItemClass(isActive('/dashboard/profile'))}>
            <User className={`h-4 w-4 ${isActive('/dashboard/profile') ? 'text-brand-600 dark:text-brand-400' : 'text-surface-400'}`} />
            Profile &amp; Settings
          </Link>
        </nav>
      </ArchitecturalPanel>
    </aside>
  )
}
