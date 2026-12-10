import { Suspense } from 'react'
import { Building2 } from 'lucide-react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { LoginForm } from './LoginForm'
import { AuthArchitecturalShell } from '@/components/auth/AuthArchitecturalShell'

export const metadata = {
  title: 'Sign In | Nestara Estates',
  description: 'Log in to your Nestara Estates account to save properties and connect with owners.',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function LoginPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (user) {
    redirect('/dashboard')
  }

  return (
    <AuthArchitecturalShell
      eyebrow="Account Access"
      title="Welcome back"
      description="Sign in to your Nestara Estates account"
      icon={<Building2 className="h-6 w-6" />}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="font-bold text-brand-600 hover:text-brand-500">
            Sign up
          </Link>
        </>
      }
    >
      <Suspense fallback={<div className="h-40 animate-pulse bg-surface-100 rounded-xl" />}>
        <LoginForm />
      </Suspense>
    </AuthArchitecturalShell>
  )
}
