import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { isSuperAdmin } from '@/lib/admin'
import Link from 'next/link'
import { MessageSquare, ArrowRight } from 'lucide-react'
import { AdvancedSearchControls } from '@/components/AdvancedSearchControls'
import { ArchitecturalPageHeader, ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export default async function AdminInboxPage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const profileRes = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const profile = profileRes.data

  if (!isSuperAdmin(user.email) && (profile?.role !== 'admin' && profile?.role !== 'ADMIN')) {
    redirect('/')
  }

  const sp = await searchParams || {}
  const q = sp.q
  const status = sp.status

  let query = supabase
    .from('enquiries')
    .select(`
      id, name, email, message, status, created_at,
      properties!inner ( title )
    `)
    .order('created_at', { ascending: false })

  if (q) {
    query = query.or(`name.ilike.%${q}%,email.ilike.%${q}%,message.ilike.%${q}%,properties.title.ilike.%${q}%`)
  }
  if (status) {
    query = query.eq('status', status)
  }

  const { data: leads } = await query

  return (
    <div className="space-y-6 pb-8">
      <ArchitecturalPageHeader
        eyebrow="Communications"
        title="Admin Inbox"
        description="Centralized queue for incoming buyer chats, property enquiries, and CRM threads."
        actions={
          <AdvancedSearchControls
            placeholder="Search messages..."
            filters={[
              { key: 'status', label: 'All Statuses', options: [
                { label: 'New', value: 'NEW' },
                { label: 'Pending', value: 'PENDING' },
                { label: 'Contacted', value: 'CONTACTED' },
                { label: 'Closed', value: 'CLOSED' }
              ]}
            ]}
          />
        }
      />

      <ArchitecturalPanel elevation="2" className="p-6 min-h-[500px]">
        {(!leads || leads.length === 0) ? (
          <div className="text-center py-20 border-2 border-dashed border-zinc-200 rounded-2xl">
            <MessageSquare className="h-10 w-10 text-zinc-300 mx-auto mb-3" />
            <p className="text-zinc-500 font-medium">No messages or leads yet.</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {leads.map((lead) => {
              const prop = Array.isArray(lead.properties) ? lead.properties[0] : (lead.properties as { title?: string } | null)
              return (
              <Link 
                key={lead.id} 
                href={`/crm/${lead.id}`}
                className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-5 rounded-2xl border border-zinc-200 hover:border-emerald-300 hover:bg-emerald-50/40 arch-transition group"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg text-zinc-900">{lead.name}</h3>
                    <span className="px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md text-[10px] font-bold uppercase tracking-wider">
                      {lead.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider mb-2">
                    Property: {prop?.title || 'Unknown Property'}
                  </p>
                  <p className="text-sm text-zinc-600 line-clamp-1 italic">
                    &ldquo;{lead.message || 'Started a chat session...'}&rdquo;
                  </p>
                </div>
                
                <div className="flex items-center gap-4 text-zinc-400 group-hover:text-emerald-700 transition-colors">
                  <span className="text-xs font-medium">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </div>
              </Link>
              )
            })}
          </div>
        )}
      </ArchitecturalPanel>
    </div>
  )
}
