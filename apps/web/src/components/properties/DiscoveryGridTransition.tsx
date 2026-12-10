'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { ARCH_EASE } from '@/lib/motion'

interface DiscoveryGridTransitionProps {
  /** Key representing active filter/search parameters so results animate smoothly on change. */
  filterKey: string
  children: ReactNode
}

/**
 * Lightweight container transition for filtered discovery results.
 * Animates only on filter/result set transitions (avoids per-card scroll listeners across large lists).
 */
export function DiscoveryGridTransition({
  filterKey,
  children,
}: DiscoveryGridTransitionProps) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div>{children}</div>
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={filterKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.28, ease: ARCH_EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
