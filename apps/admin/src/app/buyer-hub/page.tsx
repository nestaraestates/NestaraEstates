import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Eye } from 'lucide-react'
import { AdvancedSearchControls } from '@/components/AdvancedSearchControls'
import { ArchitecturalPageHeader, ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'


const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)

export const dynamic = 'force-dynamic'

export default async function BuyerHubPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>}) {
  const supabase = await createClient()

  const sp = await searchParams || {}
  const q = sp.q
  const status = sp.status

  let query = supabase
    .from('enquiries')
    .select(`
      id, name, email, phone, status, created_at, property_id,
      properties!inner(title, purpose)
    `)
    .order('created_at', { ascending: false })

  if (q) {
    if (isUUID(q)) {
      query = query.or(`id.eq.${q},user_id.eq.${q},property_id.eq.${q}`)
    } else if (/^[0-9a-fA-F]{4,12}$/.test(q)) {
      const { data: allEnqs } = await supabase.from('enquiries').select('id, user_id, property_id')
      const matchedIds = allEnqs?.filter(e => 
        e.id.toLowerCase().includes(q.toLowerCase()) || 
        (e.user_id && e.user_id.toLowerCase().includes(q.toLowerCase())) || 
        (e.property_id && e.property_id.toLowerCase().includes(q.toLowerCase()))
      ).map(e => e.id) || []
      
      if (matchedIds.length > 0) {
        query = query.filter('id', 'in', `(${matchedIds.join(',')})`)
      } else {
        query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`)
      }
    } else {
      query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`)
    }
  }
  if (status) {
    query = query.eq('status', status)
  }

  const { data: leads } = await query

  return (
    <div className="space-y-6 pb-8">
      <ArchitecturalPageHeader
        eyebrow="Lead Pipeline"
        title="Buyer Hub"
        description="Manage all buyer enquiries and active consultation threads across all properties."
        actions={
          <AdvancedSearchControls
            placeholder="Search leads..."
            filters={[
              { key: 'status', label: 'All Statuses', options: [
                { label: 'New / Pending', value: 'PENDING' },
                { label: 'Contacted', value: 'CONTACTED' },
                { label: 'Closed', value: 'CLOSED' }
              ]}
            ]}
          />
        }
      />

      <ArchitecturalPanel elevation="2" className="overflow-hidden">
        <div className="p-4 border-b border-zinc-100 bg-zinc-50/70 flex items-center justify-between">
          <h2 className="font-bold text-zinc-950">All Active Leads</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 font-semibold">Lead Contact</th>
                <th className="px-4 py-3 font-semibold">Property Interest</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {leads?.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-zinc-500">No leads found.</td></tr>
              ) : leads?.map((lead) => {
                const prop = Array.isArray(lead.properties) ? lead.properties[0] : (lead.properties as { title?: string; purpose?: string } | null)
                return (
                <tr key={lead.id} className="hover:bg-emerald-50/35 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-bold text-zinc-900">{lead.name}</div>
                    <div className="text-xs text-zinc-500">{lead.phone || lead.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-900 truncate max-w-[200px]">{prop?.title || 'Unknown Property'}</div>
                    <div className="text-[10px] font-bold text-emerald-700 tracking-wider">{prop?.purpose}</div>
                  </td>
                  <td className="px-4 py-3 text-zinc-500 text-xs font-medium">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    {lead.status === 'NEW' || lead.status === 'PENDING' ? <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-1 rounded">New</span> :
                     lead.status === 'CONTACTED' ? <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-1 rounded">Contacted</span> :
                     <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-1 rounded">Closed</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/properties/${lead.property_id}?tab=buyers&lead=${lead.id}`} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50">
                      <Eye className="h-3 w-3" /> Manage Lead
                    </Link>
                  </td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </ArchitecturalPanel>
    </div>
  )
}
