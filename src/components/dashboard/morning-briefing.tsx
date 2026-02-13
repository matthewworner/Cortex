/**
 * Morning Briefing Component
 * 
 * The "Siri Killer" feature - proactive AI synthesis of the user's day.
 * This is the hero component that speaks first.
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw, MessageCircle, Brain, AlertTriangle, Calendar, Heart, Zap } from 'lucide-react'
import {
    springs,
    briefingEntrance,
    staggerContainer,
    staggerChild,
    fadeUp,
    useReducedMotion,
} from '@/lib/animations'
import { AnimatedText, AnimatedParagraph } from '@/components/ui/animated-text'
import { SkeletonBriefing } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
// Types only - no server imports
interface MorningBriefing {
    greeting: string
    text: string
    highlights: BriefingHighlight[]
    urgency: 'calm' | 'busy' | 'critical'
    generatedAt: Date
}

interface BriefingHighlight {
    type: 'calendar' | 'health' | 'reminder' | 'pattern' | 'cycling'
    label: string
    value: string
    status: 'good' | 'warning' | 'critical'
}

// =============================================================================
// TYPES
// =============================================================================

interface MorningBriefingCardProps {
    /** Callback when user wants to ask more */
    onAskMore?: () => void
    /** Callback when user wants to expand chat */
    onExpandChat?: () => void
    /** CSS class */
    className?: string
}

// =============================================================================
// HIGHLIGHT ICONS
// =============================================================================

const highlightIcons: Record<BriefingHighlight['type'], React.ReactNode> = {
    calendar: <Calendar size={16} />,
    health: <Heart size={16} />,
    reminder: <Zap size={16} />,
    pattern: <Brain size={16} />,
    cycling: <Zap size={16} />,
}

const statusColors: Record<BriefingHighlight['status'], string> = {
    good: 'text-green-400 bg-green-400/10 border-green-400/20',
    warning: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
    critical: 'text-red-400 bg-red-400/10 border-red-400/20',
}

// =============================================================================
// COMPONENT
// =============================================================================

