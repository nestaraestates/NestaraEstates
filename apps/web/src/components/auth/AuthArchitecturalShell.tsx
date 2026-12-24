import type { ReactNode } from 'react'
import Link from 'next/link'
import { ShieldCheck, Building2, MapPin } from 'lucide-react'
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
 * Unified split-stage shell for authentication and onboarding routes.
 * Compact vertical rhythm so desktop renders cleanly above the footer without an empty lower half.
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
    <div className="relative flex items-center justify-center overflow-hidden bg-surface-50 dark:bg-surface-950 py-10 sm:py-12 lg:py-14 px-4 sm:px-6">
      {/* Subtle Backdrop Accents */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-brass-400/10 blur-3xl" />

      <div className="container relative z-10 mx-auto max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Stage Panel (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5">
            <ArchitecturalPanel
              elevation="3"
              tone="dark"
              className="relative w-full overflow-hidden rounded-3xl p-8 flex flex-col justify-between min-h-[430px]"
            >
              {/* Golden-hour architectural backdrop */}
              <img
                src="/showcase/build-4-final.webp"
                alt="Bengaluru golden hour villa architecture"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface-950 via-surface-950/75 to-surface-950/60" />

              <div className="relative z-10 space-y-4">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-full border border-brass-400/35 bg-black/45 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-brass-300 backdrop-blur-md"
                >
                  <MapPin className="h-3.5 w-3.5 text-brass-400" />
                  Nestara Estates · Bengaluru
                </Link>
                <h2 className="font-serif-display text-3xl font-semibold tracking-tight text-white leading-tight">
                  Verified Plots, Land &amp; Homes.
                </h2>
                <p className="text-sm text-surface-300 leading-relaxed">
                  Shortlist properties, manage buyer/seller enquiries, and track document verification checks in one account.
                </p>
              </div>

              <div className="relative z-10 space-y-3 pt-6 border-t border-white/10">
                <div className="flex items-center gap-3 text-xs font-semibold text-surface-200">
                  <div className="rounded-lg bg-brand-500/25 p-2 text-brand-300">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <span>4-Step Document &amp; Physical Verification</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-surface-200">
                  <div className="rounded-lg bg-brass-500/20 p-2 text-brass-300">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <span>Whitefield · Sarjapur · Devanahalli · Hoskote</span>
                </div>
              </div>
            </ArchitecturalPanel>
          </div>

          {/* Right Form Card */}
          <div className={`lg:col-span-7 w-full ${maxWidthClass} mx-auto flex items-center`}>
            <FadeIn className="w-full">
              <ArchitecturalPanel
                elevation="2"
                className="rounded-3xl p-6 sm:p-8"
              >
                <div className="text-center mb-6">
                  <div className="flex justify-center mb-3">
                    <div className="h-12 w-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center shadow-md">
                      {icon || <Building2 className="h-6 w-6" />}
                    </div>
                  </div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brass-600 dark:text-brass-400 mb-1">
                    {eyebrow}
                  </span>
                  <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold tracking-tight text-surface-900 dark:text-white">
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
