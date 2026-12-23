'use client'

import Link from 'next/link'
import { Phone, MessageCircle, User, LogOut, MessageSquare, MapPin, CalendarCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/utils/supabase/client'
import { NavLinks } from './nav-links'
import { NotificationBell } from './NotificationBell'
import { MobileMenu } from './mobile-menu'
import { MobileBottomNav } from './MobileBottomNav'
import { useEffect, useState } from 'react'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { useLocation } from './LocationContext'
import { LocationPickerModal } from './LocationPickerModal'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

export function Navbar() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isProfessional, setIsProfessional] = useState(false)
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false)
  const supabase = createClient()
  const { location, isLocating } = useLocation()

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const { count } = await supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)
          .eq('is_read', false)
        setUnreadCount(count || 0)

        const { data: profile } = await supabase
          .from('profiles')
          .select('professional_type')
          .eq('id', user.id)
          .single()

        setIsProfessional(!!(profile?.professional_type && profile.professional_type.length > 0))
      }
    }
    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null)
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const bookVisitHref = buildWhatsAppUrl(
    'Hello Nestara Estates, I would like to book a site visit in Bengaluru.'
  )

  return (
    <>
      <LocationPickerModal isOpen={isLocationModalOpen} onClose={() => setIsLocationModalOpen(false)} />
      <header className="sticky top-0 z-50 w-full border-b border-surface-200/90 bg-surface-50/95 backdrop-blur-md dark:border-surface-800 dark:bg-surface-950/92">
        <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4 max-w-7xl">
          <div className="flex items-center gap-2 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <img
                src="/logo.png"
                alt="Nestara Estates"
                width={148}
                height={38}
                fetchPriority="high"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>

            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              aria-label="Choose location"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-surface-200 bg-white px-2.5 py-1 text-xs font-medium text-surface-700 hover:border-brand-400 hover:text-brand-700 transition-colors dark:border-surface-800 dark:bg-surface-900 dark:text-surface-300"
            >
              <MapPin className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400 shrink-0" />
              <span className="max-w-[96px] truncate">
                {isLocating ? '...' : location.city || SITE_CONFIG.city}
              </span>
            </button>

            <NavLinks isProfessional={isProfessional} />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mobile quick location + call */}
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              aria-label="Choose location"
              className="sm:hidden inline-flex h-11 w-11 items-center justify-center rounded-xl text-surface-700 hover:bg-surface-100 dark:text-surface-300 dark:hover:bg-surface-800"
            >
              <MapPin className="h-5 w-5 text-brand-600 dark:text-brand-400" />
            </button>

            <a
              href={SITE_CONFIG.contact.primaryPhoneHref}
              className="hidden xl:inline-flex items-center gap-1.5 text-xs font-semibold text-surface-700 hover:text-brand-600 dark:text-surface-200 dark:hover:text-brand-400 px-2.5 py-2 rounded-xl transition-colors"
            >
              <Phone className="h-3.5 w-3.5 text-brand-600 dark:text-brand-400" />
              <span className="tabular-nums">{SITE_CONFIG.contact.primaryPhone}</span>
            </a>

            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 sm:h-9 items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 text-xs font-semibold text-brand-700 hover:bg-brand-100 transition-colors dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300"
              aria-label="WhatsApp Nestara Estates"
            >
              <MessageCircle className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>

            <a
              href={bookVisitHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex"
            >
              <Button className="h-9 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-4 text-xs shadow-sm">
                <CalendarCheck className="h-3.5 w-3.5 mr-1.5" />
                Book Visit
              </Button>
            </a>

            {user ? (
              <div className="hidden md:flex items-center gap-1.5 pl-1 border-l border-surface-200 dark:border-surface-800">
                <NotificationBell initialCount={unreadCount} userId={user.id} />
                <Link href="/inbox" aria-label="Inbox">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-xl text-brand-700 bg-brand-50 hover:bg-brand-100 dark:text-brand-300 dark:bg-brand-950/50"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span className="sr-only">Inbox</span>
                  </Button>
                </Link>
                <Link href="/dashboard/buyer" aria-label="Dashboard">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-surface-200"
                  >
                    <User className="h-4 w-4" />
                    <span className="sr-only">Dashboard</span>
                  </Button>
                </Link>
                <Button
                  onClick={handleSignOut}
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-xl text-surface-600 hover:text-surface-900 dark:text-surface-400"
                  aria-label="Log out"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="sr-only">Log out</span>
                </Button>
              </div>
            ) : (
              <Link href="/login" className="hidden md:inline-flex">
                <Button
                  variant="outline"
                  className="h-9 rounded-xl border-surface-300 text-surface-800 hover:bg-surface-100 dark:border-surface-700 dark:text-surface-200 text-xs font-semibold px-3"
                >
                  <User className="h-3.5 w-3.5 mr-1.5" />
                  Log In
                </Button>
              </Link>
            )}

            <MobileMenu isProfessional={isProfessional} user={user} onSignOut={handleSignOut} />
          </div>
        </div>
      </header>
      <MobileBottomNav user={user} unreadCount={unreadCount} />
    </>
  )
}