export function MorningBriefingCard({
    onAskMore,
    onExpandChat,
    className,
}: MorningBriefingCardProps) {
    const prefersReducedMotion = useReducedMotion()
    const [briefing, setBriefing] = useState<MorningBriefing | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [textRevealed, setTextRevealed] = useState(false)
    const [animationKey, setAnimationKey] = useState(0)

    // Fetch briefing
    const fetchBriefing = useCallback(async (refresh = false) => {
        try {
            if (refresh) {
                setIsRefreshing(true)
                setTextRevealed(false)
            } else {
                setIsLoading(true)
            }
            setError(null)

            const response = await fetch(`/api/briefing?refresh=${refresh}`)
            const result = await response.json()

            if (!result.success) {
                throw new Error(result.error || 'Failed to load briefing')
            }

            setBriefing(result.data)
            setAnimationKey(prev => prev + 1)
        } catch (err) {
            console.error('Briefing fetch error:', err)
            setError(err instanceof Error ? err.message : 'Failed to load briefing')
        } finally {
            setIsLoading(false)
            setIsRefreshing(false)
        }
    }, [])

    // Initial load
    useEffect(() => {
        fetchBriefing()
    }, [fetchBriefing])

    // Urgency styles
    const urgencyStyles = {
        calm: {
            border: 'border-primary/20',
            glow: 'shadow-[0_0_50px_-12px_rgba(0,0,0,0.15)]',
            icon: 'text-primary',
            bg: 'from-primary/5 to-transparent',
        },
        busy: {
            border: 'border-yellow-500/20',
            glow: 'shadow-[0_0_50px_-12px_rgba(234,179,8,0.15)]',
            icon: 'text-yellow-500',
            bg: 'from-yellow-500/5 to-transparent',
        },
        critical: {
            border: 'border-red-500/20',
            glow: 'shadow-[0_0_50px_-12px_rgba(239,68,68,0.15)]',
            icon: 'text-red-500',
            bg: 'from-red-500/5 to-transparent',
        },
    }

    const currentStyle = briefing ? urgencyStyles[briefing.urgency] : urgencyStyles.calm

    // Loading state
    if (isLoading) {
        return <SkeletonBriefing className={className} />
    }

    // Error state
    if (error) {
        return (
            <motion.div
                className={cn(
                    'rounded-2xl bg-red-500/5 border border-red-500/20 p-8',
                    className
                )}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={springs.smooth}
            >
                <div className="flex items-center gap-3 text-red-400 mb-4">
                    <AlertTriangle size={24} />
                    <span className="font-medium">Couldn't load your briefing</span>
                </div>
                <p className="text-white/60 mb-4">{error}</p>
                <button
                    onClick={() => fetchBriefing(true)}
                    className={cn(
                        'px-4 py-2 rounded-lg',
                        'bg-white/10 hover:bg-white/15 text-white',
                        'transition-colors flex items-center gap-2'
                    )}
                >
                    <RefreshCw size={16} />
                    Try Again
                </button>
            </motion.div>
        )
    }

    if (!briefing) return null

    return (
        <motion.div
            className={cn(
                'relative rounded-2xl overflow-hidden',
                'bg-gradient-to-br from-white/5 to-white/[0.02]',
                'border backdrop-blur-sm',
                currentStyle.border,
                currentStyle.glow,
                className
            )}
            variants={briefingEntrance}
            initial="hidden"
            animate="visible"
        >
            {/* Gradient background */}
            <div
                className={cn(
                    'absolute inset-0 bg-gradient-to-br opacity-50',
                    currentStyle.bg
                )}
            />

            {/* Ambient glow animation */}
            {!prefersReducedMotion && (
                <motion.div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background: `radial-gradient(circle at 50% 50%, rgba(var(--primary-rgb), 0.05), transparent 70%)`,
                    }}
                    animate={{
                        background: [
                            'radial-gradient(circle at 30% 30%, rgba(var(--primary-rgb), 0.05), transparent 70%)',
                            'radial-gradient(circle at 70% 70%, rgba(var(--primary-rgb), 0.05), transparent 70%)',
                            'radial-gradient(circle at 30% 30%, rgba(var(--primary-rgb), 0.05), transparent 70%)',
                        ],
                    }}
                    transition={{
                        duration: 15,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                />
            )}

            <AnimatePresence mode="wait">
                <motion.div
                    key={animationKey}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={springs.smooth}
                    className="relative p-8"
                >
                    {/* Header */}
                    <motion.div
                        className="flex items-center justify-between mb-6"
                        variants={fadeUp}
                        initial="hidden"
                        animate="visible"
                    >
                        <div className="flex items-center gap-3">
                            <motion.div
                                className={cn(
                                    'w-10 h-10 rounded-xl flex items-center justify-center',
                                    'bg-white/5 border border-white/10'
                                )}
                                whileHover={{ scale: 1.05 }}
                                transition={springs.snappy}
                            >
                                <Brain className={currentStyle.icon} size={20} />
                            </motion.div>
                            <div>
                                <h2 className="text-lg font-semibold text-white">
                                    {briefing.greeting}
                                </h2>
                                <p className="text-sm text-white/40">
                                    Your personalized briefing
                                </p>
                            </div>
                        </div>

                        {/* Refresh button */}
                        <motion.button
                            onClick={() => fetchBriefing(true)}
                            disabled={isRefreshing}
                            className={cn(
                                'p-2 rounded-lg text-white/40 hover:text-white',
                                'hover:bg-white/10 transition-colors',
                                isRefreshing && 'cursor-not-allowed'
                            )}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <RefreshCw
                                size={18}
                                className={isRefreshing ? 'animate-spin' : ''}
                            />
                        </motion.button>
                    </motion.div>

                    {/* Main briefing text */}
                    <div className="mb-6 text-white/90 text-lg leading-relaxed">
                        <AnimatedParagraph
                            text={briefing.text}
                            wordDelay={0.04}
                            sentenceDelay={0.2}
                            onComplete={() => setTextRevealed(true)}
                        />
                    </div>

                    {/* Highlights row */}
                    <AnimatePresence>
                        {textRevealed && briefing.highlights.length > 0 && (
                            <motion.div
                                className="flex flex-wrap gap-2 mb-6"
                                variants={staggerContainer}
                                initial="hidden"
                                animate="visible"
                            >
                                {briefing.highlights.map((highlight, index) => (
                                    <motion.div
                                        key={`${highlight.type}-${index}`}
                                        className={cn(
                                            'px-3 py-1.5 rounded-lg text-sm',
                                            'border flex items-center gap-2',
                                            statusColors[highlight.status]
                                        )}
                                        variants={staggerChild}
                                    >
                                        {highlightIcons[highlight.type]}
                                        <span className="font-medium">{highlight.label}:</span>
                                        <span>{highlight.value}</span>
                                    </motion.div>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Actions */}
                    <motion.div
                        className="flex gap-3"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: textRevealed ? 1 : 0.5 }}
                        transition={springs.smooth}
                    >
                        <motion.button
                            onClick={onExpandChat}
                            className={cn(
                                'px-4 py-2.5 rounded-xl',
                                'bg-primary/10 border border-primary/30',
                                'text-primary font-medium',
                                'hover:bg-primary/20 transition-colors',
                                'flex items-center gap-2'
                            )}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <MessageCircle size={16} />
                            Ask More
                        </motion.button>

                        <motion.button
                            onClick={onAskMore}
                            className={cn(
                                'px-4 py-2.5 rounded-xl',
                                'bg-white/5 border border-white/10',
                                'text-white/70 font-medium',
                                'hover:bg-white/10 hover:text-white transition-colors'
                            )}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            What's next?
                        </motion.button>
                    </motion.div>
                </motion.div>
            </AnimatePresence>

            {/* Time badge */}
            <motion.div
                className={cn(
                    'absolute top-4 right-16',
                    'text-xs text-white/30'
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
            >
                Updated {formatTimeAgo(briefing.generatedAt)}
            </motion.div>
        </motion.div>
    )
}

// =============================================================================
// HELPERS
// =============================================================================

function formatTimeAgo(date: Date): string {
    const now = new Date()
    const generated = new Date(date)
    const diffMs = now.getTime() - generated.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))

    if (diffMins < 1) return 'just now'
    if (diffMins < 60) return `${diffMins}m ago`

    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`

    return 'today'
}

// =============================================================================
// COMPACT VARIANT
// =============================================================================

interface CompactBriefingProps {
    briefing: MorningBriefing | null
    isLoading?: boolean
    onExpand?: () => void
    className?: string
}

export function CompactBriefing({
    briefing,
    isLoading,
    onExpand,
    className,
}: CompactBriefingProps) {
    const prefersReducedMotion = useReducedMotion()

    if (isLoading || !briefing) {
        return (
            <div className={cn('h-16 rounded-xl bg-white/5 animate-pulse', className)} />
        )
    }

    // Truncate text
    const truncatedText = briefing.text.length > 100
        ? briefing.text.substring(0, 100) + '...'
        : briefing.text

    return (
        <motion.button
            onClick={onExpand}
            className={cn(
                'w-full p-4 rounded-xl text-left',
                'bg-white/5 border border-white/10',
                'hover:bg-white/10 transition-colors',
                className
            )}
            whileHover={prefersReducedMotion ? {} : { scale: 1.01 }}
            whileTap={prefersReducedMotion ? {} : { scale: 0.99 }}
        >
            <div className="flex items-center gap-3">
                <Brain className="text-primary shrink-0" size={20} />
                <p className="text-sm text-white/80 line-clamp-2">
                    {truncatedText}
                </p>
            </div>
        </motion.button>
    )
}
