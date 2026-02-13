/**
 * Custom Animation Hooks
 * 
 * Reusable hooks for complex animations like counting numbers,
 * text reveal, and intersection-based triggers.
 */

'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useInView, useAnimation } from 'framer-motion'

// Infer AnimationControls type from useAnimation hook
type AnimationControls = ReturnType<typeof useAnimation>

// =============================================================================
// useCountUp - Animated number counting
// =============================================================================

interface UseCountUpOptions {
    /** Starting value (default: 0) */
    from?: number
    /** Target value to count to */
    to: number
    /** Duration in seconds (default: auto-calculated based on magnitude) */
    duration?: number
    /** Delay before starting in seconds (default: 0) */
    delay?: number
    /** Number of decimal places (default: 0) */
    decimals?: number
    /** Easing function (default: easeOut) */
    easing?: (t: number) => number
    /** Only start when in view (default: true) */
    startOnView?: boolean
}

interface UseCountUpReturn {
    /** Current display value */
    value: number
    /** Formatted string value */
    displayValue: string
    /** Whether animation is complete */
    isComplete: boolean
    /** Ref to attach to parent element for inView detection */
    ref: React.RefObject<HTMLElement>
    /** Manually restart the animation */
    restart: () => void
}

// Easing functions
const easings = {
    linear: (t: number) => t,
    easeOut: (t: number) => 1 - Math.pow(1 - t, 3),
    easeInOut: (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
}

export function useCountUp(options: UseCountUpOptions): UseCountUpReturn {
    const {
        from = 0,
        to,
        duration: customDuration,
        delay = 0,
        decimals = 0,
        easing = easings.easeOut,
        startOnView = true,
    } = options

    const ref = useRef<HTMLElement>(null)
    const isInView = useInView(ref, { once: true, margin: '-50px' })
    const [value, setValue] = useState(from)
    const [isComplete, setIsComplete] = useState(false)
    const animationRef = useRef<number | undefined>(undefined)

    // Auto-calculate duration based on magnitude (bigger numbers = longer, capped at 1.5s)
    const duration = customDuration ?? Math.min(1.5, Math.max(0.5, Math.log10(Math.abs(to - from) + 1) * 0.5))

    const animate = useCallback(() => {
        const startTime = performance.now()
        const startValue = from
        const endValue = to

        const tick = (currentTime: number) => {
            const elapsed = (currentTime - startTime) / 1000
            const progress = Math.min(elapsed / duration, 1)
            const easedProgress = easing(progress)

            const currentValue = startValue + (endValue - startValue) * easedProgress
            setValue(currentValue)

            if (progress < 1) {
                animationRef.current = requestAnimationFrame(tick)
            } else {
                setValue(endValue)
                setIsComplete(true)
            }
        }

        animationRef.current = requestAnimationFrame(tick)
    }, [from, to, duration, easing])

    const restart = useCallback(() => {
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current)
        }
        setValue(from)
        setIsComplete(false)

        setTimeout(() => {
            animate()
        }, delay * 1000)
    }, [from, delay, animate])

    useEffect(() => {
        const shouldStart = startOnView ? isInView : true

        if (shouldStart && !isComplete) {
            const timeoutId = setTimeout(() => {
                animate()
            }, delay * 1000)

            return () => {
                clearTimeout(timeoutId)
                if (animationRef.current) {
                    cancelAnimationFrame(animationRef.current)
                }
            }
        }
    }, [isInView, startOnView, isComplete, delay, animate])

    // Format the display value
    const displayValue = decimals > 0
        ? value.toFixed(decimals)
        : Math.round(value).toLocaleString()

    return {
        value,
        displayValue,
        isComplete,
        ref: ref as React.RefObject<HTMLElement>,
        restart,
    }
}

// =============================================================================
// useTextReveal - Word-by-word text animation
// =============================================================================

interface UseTextRevealOptions {
    /** Text to reveal */
    text: string
    /** Delay between words in seconds (default: 0.08) */
    wordDelay?: number
    /** Extra delay on punctuation in seconds (default: 0.15) */
    punctuationDelay?: number
    /** Initial delay before starting in seconds (default: 0) */
    delay?: number
    /** Only start when in view (default: true) */
    startOnView?: boolean
}

interface UseTextRevealReturn {
    /** Array of words with their visibility state */
    words: Array<{ word: string; isVisible: boolean; index: number }>
    /** Whether all words are visible */
    isComplete: boolean
    /** Current visible text (for screen readers) */
    visibleText: string
    /** Ref to attach to parent element for inView detection */
    ref: React.RefObject<HTMLElement>
    /** Manually restart the animation */
    restart: () => void
}

export function useTextReveal(options: UseTextRevealOptions): UseTextRevealReturn {
    const {
        text,
        wordDelay = 0.08,
        punctuationDelay = 0.15,
        delay = 0,
        startOnView = true,
    } = options

    const ref = useRef<HTMLElement>(null)
    const isInView = useInView(ref, { once: true, margin: '-50px' })
    const [visibleCount, setVisibleCount] = useState(0)
    const timeoutsRef = useRef<NodeJS.Timeout[]>([])

    // Split text into words, preserving punctuation
    const wordList = text.split(/\s+/).filter(Boolean)

    const words = wordList.map((word, index) => ({
        word,
        isVisible: index < visibleCount,
        index,
    }))

    const isComplete = visibleCount >= wordList.length
    const visibleText = wordList.slice(0, visibleCount).join(' ')

    const clearTimeouts = useCallback(() => {
        timeoutsRef.current.forEach(clearTimeout)
        timeoutsRef.current = []
    }, [])

    const animate = useCallback(() => {
        clearTimeouts()
        setVisibleCount(0)

        const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'should', 'may', 'might', 'must', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'])

        let currentDelay = delay * 1000
        const overlap = 0.005 // slight overlap for fluidity

        wordList.forEach((word, index) => {
            const timeout = setTimeout(() => {
                setVisibleCount(index + 1)
            }, currentDelay)

            timeoutsRef.current.push(timeout)

            // Add extra delay after punctuation
            const hasPunctuation = /[.,!?;:]$/.test(word)
            const cleanWord = word.toLowerCase().replace(/[.,!?;:]$/, '')
            const isCommon = commonWords.has(cleanWord)
            const effectiveWordDelay = isCommon ? wordDelay * 0.5 : wordDelay
            currentDelay += (hasPunctuation ? punctuationDelay : effectiveWordDelay) * 1000 - overlap * 1000
        })
    }, [text, wordDelay, punctuationDelay, delay, clearTimeouts])

    const restart = useCallback(() => {
        clearTimeouts()
        setVisibleCount(0)
        setTimeout(animate, 50)
    }, [animate, clearTimeouts])

    useEffect(() => {
        const shouldStart = startOnView ? isInView : true

        if (shouldStart && visibleCount === 0) {
            animate()
        }

        return clearTimeouts
    }, [isInView, startOnView, animate, clearTimeouts])

    // Reset when text changes
    useEffect(() => {
        setVisibleCount(0)
    }, [text])

    return {
        words,
        isComplete,
        visibleText,
        ref: ref as React.RefObject<HTMLElement>,
        restart,
    }
}

// =============================================================================
// useReducedMotion - Respect user preferences
// =============================================================================

export function useReducedMotion(): boolean {
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
        setPrefersReducedMotion(mediaQuery.matches)

        const handler = (event: MediaQueryListEvent) => {
            setPrefersReducedMotion(event.matches)
        }

        mediaQuery.addEventListener('change', handler)
        return () => mediaQuery.removeEventListener('change', handler)
    }, [])

    return prefersReducedMotion
}
