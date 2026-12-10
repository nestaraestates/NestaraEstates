import { Building, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { Suspense } from 'react'
import { AdminLoginForm } from './AdminLoginForm'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await searchParams
  
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) {
    redirect('/')
  }
  
  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_rgba(16,185,129,0.08),_transparent_55%),_radial-gradient(ellipse_at_bottom_right,_rgba(24,24,27,0.05),_transparent_55%)] bg-zinc-50 p-4 sm:p-6">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-2xl border border-zinc-200/90 bg-white arch-elevation-3 lg:grid-cols-12">
        {/* Left Architectural Command Panel */}
        <div className="relative hidden flex-col justify-between bg-zinc-950 p-8 text-white lg:col-span-5 lg:flex">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> NestaraOS Admin
            </div>
            <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">
              Operations &amp; Verification Command
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              Centralized control plane for property verification, owner moderation, buyer CRM, and platform audit logs.
            </p>
          </div>
          <div className="relative z-10 space-y-2.5 border-t border-white/10 pt-5 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Role-gated staff &amp; super-admin access
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Real-time Supabase session &amp; audit trails
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <ArchitecturalPanel elevation="1" className="border-0 rounded-none p-6 sm:p-8 lg:col-span-7">
          <div className="space-y-2 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
              <div className="rounded-xl bg-zinc-950 p-2.5 text-emerald-400 arch-elevation-1">
                <Building className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                Authorized Staff Sign In
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950">Admin Portal</h1>
            <p className="text-sm text-zinc-500">
              Sign in to access the Nestara Estates operations dashboard.
            </p>
          </div>

          <div className="my-5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-900">
            <strong>Warning: Restricted Access</strong>
            <p className="mt-0.5 text-amber-800">
              This portal is for authorized administrators only. Unauthorized access is prohibited.
            </p>
          </div>

          <Suspense fallback={<div className="h-40 animate-pulse bg-zinc-100 rounded-xl" />}>
            <AdminLoginForm />
          </Suspense>

          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
            <div>
              Don&apos;t have an account?{' '}
              <Link href="/signup" className="font-semibold text-emerald-700 hover:text-emerald-600">
                Sign up
              </Link>
            </div>
            <Link href="/" className="hover:text-zinc-900 hover:underline">
              Back to Home
            </Link>
          </div>
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
