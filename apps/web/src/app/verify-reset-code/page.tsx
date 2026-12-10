import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ShieldCheck } from 'lucide-react'
import { verifyResetCode } from './actions'
import { AuthArchitecturalShell } from '@/components/auth/AuthArchitecturalShell'

export default async function VerifyResetCodePage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; error?: string }>
}) {
  const resolvedParams = await searchParams
  const email = resolvedParams.email || ''
  const error = resolvedParams.error

  return (
    <AuthArchitecturalShell
      eyebrow="Security Check"
      title="Enter Reset Code"
      description={`We sent a 6-digit verification code to ${email || 'your email'}.`}
      icon={<ShieldCheck className="h-6 w-6" />}
    >
      <div className="space-y-4">
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl dark:bg-red-900/10 dark:text-red-400 dark:border-red-900/50">
            {error}
          </div>
        )}

        <form action={verifyResetCode} className="space-y-4">
          <input type="hidden" name="email" value={email} />
          <div className="space-y-2">
            <Label htmlFor="code">Verification Code</Label>
            <Input
              id="code"
              name="code"
              type="text"
              placeholder="123456"
              required
              maxLength={6}
              className="h-12 rounded-xl bg-white dark:bg-surface-950 text-center text-lg tracking-widest font-mono"
            />
          </div>
          <Button type="submit" className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
            Verify Code
          </Button>
        </form>
      </div>
    </AuthArchitecturalShell>
  )
}
