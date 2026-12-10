import { CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bell } from 'lucide-react'
import { ArchitecturalPageHeader, ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export default function NotificationsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      <ArchitecturalPageHeader
        eyebrow="System Alerts"
        title="Notifications"
        description="Manage your operational alerts and system notifications."
      />

      <ArchitecturalPanel elevation="2">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>You have no new notifications.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
            <p className="text-zinc-500 font-medium">All caught up!</p>
          </div>
        </CardContent>
      </ArchitecturalPanel>
    </div>
  )
}
