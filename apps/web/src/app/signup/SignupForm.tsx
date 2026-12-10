'use client'

import { useSearchParams } from 'next/navigation'
import { signup } from '@/app/login/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function SignupForm() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg dark:bg-red-900/10 dark:text-red-400 dark:border-red-900/50">
          {error}
        </div>
      )}
      <form action={signup} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" placeholder="you@example.com" required className="h-11 rounded-xl bg-white dark:bg-surface-950" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" required className="h-11 rounded-xl bg-white dark:bg-surface-950" />
          <p className="text-xs text-surface-500">Must be at least 6 characters</p>
        </div>
        <Button type="submit" className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
          Create Account
        </Button>
        <p className="text-center text-xs text-zinc-500 mt-4">
          By signing up, you agree to our{' '}
          <a href="/terms-and-conditions" className="underline hover:text-zinc-700 dark:hover:text-zinc-300">
            Terms and Conditions
          </a>
          .
        </p>
      </form>
    </div>
  )
}
