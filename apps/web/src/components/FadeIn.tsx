'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ReactNode } from 'react'
import { ARCH_EASE, ARCH_VIEWPORT } from '@/lib/motion'

export function FadeIn({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReduced
          ? { duration: 0.15, delay }
          : { duration: 0.5, ease: ARCH_EASE, delay }
      }
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function FadeInUp({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 36 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReduced
          ? { duration: 0.15, delay }
          : { duration: 0.6, ease: ARCH_EASE, delay }
      }
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function ArchitecturalReveal({
  children,
  delay = 0,
  offsetY = 24,
  className = '',
}: {
  children: ReactNode
  delay?: number
  offsetY?: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: offsetY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={ARCH_VIEWPORT}
      transition={
        prefersReduced
          ? { duration: 0.15, delay }
          : { duration: 0.55, ease: ARCH_EASE, delay }
      }
      className={className}
    >
      {children}
    </motion.div>
  )
}
