import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import { ProfileForm } from '@/components/dashboard/ProfileForm'

export const metadata: Metadata = {
  title: 'Profile Settings',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in.</div>
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const googleOrAuthName =
    (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
    (typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()) ||
    ''

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-4 border-b border-surface-100 dark:border-surface-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Account &amp; Settings
        </span>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-surface-900 dark:text-white tracking-tight mt-0.5">
          Profile Settings
        </h1>
      </div>
      <ProfileForm
        profile={profile || { id: user.id, email: user.email }}
        authFullName={googleOrAuthName}
        authEmail={user.email || ''}
      />
    </div>
  )
}
