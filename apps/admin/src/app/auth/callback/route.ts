
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { isSuperAdmin } from '@/lib/admin'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // Prevent open redirect
  const nextRaw = searchParams.get('next') ?? '/'
  const next = (nextRaw.startsWith('/') && !nextRaw.startsWith('//') && !nextRaw.includes('\\')) ? nextRaw : '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        return NextResponse.redirect(`${origin}/login?error=Could not authenticate user`)
      }

      const isSuper = isSuperAdmin(user.email)
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      const isAssignedAdmin = (profile?.role === 'admin' || profile?.role === 'ADMIN' || profile?.role === 'SUPER_ADMIN')

      if (!isSuper && !isAssignedAdmin) {
        await supabase.auth.signOut()
        return NextResponse.redirect(`${origin}/login?error=Unauthorized: You do not have admin privileges for this portal.`)
      }

      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'
      
      if (isLocalEnv) {
        // we can be sure that there is no load balancer in between, so no need to watch for X-Forwarded-Host
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/login?error=Could not authenticate user`)
}
