/**
 * Animated Text Component
 * 
 * Reveals text word-by-word with smooth animations.
 * Creates a premium "typewriter with intelligence" effect.
 */

'use client'

import { useTextReveal, useReducedMotion } from '@/lib/animations'
import { motion, AnimatePresence } from 'framer-motion'
import { springs } from '@/lib/animations/springs'
import { cn } from '@/lib/utils'

interface AnimatedTextProps {
    /** Text to animate */
    text: string
    /** CSS class for the container */
    className?: string
    /** CSS class for individual words */
    wordClassName?: string
    /** Delay between words in seconds (default: 0.08) */
    wordDelay?: number
    /** Extra delay on punctuation (default: 0.15) */
    punctuationDelay?: number
    /** Initial delay before starting (default: 0) */
    delay?: number
    /** Whether animation has started */
    isActive?: boolean
    /** Callback when animation completes */
    onComplete?: () => void
}

export function AnimatedText({
    text,
    className,
    wordClassName,
    wordDelay = 0.04,
    punctuationDelay = 0.16,
    delay = 0,
    isActive = true,
    onComplete,
}: AnimatedTextProps) {
    const prefersReducedMotion = useReducedMotion()

    const { words, isComplete, ref } = useTextReveal({
        text,
        wordDelay: prefersReducedMotion ? 0 : wordDelay,
        punctuationDelay: prefersReducedMotion ? 0 : punctuationDelay,
        delay,
        startOnView: isActive,
    })

    // Call onComplete when done
    if (isComplete && onComplete) {
        onComplete()
    }

    // If reduced motion, just show the text
    if (prefersReducedMotion) {
        return (
            <span className={className}>
                {text}
            </span>
        )
    }

    return (
        <span
            ref={ref as React.RefObject<HTMLSpanElement>}
            className={cn('inline', className)}
            aria-label={text}
        >
            {words.map(({ word, isVisible, index }) => (
                <motion.span
                    key={`${word}-${index}`}
                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                    animate={isVisible ? {
                        opacity: 1,
                        y: 0,
                        filter: 'blur(0px)'
                    } : {
                        opacity: 0,
                        y: 8,
                        filter: 'blur(4px)'
                    }}
                    transition={springs.smooth}
                    className={cn('inline-block', wordClassName)}
                    style={{ marginRight: '0.25em' }}
                >
                    {word}
                </motion.span>
            ))}
        </span>
    )
}

/**
 * Animated Paragraph - For larger blocks of text
 * 
 * Splits by sentences and animates each one
 */
interface AnimatedParagraphProps {
    text: string
    className?: string
    sentenceDelay?: number
    wordDelay?: number
    delay?: number
    onComplete?: () => void
}

export function AnimatedParagraph({
    text,
    className,
    sentenceDelay = 0.2,
    wordDelay = 0.04,
    delay = 0,
    onComplete,
}: AnimatedParagraphProps) {
    const prefersReducedMotion = useReducedMotion()

    // Split into sentences
    const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean)

    if (prefersReducedMotion) {
        return <p className={className}>{text}</p>
    }

    return (
        <p className={className}>
            {sentences.map((sentence, sentenceIndex) => (
                <AnimatedText
                    key={sentenceIndex}
                    text={sentence + ' '}
                    wordDelay={wordDelay}
                    delay={delay + sentenceIndex * sentenceDelay}
                    onComplete={sentenceIndex === sentences.length - 1 ? onComplete : undefined}
                />
            ))}
        </p>
    )
}

/**
 * Streaming Text - For AI responses that arrive word-by-word
 */
interface StreamingTextProps {
    /** Words received so far */
    words: string[]
    /** Whether streaming is complete */
    isComplete?: boolean
    /** CSS class */
    className?: string
}

export function StreamingText({
    words,
    isComplete = false,
    className,
}: StreamingTextProps) {
    const prefersReducedMotion = useReducedMotion()

    return (
        <span className={cn('inline', className)}>
            <AnimatePresence mode="popLayout">
                {words.map((word, index) => (
                    <motion.span
                        key={`${word}-${index}`}
                        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={springs.snappy}
                        className="inline-block"
                        style={{ marginRight: '0.25em' }}
                    >
                        {word}
                    </motion.span>
                ))}
            </AnimatePresence>

            {/* Blinking cursor while streaming */}
            {!isComplete && !prefersReducedMotion && (
                <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="inline-block w-0.5 h-[1.2em] bg-current align-middle ml-0.5"
                />
            )}
        </span>
    )
}
