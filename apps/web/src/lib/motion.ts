import type { Transition, Variants } from 'framer-motion'

export const ARCH_EASE = [0.22, 1, 0.36, 1] as const

export const ARCH_SPRING: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 28,
  mass: 0.9,
}

export const ARCH_VIEWPORT = {
  once: true,
  amount: 0.18,
} as const

export function createArchRevealVariants(
  offsetY = 20,
  delay = 0,
  reducedMotion = false
): Variants {
  if (reducedMotion) {
    return {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { duration: 0.15, delay } },
    }
  }
  return {
    hidden: { opacity: 0, y: offsetY },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: ARCH_EASE,
        delay,
      },
    },
  }
}

export const staggerGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
}
