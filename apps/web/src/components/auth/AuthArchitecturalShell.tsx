import type { ReactNode } from 'react'
import Link from 'next/link'
import { ShieldCheck, Building2, Sparkles } from 'lucide-react'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { FadeIn } from '@/components/FadeIn'

interface AuthArchitecturalShellProps {
  eyebrow: string
  title: string
  description: string
  icon?: ReactNode
  children: ReactNode
  footer?: ReactNode
  maxWidthClass?: string
}

/**
 * Unified dimensional split-stage shell for authentication and onboarding routes.
 * Preserves form validation and server actions inside a consistent architectural frame.
 */
export function AuthArchitecturalShell({
  eyebrow,
  title,
  description,
  icon,
  children,
  footer,
  maxWidthClass = 'max-w-md',
}: AuthArchitecturalShellProps) {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-surface-50 dark:bg-surface-950 py-10 px-4 sm:px-6">
      {/* Subtle Architectural Backdrop Accents */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-600/10 blur-3xl" />

      <div className="container relative z-10 mx-auto max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Architectural Stage Panel (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5">
            <ArchitecturalPanel
              elevation="3"
              tone="dark"
              className="relative w-full overflow-hidden rounded-3xl p-8 min-h-[520px] flex flex-col justify-between"
            >
              {/* Subtle Architectural Visual Layer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/showcase/hero-estate.webp"
                alt="Nestara architectural backdrop"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060b10] via-[#070d14]/75 to-[#070d14]/60" />

              <div className="relative z-10 space-y-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-300 backdrop-blur-md"
                >
                  <Sparkles className="h-3.5 w-3.5 text-brand-400" />
                  Nestara Estates
                </Link>
                <h2 className="text-3xl font-black tracking-tight text-white leading-tight">
                  Verified Real Estate, Elevated.
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Access saved properties, direct verified agent messaging, listing verification, and custom home-building tools in one secure account.
                </p>
              </div>

              <div className="relative z-10 space-y-3 pt-8 border-t border-white/10">
                <div className="flex items-center gap-3 text-xs font-semibold text-zinc-200">
                  <div className="rounded-lg bg-brand-500/20 p-2 text-brand-400">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span>4-Step Legal & Ownership Verification</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-zinc-200">
                  <div className="rounded-lg bg-brand-500/20 p-2 text-brand-400">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <span>Privacy-Protected Buyer & Seller Communication</span>
                </div>
              </div>
            </ArchitecturalPanel>
          </div>

          {/* Right Form Card */}
          <div className={`lg:col-span-7 w-full ${maxWidthClass} mx-auto`}>
            <FadeIn>
              <ArchitecturalPanel
                elevation="2"
                className="rounded-3xl p-6 sm:p-8"
              >
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-3">
                    <div className="h-12 w-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-md shadow-brand-600/25">
                      {icon || <Building2 className="h-6 w-6" />}
                    </div>
                  </div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 mb-1">
                    {eyebrow}
                  </span>
                  <h1 className="text-2xl font-black tracking-tight text-surface-900 dark:text-white">
                    {title}
                  </h1>
                  <p className="text-sm text-surface-500 dark:text-surface-400 mt-1.5">
                    {description}
                  </p>
                </div>

                {children}

                {footer && (
                  <div className="mt-6 pt-5 border-t border-surface-100 dark:border-surface-800 text-center text-sm text-surface-500">
                    {footer}
                  </div>
                )}
              </ArchitecturalPanel>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  )
}
