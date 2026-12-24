import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { BellRing, CheckCircle2, MessageSquare, ArrowRight, Trash2 } from 'lucide-react'
import Link from 'next/link'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Notifications',
}

export default async function NotificationsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (notifications && notifications.some((n) => !n.is_read)) {
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false)
  }

  const clearAll = async () => {
    'use server'
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      const { error } = await supabase.from('notifications').delete().eq('user_id', user.id)
      if (error) console.error('Error clearing notifications:', error)
      revalidatePath('/notifications')
    }
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950">
      <div className="border-b border-surface-200/80 dark:border-surface-800/80 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-7 max-w-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 p-3.5 rounded-2xl border border-brand-200 dark:border-brand-800">
              <BellRing className="h-6 w-6" />
            </div>
            <ArchitecturalSectionHeader
              as="h1"
              eyebrow="Activity Feed"
              title="Notifications"
              description="Updates, verification alerts, and account activity"
            />
          </div>

          {notifications && notifications.length > 0 && (
            <form action={clearAll}>
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-xl hover:bg-red-100 transition-colors shadow-sm"
              >
                <Trash2 className="h-4 w-4" />
                Clear All
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 py-7 max-w-3xl">
        <ArchitecturalPanel elevation="2" className="p-5 min-h-[240px]">
          {!notifications || notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-8 px-4">
              <div className="bg-surface-100 dark:bg-surface-800 rounded-2xl p-3.5 mb-3">
                <BellRing className="h-9 w-9 text-surface-300" />
              </div>
              <h2 className="text-lg font-bold text-surface-900 dark:text-white mb-1.5">
                You&apos;re all caught up!
              </h2>
              <p className="text-sm text-surface-500 mb-4">
                No unread notifications on your account right now.
              </p>
              <Link
                href="/buy"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline dark:text-brand-300"
              >
                Explore Verified Listings <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif: {
                id: string
                is_read: boolean
                title: string
                content: string
                link: string | null
                created_at: string
              }) => (
                <ArchitecturalPanel
                  key={notif.id}
                  elevation="1"
                  className={`p-5 ${
                    notif.is_read
                      ? ''
                      : 'bg-brass-50/50 dark:bg-brass-700/15 border-brass-200 dark:border-brass-600/40'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-2.5 rounded-xl mt-0.5 ${
                        notif.title.includes('Message')
                          ? 'bg-brass-50 text-brass-600 dark:bg-brass-700/20 dark:text-brass-300'
                          : 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-300'
                      }`}
                    >
                      {notif.title.includes('Message') ? (
                        <MessageSquare className="h-5 w-5" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-1">
                        <h3
                          className={`text-base font-bold ${
                            notif.is_read
                              ? 'text-surface-900 dark:text-white'
                              : 'text-brass-700 dark:text-brass-300'
                          }`}
                        >
                          {notif.title}
                        </h3>
                        <span className="text-xs font-medium text-surface-400 shrink-0 tabular-nums">
                          {new Date(notif.created_at).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-surface-600 dark:text-surface-400 mb-3">
                        {notif.content}
                      </p>
                      {notif.link && (
                        <Link
                          href={notif.link}
                          className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 dark:text-brand-400 hover:underline"
                        >
                          View Details <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </ArchitecturalPanel>
              ))}
            </div>
          )}
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
