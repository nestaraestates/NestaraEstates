import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type AdminSurfaceElevation = '1' | '2' | '3'

interface ArchitecturalPanelProps {
  children: ReactNode
  elevation?: AdminSurfaceElevation
  className?: string
}

const ELEVATION_CLASSES: Record<AdminSurfaceElevation, string> = {
  '1': 'arch-elevation-1',
  '2': 'arch-elevation-2',
  '3': 'arch-elevation-3',
}

/**
 * High-clarity architectural surface panel for NestaraOS Admin.
 * Uses subtle elevation and crisp border hierarchy without decorative motion overhead.
 */
export function ArchitecturalPanel({
  children,
  elevation = '1',
  className,
}: ArchitecturalPanelProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl border border-border/80 bg-card text-card-foreground arch-transition',
        ELEVATION_CLASSES[elevation],
        className
      )}
    >
      {children}
    </div>
  )
}

interface ArchitecturalStatCardProps {
  label: string
  value: string | number
  hint?: string
  accent?: 'neutral' | 'emerald' | 'amber'
  icon?: ReactNode
  className?: string
}

const ACCENT_RING: Record<NonNullable<ArchitecturalStatCardProps['accent']>, string> = {
  neutral: 'border-border/80',
  emerald: 'border-emerald-500/30',
  amber: 'border-amber-500/30',
}

export function ArchitecturalStatCard({
  label,
  value,
  hint,
  accent = 'neutral',
  icon,
  className,
}: ArchitecturalStatCardProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl border bg-card p-5 arch-elevation-1 arch-transition hover:arch-elevation-2',
        ACCENT_RING[accent],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-foreground">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {icon && (
          <div className="rounded-lg border border-border/70 bg-muted/50 p-2.5 text-foreground">
            {icon}
          </div>
        )}
      </div>
    </div>
  )
}

interface ArchitecturalPageHeaderProps {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
  className?: string
}

export function ArchitecturalPageHeader({
  eyebrow = 'NestaraOS Command Center',
  title,
  description,
  actions,
  className,
}: ArchitecturalPageHeaderProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-white px-6 py-5 arch-elevation-1 sm:px-7 sm:py-6',
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-emerald-600 via-emerald-400 to-zinc-900"
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-zinc-500">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </div>
  )
}
