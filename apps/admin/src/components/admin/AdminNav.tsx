'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, Building, MessageSquare, Store, Target } from 'lucide-react'

export function AdminDesktopNav() {
  const pathname = usePathname()

  const links = [
    { name: 'Home', href: '/', icon: LayoutDashboard, matchExact: true },
    { name: 'Seller Hub', href: '/seller-hub', icon: Store, matchExact: false },
    { name: 'Buyer Hub', href: '/buyer-hub', icon: Users, matchExact: false },
    { name: 'Messages', href: '/messages', icon: MessageSquare, matchExact: false },
    { name: 'All Properties', href: '/properties', icon: Building, matchExact: false },
    { name: 'Enquired Properties', href: '/enquired', icon: Target, matchExact: false },
    { name: 'Management', href: '/management', icon: Users, matchExact: true },
    { name: 'Professionals', href: '/management/professionals', icon: Building, matchExact: false },
  ]

  return (
    <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 mt-2">
      <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-400 font-bold mb-3 px-3">
        Operations Menu
      </div>
      
      {links.map((link) => {
        const Icon = link.icon
        const isActive = link.matchExact ? pathname === link.href : pathname?.startsWith(link.href)
        
        return (
          <Link key={link.href} href={link.href} className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold arch-transition ${
            isActive
              ? 'bg-zinc-950 text-white arch-elevation-1'
              : 'text-zinc-600 hover:bg-zinc-100/90 hover:text-zinc-950'
          }`}>
            <Icon className={`h-4 w-4 transition-colors ${isActive ? 'text-emerald-400' : 'text-zinc-400 group-hover:text-emerald-600'}`} />
            <span className="flex-1 truncate">{link.name}</span>
            {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
          </Link>
        )
      })}
    </nav>
  )
}

export function AdminMobileNav() {
  const pathname = usePathname()

  const links = [
    { name: 'Home', href: '/', icon: LayoutDashboard, matchExact: true },
    { name: 'Sellers', href: '/seller-hub', icon: Store, matchExact: false },
    { name: 'Buyers', href: '/buyer-hub', icon: Users, matchExact: false },
    { name: 'Msgs', href: '/messages', icon: MessageSquare, matchExact: false },
    { name: 'Assets', href: '/properties', icon: Building, matchExact: false },
    { name: 'Leads', href: '/enquired', icon: Target, matchExact: false },
    { name: 'Manage', href: '/management', icon: Users, matchExact: true },
    { name: 'Pros', href: '/management/professionals', icon: Building, matchExact: false },
  ]

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/95 backdrop-blur-md border-t border-zinc-200 flex justify-around items-center px-1 z-50 pb-safe shadow-[0_-8px_20px_-6px_rgba(9,9,11,0.08)]">
      {links.map((link) => {
        const Icon = link.icon
        const isActive = link.matchExact ? pathname === link.href : pathname?.startsWith(link.href)
        
        return (
          <Link key={link.href} href={link.href} className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
            isActive ? 'text-emerald-700' : 'text-zinc-400 hover:text-zinc-900'
          }`}>
            <Icon className="h-5 w-5" />
            <span className="text-[9px] font-bold truncate px-1 max-w-full">{link.name}</span>
          </Link>
        )
      })}
    </nav>
  )
}
