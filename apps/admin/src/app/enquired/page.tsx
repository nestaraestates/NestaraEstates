import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import { Eye } from 'lucide-react'
import { AdvancedSearchControls } from '@/components/AdvancedSearchControls'
import { ArchitecturalPageHeader, ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

const isUUID = (str: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str)
export const dynamic = 'force-dynamic'

export default async function EnquiredPropertiesPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>}) {
  const supabase = await createClient()

  const sp = await searchParams || {}
  const q = sp.q
  const purpose = sp.purpose

  let query = supabase
    .from('properties')
    .select('id, title, price, purpose, status, enquiries!inner(id)')
    .order('created_at', { ascending: false })

  if (q) {
    if (isUUID(q)) {
      query = query.or(`id.eq.${q},owner_id.eq.${q}`)
    } else {
      const { data: matchedProfiles } = await supabase.from('profiles').select('id').or(`full_name.ilike.%${q}%,email.ilike.%${q}%`)
      const matchedProfileIds = matchedProfiles?.map(p => p.id) || []
      let orStr = `title.ilike.%${q}%`
      if (matchedProfileIds.length > 0) {
        orStr += `,owner_id.in.(${matchedProfileIds.join(',')})`
      }
      query = query.or(orStr)
    }
  }
  if (purpose) {
    query = query.eq('purpose', purpose)
  }

  const { data: properties } = await query

  // Deduplicate properties (since the inner join will return multiple rows if multiple enquiries)
  const uniquePropsMap = new Map()
  properties?.forEach(p => {
    if (!uniquePropsMap.has(p.id)) {
      uniquePropsMap.set(p.id, { ...p, leadCount: 1 })
    } else {
      uniquePropsMap.get(p.id).leadCount++
    }
  })
  
  const uniqueProps = Array.from(uniquePropsMap.values())

  return (
    <div className="space-y-6 pb-8">
      <ArchitecturalPageHeader
        eyebrow="Active Demand"
        title="Enquired Properties"
        description="Properties currently receiving verified buyer interest and enquiry threads."
        actions={
          <AdvancedSearchControls
            placeholder="Search properties..."
            filters={[
              { key: 'purpose', label: 'All Purposes', options: [
                { label: 'Buy', value: 'BUY' },
                { label: 'Rent', value: 'RENT' },
                { label: 'Commercial', value: 'COMMERCIAL' }
              ]}
            ]}
          />
        }
      />

      <ArchitecturalPanel elevation="2" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-zinc-50 text-zinc-500 border-b border-zinc-200 text-[10px] uppercase tracking-wider font-bold">
              <tr>
                <th className="px-4 py-3 font-semibold">Property</th>
                <th className="px-4 py-3 font-semibold">Purpose</th>
                <th className="px-4 py-3 font-semibold">Active Leads</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {uniqueProps.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-zinc-500">No properties with active leads found.</td></tr>
              ) : uniqueProps.map((prop: { id: string; title: string; purpose: string; leadCount: number }) => (
                <tr key={prop.id} className="hover:bg-emerald-50/35 transition-colors">
                  <td className="px-4 py-3 font-bold text-zinc-900">{prop.title}</td>
                  <td className="px-4 py-3 font-medium text-zinc-500">{prop.purpose}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center justify-center bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full text-xs tabular-nums">
                      {prop.leadCount}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/properties/${prop.id}?tab=buyers`} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50">
                      <Eye className="h-3 w-3" /> View Leads
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ArchitecturalPanel>
    </div>
  )
}
