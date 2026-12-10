import { Suspense } from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/utils/supabase/server'
import { getURL } from '@/utils/url'
import { SignupForm } from './SignupForm'
import { AuthArchitecturalShell } from '@/components/auth/AuthArchitecturalShell'

export const metadata = {
  title: 'Create Account | Nestara Estates',
  description: 'Join Nestara Estates to discover, save, and contact owners of premium properties.',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function SignupPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) {
    redirect('/dashboard')
  }

  const signInWithGoogle = async () => {
    'use server'
    const supabase = await createClient()
    const { data } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${getURL()}auth/callback`,
      },
    })
    if (data.url) {
      import('next/navigation').then((mod) => mod.redirect(data.url))
    }
  }

  return (
    <AuthArchitecturalShell
      eyebrow="Create Account"
      title="Join Nestara"
      description="Create an account to save properties and connect with verified owners."
      icon={<Building2 className="h-6 w-6" />}
      footer={
        <>
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-brand-600 hover:text-brand-500">
            Sign in
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <form action={signInWithGoogle}>
          <Button variant="outline" className="w-full h-11 rounded-xl font-semibold" type="submit">
            <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Sign up with Google
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-surface-200 dark:border-surface-800" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-surface-500 dark:bg-surface-900">Or continue with email</span>
          </div>
        </div>

        <Suspense fallback={<div className="h-40 animate-pulse bg-surface-100 rounded-xl" />}>
          <SignupForm />
        </Suspense>
      </div>
    </AuthArchitecturalShell>
  )
}
