'use client'

import Link from 'next/link'
import { Smartphone, User, LogOut, MessageSquare, MapPin } from 'lucide-react'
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
import { SITE_CONFIG } from '@/config/site'

export function Navbar() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [unreadCount, setUnreadCount] = useState(0)
  const [isProfessional, setIsProfessional] = useState(false)
  const [profileName, setProfileName] = useState('')
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false)
  const supabase = createClient()
  const { location, isLocating } = useLocation()

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      if (user) {
        const [{ count }, { data: profile }] = await Promise.all([
          supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('is_read', false),
          supabase
            .from('profiles')
            .select('professional_type, full_name')
            .eq('id', user.id)
            .single(),
        ])
        setUnreadCount(count || 0)
        setIsProfessional(!!(profile?.professional_type && profile.professional_type.length > 0))
        const googleName =
          (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
          (typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()) ||
          ''
        setProfileName((profile?.full_name || googleName || '').trim())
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

  const displayCity =
    !location.city || location.city === 'Anywhere' ? SITE_CONFIG.city : location.city

  const avatarUrl =
    (typeof user?.user_metadata?.avatar_url === 'string' && user.user_metadata.avatar_url) ||
    (typeof user?.user_metadata?.picture === 'string' && user.user_metadata.picture) ||
    ''
  const shortDisplayName = profileName ? profileName.split(' ')[0] : 'Account'

  return (
    <>
      <LocationPickerModal isOpen={isLocationModalOpen} onClose={() => setIsLocationModalOpen(false)} />
      <header className="sticky top-0 z-50 w-full border-b border-surface-200 bg-white/85 backdrop-blur-md dark:border-surface-800 dark:bg-surface-950/85">
        <div className="container mx-auto flex h-16 items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2 shrink-0">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <img
                src="/logo.png"
                alt="Nestara Estates"
                width={160}
                height={40}
                fetchPriority="high"
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>
            <Button
              variant="ghost"
              className="hidden sm:flex items-center gap-1 text-sm font-medium text-surface-700 hover:text-surface-900 dark:text-surface-300 dark:hover:text-white shrink-0"
              onClick={() => setIsLocationModalOpen(true)}
            >
              <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              {isLocating ? '...' : displayCity}
            </Button>
            <NavLinks isProfessional={isProfessional} />
          </div>

          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <Button
              variant="ghost"
              aria-label="Choose location"
              className="sm:hidden flex min-h-[44px] min-w-[44px] items-center justify-center text-sm font-medium text-surface-700 hover:text-surface-900 dark:text-surface-300 p-2 shrink-0"
              onClick={() => setIsLocationModalOpen(true)}
            >
              <MapPin className="h-4 w-4" />
            </Button>

            <Link href="/downloads" target="_blank" className="shrink-0">
              <Button
                variant="ghost"
                className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-500 dark:hover:bg-emerald-950/30 font-bold hidden sm:flex items-center gap-2 whitespace-nowrap"
              >
                <Smartphone className="h-4 w-4" />
                Get App
              </Button>
            </Link>

            <div className="flex md:hidden items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5 min-w-0 flex-1">
              <Link href="/buy" className="text-[13px] font-medium text-surface-700 dark:text-surface-300 whitespace-nowrap">Buy</Link>
              <Link href="/rent" className="text-[13px] font-medium text-surface-700 dark:text-surface-300 whitespace-nowrap">Rent</Link>
              <Link href="/commercial" className="text-[13px] font-medium text-surface-700 dark:text-surface-300 whitespace-nowrap">Commercial</Link>
              <Link href="/build-your-home" className="text-[13px] font-medium text-brand-600 dark:text-brand-400 whitespace-nowrap">Build</Link>
              <Link href="/professionals" className="text-[13px] font-medium text-indigo-600 dark:text-indigo-400 whitespace-nowrap">Hire Pros</Link>
              {isProfessional ? (
                <Link href="/dashboard/professional" className="text-[13px] font-medium text-brand-600 dark:text-brand-400 whitespace-nowrap">Pro Hub</Link>
              ) : (
                <Link href="/join-professional" className="text-[13px] font-medium text-surface-700 dark:text-surface-300 whitespace-nowrap">Join Pro</Link>
              )}
            </div>

            <Link href="/list-property" className="hidden sm:block shrink-0">
              <Button
                variant="outline"
                className="border-brass-500 text-brass-600 hover:bg-brass-50 dark:border-brass-400 dark:text-brass-300 dark:hover:bg-brass-700/20 whitespace-nowrap"
              >
                List Your Property
              </Button>
            </Link>

            {user ? (
              <div className="hidden md:flex items-center gap-1.5 shrink-0">
                <NotificationBell initialCount={unreadCount} userId={user.id} />
                <Link href="/inbox" aria-label="Inbox">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-brass-600 hover:text-brass-700 bg-brass-50 hover:bg-brass-100 dark:text-brass-300 dark:bg-brass-700/20"
                  >
                    <MessageSquare className="h-5 w-5" />
                    <span className="sr-only">Inbox</span>
                  </Button>
                </Link>
                <Link href="/dashboard/profile" aria-label="Account profile">
                  <Button
                    variant="ghost"
                    className="h-9 px-2.5 gap-2 rounded-xl text-surface-800 hover:bg-surface-100 dark:text-surface-200 dark:hover:bg-surface-800"
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={profileName || 'User'}
                        className="h-6 w-6 rounded-full object-cover border border-surface-200"
                      />
                    ) : (
                      <User className="h-4 w-4 text-brass-600 dark:text-brass-400" />
                    )}
                    <span className="text-xs font-semibold max-w-[90px] truncate hidden lg:inline">
                      {shortDisplayName}
                    </span>
                  </Button>
                </Link>
                <Button
                  onClick={handleSignOut}
                  variant="ghost"
                  size="icon"
                  aria-label="Log out"
                  className="text-surface-600 hover:text-surface-900 dark:text-surface-400"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="sr-only">Log out</span>
                </Button>
              </div>
            ) : (
              <Link href="/login" className="hidden md:inline-flex shrink-0" aria-label="Log in">
                <Button
                  variant="ghost"
                  className="h-9 px-3 gap-1.5 rounded-xl text-surface-700 hover:text-surface-900 hover:bg-surface-100 dark:text-surface-300 dark:hover:text-white text-sm font-medium whitespace-nowrap"
                >
                  <User className="h-4 w-4" />
                  <span>Log in</span>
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
