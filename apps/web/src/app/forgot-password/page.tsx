import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { KeyRound, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { forgotPassword } from './actions'
import { AuthArchitecturalShell } from '@/components/auth/AuthArchitecturalShell'

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>
}) {
  const resolvedParams = await searchParams
  const message = resolvedParams.message
  const error = resolvedParams.error

  return (
    <AuthArchitecturalShell
      eyebrow="Password Recovery"
      title="Reset Password"
      description="Enter your email address and we'll send you a verification code or reset link."
      icon={<KeyRound className="h-6 w-6" />}
      footer={
        <Link
          href="/login"
          className="inline-flex items-center text-sm font-semibold text-surface-600 hover:text-surface-900 dark:text-surface-400 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to login
        </Link>
      }
    >
      <div className="space-y-4">
        {message && (
          <div className="p-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl dark:bg-red-900/10 dark:text-red-400 dark:border-red-900/50">
            {error}
          </div>
        )}

        <form action={forgotPassword} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className="h-11 rounded-xl bg-white dark:bg-surface-950"
            />
          </div>
          <Button type="submit" className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
            Send Reset Link
          </Button>
        </form>
      </div>
    </AuthArchitecturalShell>
  )
}
