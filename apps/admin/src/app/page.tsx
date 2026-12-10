import { createClient } from '@/utils/supabase/server'
import { Megaphone, Users, User, Building, ShieldCheck, ShieldAlert, ArrowRight, MessageSquare, Activity, MapPin, Smartphone } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { ArchitecturalPageHeader, ArchitecturalPanel, ArchitecturalStatCard } from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: usersCount },
    { count: propsCount },
    { count: verifiedCount },
    { count: unverifiedCount },
    { data: recentUnverified }
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('properties').select('*', { count: 'exact', head: true }),
    supabase.from('properties').select('*', { count: 'exact', head: true }).eq('is_verified', true),
    supabase.from('properties').select('*', { count: 'exact', head: true }).eq('is_verified', false),
    supabase.from('properties')
      .select('id, title, city, created_at, profiles(full_name)')
      .eq('is_verified', false)
      .order('created_at', { ascending: false })
      .limit(5)
  ])

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-12">
      {/* Header */}
      <ArchitecturalPageHeader
        eyebrow="NestaraOS Operations"
        title="Dashboard Overview"
        description="Real-time inventory telemetry, verification queues, and operator controls."
        actions={
          <Link href="/properties">
            <Button className="bg-zinc-950 text-white hover:bg-zinc-900">
              Review Queue
            </Button>
          </Link>
        }
      />

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <ArchitecturalStatCard
          label="Total Users"
          value={usersCount || 0}
          icon={<Users className="h-5 w-5 text-zinc-700" />}
        />
        <ArchitecturalStatCard
          label="Total Properties"
          value={propsCount || 0}
          icon={<Building className="h-5 w-5 text-zinc-700" />}
        />
        <ArchitecturalStatCard
          label="Verified Properties"
          value={verifiedCount || 0}
          accent="emerald"
          icon={<ShieldCheck className="h-5 w-5 text-emerald-600" />}
        />
        <ArchitecturalStatCard
          label="Pending Verification"
          value={unverifiedCount || 0}
          accent="amber"
          icon={<ShieldAlert className="h-5 w-5 text-amber-600" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions Panel */}
        <div className="lg:col-span-1 space-y-6">
          <ArchitecturalPanel elevation="2" className="overflow-hidden">
            <CardHeader className="bg-zinc-50/70 border-b border-zinc-100">
              <CardTitle className="text-lg flex items-center gap-2 text-zinc-950">
                <Activity className="h-5 w-5 text-emerald-600" /> Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <Link href="/properties" className="block">
                <div className="group flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-emerald-300/80 hover:bg-emerald-50/40 arch-transition">
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-50 border border-emerald-100 p-2 rounded-lg text-emerald-700 group-hover:bg-emerald-100 transition-colors">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-zinc-800 group-hover:text-zinc-950">Verify Properties</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
              
              <Link href="/management/announcements" className="block">
                <div className="group flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-purple-200 hover:bg-purple-50/40 arch-transition">
                  <div className="flex items-center gap-3">
                    <div className="bg-purple-100 p-2 rounded-lg text-purple-600 group-hover:bg-purple-200 transition-colors">
                      <Megaphone className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-zinc-800 group-hover:text-purple-900">Send Announcement</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-purple-600 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              <Link href="/management/audit" className="block">
                <div className="group flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-orange-200 hover:bg-orange-50/40 arch-transition">
                  <div className="flex items-center gap-3">
                    <div className="bg-orange-100 p-2 rounded-lg text-orange-600 group-hover:bg-orange-200 transition-colors">
                      <Activity className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-zinc-800 group-hover:text-orange-900">View Audit Logs</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-orange-600 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              <Link href="/management" className="block">
                <div className="group flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-zinc-300 hover:bg-zinc-50 arch-transition">
                  <div className="flex items-center gap-3">
                    <div className="bg-zinc-100 p-2 rounded-lg text-zinc-700 group-hover:bg-zinc-200 transition-colors">
                      <Users className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-zinc-800 group-hover:text-zinc-950">Manage Users</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-zinc-900 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              <Link href="/crm/leads" className="block">
                <div className="group flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/40 arch-transition">
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-100 p-2 rounded-lg text-emerald-700 group-hover:bg-emerald-200 transition-colors">
                      <MessageSquare className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-zinc-800 group-hover:text-emerald-900">View CRM Leads</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              <Link href="/management/ads" className="block">
                <div className="group flex items-center justify-between p-4 rounded-xl border border-zinc-100 bg-white hover:border-pink-200 hover:bg-pink-50/40 arch-transition">
                  <div className="flex items-center gap-3">
                    <div className="bg-pink-100 p-2 rounded-lg text-pink-600 group-hover:bg-pink-200 transition-colors">
                      <Smartphone className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-zinc-800 group-hover:text-pink-900">Manage Ad Slots</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:text-pink-600 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </CardContent>
          </ArchitecturalPanel>
        </div>

        {/* Action Needed: Pending Verifications */}
        <div className="lg:col-span-2 space-y-6">
          <ArchitecturalPanel elevation="2" className="h-full flex flex-col overflow-hidden">
            <CardHeader className="bg-zinc-50/70 border-b border-zinc-100 flex flex-row items-center justify-between py-4">
              <div>
                <CardTitle className="text-lg flex items-center gap-2 text-zinc-950">
                  <ShieldAlert className="h-5 w-5 text-amber-500" /> Requires Attention
                </CardTitle>
                <CardDescription>Properties waiting for admin verification</CardDescription>
              </div>
              <Link href="/properties">
                <Button variant="outline" size="sm" className="hidden sm:flex">View All</Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0 flex-1 flex flex-col">
              {recentUnverified && recentUnverified.length > 0 ? (
                <div className="divide-y divide-zinc-100">
                  {recentUnverified.map((prop) => (
                    <div key={prop.id} className="p-4 sm:px-6 hover:bg-zinc-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="font-semibold text-zinc-900 line-clamp-1">{prop.title}</h4>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-zinc-500">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {prop.city}</span>
                          <span className="flex items-center gap-1"><User className="h-3 w-3" /> {Array.isArray(prop.profiles) ? prop.profiles[0]?.full_name : (prop.profiles as { full_name?: string } | null)?.full_name || 'Unknown'}</span>
                        </div>
                      </div>
                      <Link href={`/properties/${prop.id}`} className="shrink-0">
                        <Button variant="secondary" size="sm" className="w-full sm:w-auto font-semibold">Review Listing</Button>
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-zinc-500">
                  <div className="h-12 w-12 rounded-full bg-emerald-50 flex items-center justify-center mb-4">
                    <ShieldCheck className="h-6 w-6 text-emerald-500" />
                  </div>
                  <h3 className="text-zinc-900 font-medium mb-1">All caught up!</h3>
                  <p className="text-sm">There are no properties pending verification.</p>
                </div>
              )}
            </CardContent>
          </ArchitecturalPanel>
        </div>
      </div>
    </div>
  )
}
