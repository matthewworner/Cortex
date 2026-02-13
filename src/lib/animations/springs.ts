/**
 * Spring Configurations for Framer Motion
 * 
 * These spring physics configurations create natural, alive-feeling motion
 * that exceeds Apple's standard bezier curves.
 * 
 * Spring physics explained:
 * - stiffness: How "strong" the spring is (higher = faster)
 * - damping: How much friction (higher = less bounce)
 * - mass: Weight of the object (higher = slower, more momentum)
 */

import { type Transition } from 'framer-motion'

// =============================================================================
// CORE SPRING CONFIGURATIONS
// =============================================================================

/**
 * Snappy - For immediate feedback interactions
 * Use for: buttons, toggles, checkboxes, small UI elements
 */
export const snappy: Transition = {
    type: 'spring',
    stiffness: 400,
    damping: 30,
}

/**
 * Smooth - For larger panel movements
 * Use for: modals, drawers, page transitions, cards
 */
export const smooth: Transition = {
    type: 'spring',
    stiffness: 200,
    damping: 25,
}

/**
 * Bouncy - For celebratory/playful moments
 * Use for: success states, achievements, confetti
 */
export const bouncy: Transition = {
    type: 'spring',
    stiffness: 300,
    damping: 15,
}

/**
 * Gentle - For subtle background animations
 * Use for: ambient motion, parallax, gradients
 */
export const gentle: Transition = {
    type: 'spring',
    stiffness: 100,
    damping: 20,
}

/**
 * Crisp - For micro-interactions that need precision
 * Use for: hover states, focus rings, tooltips
 */
export const crisp: Transition = {
    type: 'spring',
    stiffness: 500,
    damping: 35,
    mass: 0.8,
}

/**
 * Heavy - For elements with visual weight
 * Use for: large images, hero sections, important cards
 */
export const heavy: Transition = {
    type: 'spring',
    stiffness: 150,
    damping: 20,
    mass: 1.5,
}

// =============================================================================
// SPECIALIZED SPRINGS
// =============================================================================

/**
 * Slide In - Optimized for slide-in panels/overlays
 */
export const slideIn: Transition = {
    type: 'spring',
    stiffness: 300,
    damping: 30,
    mass: 1,
}

/**
 * Pop - For elements that "pop" into view
 */
export const pop: Transition = {
    type: 'spring',
    stiffness: 350,
    damping: 20,
    mass: 0.8,
}

/**
 * Elastic - Slight overshoot for playful elements
 */
export const elastic: Transition = {
    type: 'spring',
    stiffness: 250,
    damping: 12,
    mass: 1,
}

// =============================================================================
// TIMED TRANSITIONS (for when spring physics aren't appropriate)
// =============================================================================

/**
 * Fade - Simple opacity transition
 */
export const fade: Transition = {
    duration: 0.2,
    ease: 'easeOut',
}

/**
 * Fade Slow - For more dramatic fades
 */
export const fadeSlow: Transition = {
    duration: 0.4,
    ease: 'easeInOut',
}

/**
 * Shimmer - For loading skeleton animations
 */
export const shimmer: Transition = {
    repeat: Infinity,
    duration: 1.5,
    ease: 'linear',
}

// =============================================================================
// SPRING PRESETS OBJECT (for easy import)
// =============================================================================

export const springConfigs = {
    snappy,
    smooth,
    bouncy,
    gentle,
} as const

export const springs = {
    snappy,
    smooth,
    bouncy,
    gentle,
    crisp,
    heavy,
    slideIn,
    pop,
    elastic,
} as const

export const transitions = {
    fade,
    fadeSlow,
    shimmer,
} as const

// =============================================================================
// DELAY HELPERS
// =============================================================================

/**
 * Add delay to any spring configuration
 */
export function withDelay(spring: Transition, delay: number): Transition {
    return { ...spring, delay }
}

/**
 * Create stagger delay for a specific index
 */
export function staggerDelay(index: number, baseDelay = 0.08): number {
    return index * baseDelay
}

// =============================================================================
// REDUCED MOTION SUPPORT
// =============================================================================

/**
 * Returns instant transition for users who prefer reduced motion
 */
export const reducedMotion: Transition = {
    duration: 0,
}

/**
 * Check if user prefers reduced motion
 * Use this to conditionally apply animations
 */
export function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined') return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Return appropriate spring based on user preference
 */
export function motionSafe(spring: Transition): Transition {
    return prefersReducedMotion() ? reducedMotion : spring
}
