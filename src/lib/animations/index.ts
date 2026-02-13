/**
 * Animation Library - Main Export
 * 
 * Provides spring physics, variants, and hooks for App Store quality animations.
 * Better than Apple's standard transitions.
 * 
 * @example
 * // Import springs
 * import { springConfigs } from '@/lib/animations'
 * 
 * // Import variants
 * import { fadeUp, staggerContainer } from '@/lib/animations'
 * 
 * // Import hooks
 * import { useCountUp, useTextReveal } from '@/lib/animations'
 */

export { springConfigs, springs, transitions, crisp, heavy, slideIn, pop, elastic, fade as fadeTransition, fadeSlow, shimmer, withDelay, staggerDelay, reducedMotion, prefersReducedMotion, motionSafe, } from './springs'

export { fadeUp, fadeScale, slideRight, staggerContainer, briefingEntrance, staggerChild, slideInFromRight, slideInFromBottom } from './variants'

export { useCountUp, useTextReveal, useReducedMotion } from './hooks'

// Re-export useful Framer Motion utilities
export { AnimatePresence, motion, useAnimation, useInView } from 'framer-motion'
