'use client'

import { useRef, useState, type ReactNode } from 'react'
import { useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

export type SurfaceElevation = '1' | '2' | '3'
export type SurfaceTone = 'light' | 'dark' | 'glass'

interface ArchitecturalPanelProps {
  id?: string
  children: ReactNode
  elevation?: SurfaceElevation
  tone?: SurfaceTone
  className?: string
}

const ELEVATION_CLASSES: Record<SurfaceElevation, string> = {
  '1': 'arch-elevation-1',
  '2': 'arch-elevation-2',
  '3': 'arch-elevation-3',
}

const TONE_CLASSES: Record<SurfaceTone, string> = {
  light:
    'bg-white border border-surface-200/90 text-surface-900 dark:bg-surface-900 dark:border-surface-800 dark:text-white',
  dark:
    'bg-surface-900 border border-white/12 text-white arch-rim-top',
  glass:
    'arch-glass border border-surface-200/70 text-surface-900 dark:arch-glass-dark dark:border-white/12 dark:text-white arch-rim-top',
}

/**
 * Dimensional surface panel implementing Nestara's architectural elevation and rim lighting tokens.
 */
export function ArchitecturalPanel({
  id,
  children,
  elevation = '1',
  tone = 'light',
  className,
}: ArchitecturalPanelProps) {
  return (
    <div
      id={id}
      className={cn(
        'relative rounded-2xl arch-transition',
        ELEVATION_CLASSES[elevation],
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </div>
  )
}

interface PerspectiveTiltCardProps {
  children: ReactNode
  className?: string
  maxTiltDeg?: number
  glowOnHover?: boolean
}

/**
 * Controlled pointer-reactive perspective container.
 * Automatically disables 3D tilt when prefers-reduced-motion is active or on coarse touch pointers.
 */
export function PerspectiveTiltCard({
  children,
  className,
  maxTiltDeg = 3.5,
  glowOnHover = true,
}: PerspectiveTiltCardProps) {
  const prefersReduced = useReducedMotion()
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false })

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1)
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1)
    setTilt({
      rx: (0.5 - ny) * (maxTiltDeg * 2),
      ry: (nx - 0.5) * (maxTiltDeg * 2),
      sheenX: nx * 100,
      sheenY: ny * 100,
      active: true,
    })
  }

  const handlePointerLeave = () => {
    setTilt((prev) => (prev.active ? { rx: 0, ry: 0, sheenX: 50, sheenY: 50, active: false } : prev))
  }

  return (
    <div className="arch-perspective">
      <div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced
            ? undefined
            : {
                transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(0)`,
              }
        }
        className={cn(
          'relative rounded-2xl arch-transition will-change-transform',
          glowOnHover && tilt.active && 'arch-glow',
          className
        )}
      >
        {!prefersReduced && (
          <div
            aria-hidden="true"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255,255,255,0.12), transparent 60%)`,
            }}
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300"
          />
        )}
        {children}
      </div>
    </div>
  )
}

interface ArchitecturalSectionHeaderProps {
  eyebrow: string
  title: string
  description?: string
  tone?: 'light' | 'dark'
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
  className?: string
}

export function ArchitecturalSectionHeader({
  eyebrow,
  title,
  description,
  tone = 'light',
  align = 'left',
  as = 'h2',
  className,
}: ArchitecturalSectionHeaderProps) {
  const HeadingTag = as
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      <span
        className={cn(
          'inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] mb-3 border',
          tone === 'dark'
            ? 'border-brass-400/35 bg-brass-500/10 text-brass-300'
            : 'border-brass-300/70 bg-brass-50 text-brass-700 dark:border-brass-600/40 dark:bg-brass-700/20 dark:text-brass-300'
        )}
      >
        {eyebrow}
      </span>
      <HeadingTag
        className={cn(
          'font-serif-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight leading-[1.15]',
          tone === 'dark' ? 'text-white' : 'text-surface-900 dark:text-white'
        )}
      >
        {title}
      </HeadingTag>
      {description && (
        <p
          className={cn(
            'mt-3 text-base sm:text-[17px] leading-relaxed',
            tone === 'dark' ? 'text-zinc-300' : 'text-surface-600 dark:text-surface-400'
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
