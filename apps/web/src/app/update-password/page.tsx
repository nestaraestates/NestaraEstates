import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Lock } from 'lucide-react'
import { updatePassword } from './actions'
import { AuthArchitecturalShell } from '@/components/auth/AuthArchitecturalShell'

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const resolvedParams = await searchParams
  const error = resolvedParams.error

  return (
    <AuthArchitecturalShell
      eyebrow="Account Security"
      title="Set New Password"
      description="Please enter your new password below."
      icon={<Lock className="h-6 w-6" />}
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl dark:bg-red-900/10 dark:text-red-400 dark:border-red-900/50">
            {error}
          </div>
        )}

        <form action={updatePassword} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">New Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              className="h-11 rounded-xl bg-white dark:bg-surface-950"
            />
          </div>
          <Button type="submit" className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
            Update Password
          </Button>
        </form>
      </div>
    </AuthArchitecturalShell>
  )
}
