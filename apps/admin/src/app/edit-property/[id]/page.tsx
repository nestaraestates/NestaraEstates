import { createClient } from '@/utils/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { ArrowLeft, Edit3 } from 'lucide-react'
import Link from 'next/link'
import { EditForm } from './EditForm'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  const isAdmin = (profile?.role === 'admin' || profile?.role === 'ADMIN') || user.email === 'nestaraestates@gmail.com' || user.email === 'vineethbpawar@gmail.com'
  
  if (!isAdmin) redirect('/')

  const { data: property } = await supabase
    .from('properties')
    .select('*')
    .eq('id', (await params).id)
    .single()

  if (!property) return notFound()

  const { data: media } = await supabase
    .from('property_media')
    .select('*')
    .eq('property_id', property.id)
    .order('created_at', { ascending: true })

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-10">
      <ArchitecturalPanel elevation="1" className="p-5 flex items-center gap-4">
        <Link href="/properties" className="p-2 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-zinc-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight flex items-center gap-2">
            <Edit3 className="w-5 h-5 text-emerald-600" />
            Edit Property
          </h1>
          <p className="text-zinc-500 text-sm">Update property details directly from the admin console.</p>
        </div>
      </ArchitecturalPanel>

      <ArchitecturalPanel elevation="2" className="p-6 md:p-8">
        <EditForm property={property} initialMedia={media || []} />
      </ArchitecturalPanel>
    </div>
  )
}
