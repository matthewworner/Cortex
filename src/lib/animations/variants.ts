/**
 * Reusable Animation Variants for Framer Motion
 * 
 * Variants define animation states that can be used across components.
 * They provide consistency and make complex orchestrated animations simple.
 */

import { type Variants } from 'framer-motion'
import { springs } from './springs'

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export const fadeScale: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
}

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
}

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
}

export const briefingEntrance: Variants = {
    hidden: {
        opacity: 0,
        scale: 0.95,
        y: 30,
    },
    visible: {
        opacity: 1,
        scale: 1,
        y: 0,
        transition: {
            type: 'spring',
            stiffness: 200,
            damping: 25,
            delay: 0.2,
        },
    },
}

export const staggerChild: Variants = {
    hidden: {
        opacity: 0,
        y: 20
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: springs.smooth,
    },
}

export const slideInFromRight: Variants = {
    hidden: {
        x: '100%',
        opacity: 0,
    },
    visible: {
        x: 0,
        opacity: 1,
        transition: springs.slideIn,
    },
    exit: {
        x: '100%',
        opacity: 0,
        transition: springs.slideIn,
    },
}

export const slideInFromBottom: Variants = {
    hidden: {
        y: '100%',
        opacity: 0,
    },
    visible: {
        y: 0,
        opacity: 1,
        transition: springs.slideIn,
    },
    exit: {
        y: '100%',
        opacity: 0,
        transition: springs.slideIn,
    },
}
