import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { BroadcastForm } from './BroadcastForm'
import { ArchitecturalPageHeader, ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export default async function AnnouncementsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      <ArchitecturalPageHeader
        eyebrow="Platform Broadcast"
        title="Global Announcements"
        description="Send an alert to every registered Nestara Estates user via in-app notification and OS push."
      />

      <ArchitecturalPanel elevation="2" className="p-6 md:p-8">
        <BroadcastForm />
      </ArchitecturalPanel>
      
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">
        <strong>Warning:</strong> Broadcasting will immediately send a push notification to registered devices. Please proofread your announcement before sending.
      </div>
    </div>
  )
}
