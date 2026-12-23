'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, PlusCircle, User, MessageSquare } from 'lucide-react'
import type { User as SupabaseUser } from '@supabase/supabase-js'

export function MobileBottomNav({
  user,
  unreadCount,
}: {
  user: SupabaseUser | null
  unreadCount: number
}) {
  const pathname = usePathname()

  const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Buy', href: '/buy', icon: Search },
    { name: 'Sell', href: '/list-property', icon: PlusCircle, isMain: true },
    { name: 'Inbox', href: '/inbox', icon: MessageSquare, badge: unreadCount },
    { name: 'Account', href: user ? '/dashboard/buyer' : '/login', icon: User },
  ]

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface-50/98 backdrop-blur-md border-t border-surface-200 pb-2 pt-1 px-2 dark:bg-surface-950/98 dark:border-surface-800 shadow-[0_-4px_16px_rgba(28,31,30,0.06)]"
    >
      <div className="flex justify-between items-center h-14">
        {navItems.map((item) => {
          const isActive = pathname === item.href

          if (item.isMain) {
            return (
              <Link
                key={item.name}
                href={item.href}
                className="flex flex-col items-center justify-center w-full min-h-[44px] relative -top-2.5"
              >
                <div className="bg-brand-600 text-white rounded-full p-2.5 shadow-md border-2 border-surface-50 dark:border-surface-950 flex items-center justify-center">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold mt-0.5 text-surface-700 dark:text-surface-300">
                  {item.name}
                </span>
              </Link>
            )
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className="flex flex-col items-center justify-center w-full min-h-[44px] relative"
            >
              <div
                className={`p-1 ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-surface-500 dark:text-surface-400'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.badge ? (
                  <span className="absolute top-0.5 right-[26%] flex h-4 w-4 items-center justify-center rounded-full bg-brass-500 text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span
                className={`text-[10px] font-medium ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400 font-semibold'
                    : 'text-surface-500 dark:text-surface-400'
                }`}
              >
                {item.name}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
