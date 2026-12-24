import type { Metadata } from 'next'
import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { HardHat, MapPin, Calendar, IndianRupee, FileText } from 'lucide-react'
import { DeleteRequestButton } from './DeleteRequestButton'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Service Requests',
}

export default async function ServiceRequestsDashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return <div>Please log in.</div>
  }

  const { data: requests } = await supabase
    .from('service_requests')
    .select('*')
    .eq('customer_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-surface-100 dark:border-surface-800">
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Build &amp; Services
        </span>
        <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-surface-900 dark:text-white tracking-tight mt-0.5">
          My Service Requests
        </h1>
      </div>

      <div className="space-y-4">
        {requests?.map((req: {
          id: string
          service_category: string
          status: string
          budget_approx: string | number | null
          details: string | null
          location_data?: { city?: string; start_date?: string } | null
        }) => (
          <ArchitecturalPanel key={req.id} elevation="1" className="p-5 flex flex-col gap-4">
            <div className="flex justify-between items-start gap-3">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <HardHat className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  <h3 className="font-bold text-lg text-surface-900 dark:text-white">
                    {req.service_category}
                  </h3>
                </div>
                <span className="self-start px-3 py-0.5 bg-brand-100 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 rounded-full text-xs font-bold uppercase tracking-wider">
                  Status: {req.status}
                </span>
              </div>
              <DeleteRequestButton id={req.id} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-surface-600 dark:text-surface-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-500 shrink-0" />
                <span>{req.location_data?.city || 'Location not specified'}</span>
              </div>
              <div className="flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="tabular-nums">Budget Approx: ₹{req.budget_approx}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-500 shrink-0" />
                <span>Starts: {req.location_data?.start_date || 'N/A'}</span>
              </div>
            </div>

            <div className="bg-surface-50 dark:bg-surface-950 p-4 rounded-xl border border-surface-100 dark:border-surface-800">
              <div className="flex items-center gap-2 mb-1 text-surface-700 dark:text-surface-300 font-semibold text-xs uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5 text-brand-500" /> Details
              </div>
              <p className="text-sm text-surface-600 dark:text-surface-400">{req.details}</p>
            </div>
          </ArchitecturalPanel>
        ))}

        {(!requests || requests.length === 0) && (
          <ArchitecturalPanel elevation="1" className="py-8 px-5 text-center flex flex-col items-center">
            <HardHat className="w-10 h-10 text-surface-300 mb-3" />
            <h3 className="text-base font-bold text-surface-900 dark:text-white mb-1.5">No Service Requests Yet</h3>
            <p className="text-surface-500 dark:text-surface-400 text-sm mb-5 max-w-sm">
              You haven&apos;t submitted any home building or professional service requests.
            </p>
            <Link
              href="/build-your-home"
              className="px-5 py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-xl hover:bg-brand-700 transition-colors"
            >
              Start a Project
            </Link>
          </ArchitecturalPanel>
        )}
      </div>
    </div>
  )
}
