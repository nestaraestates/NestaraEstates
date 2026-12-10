import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { UserCheck } from 'lucide-react'
import { OnboardingForm } from './OnboardingForm'
import { AuthArchitecturalShell } from '@/components/auth/AuthArchitecturalShell'

export default async function OnboardingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('phone_number, address, full_name')
    .eq('id', user.id)
    .single()

  if (profile?.phone_number && profile?.address) {
    redirect('/dashboard/profile')
  }

  const providers = user.app_metadata?.providers || []
  const needsPassword = providers.includes('google') && !providers.includes('email')

  return (
    <AuthArchitecturalShell
      eyebrow="Account Setup"
      title="Complete Your Profile"
      description="Tell us a bit more about yourself to personalize your Nestara experience."
      icon={<UserCheck className="h-6 w-6" />}
      maxWidthClass="max-w-xl"
    >
      <OnboardingForm initialName={profile?.full_name || ''} needsPassword={needsPassword} />
    </AuthArchitecturalShell>
  )
}
