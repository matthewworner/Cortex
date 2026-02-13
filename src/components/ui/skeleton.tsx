/**
 * Skeleton Loading Components
 * 
 * Premium shimmer loading states that match content structure.
 * Reduces perceived loading time and prevents layout shift.
 */

'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

// =============================================================================
// BASE SKELETON
// =============================================================================

interface SkeletonProps {
    /** Width (CSS value or number in px) */
    width?: string | number
    /** Height (CSS value or number in px) */
    height?: string | number
    /** Border radius */
    rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'
    /** CSS class */
    className?: string
    /** Disable shimmer animation */
    noShimmer?: boolean
}

export function Skeleton({
    width,
    height,
    rounded = 'md',
    className,
    noShimmer = false,
}: SkeletonProps) {
    const roundedClasses = {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        xl: 'rounded-xl',
        full: 'rounded-full',
    }

    const style = {
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
    }

    const shouldReduce = useReducedMotion()

    if (noShimmer) {
        return (
            <div
                className={cn(
                    'bg-muted',
                    roundedClasses[rounded],
                    className
                )}
                style={style}
            />
        )
    }

    return (
        <motion.div
            className={cn(
                'relative overflow-hidden bg-muted',
                roundedClasses[rounded],
                className
            )}
            style={style}
        >
            <motion.div
                className="absolute inset-0"
                style={{
                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.08) 50%, transparent 100%)',
                    backgroundSize: '200% 100%',
                }}
                {...(shouldReduce ? {} : {
                    animate: {
                        backgroundPosition: ['200% 0', '-200% 0'],
                    },
                    transition: {
                        repeat: Infinity,
                        duration: 1.5,
                        ease: 'linear',
                    },
                })}
            />
        </motion.div>
    )
}

// =============================================================================
// TEXT SKELETONS
// =============================================================================

interface SkeletonTextProps {
    /** Number of lines */
    lines?: number
    /** Width of last line (for realistic text appearance) */
    lastLineWidth?: string
    /** Line height in px */
    lineHeight?: number
    /** Gap between lines in px */
    gap?: number
    /** CSS class */
    className?: string
}

export function SkeletonText({
    lines = 3,
    lastLineWidth = '60%',
    lineHeight = 16,
    gap = 8,
    className,
}: SkeletonTextProps) {
    return (
        <div className={cn('space-y-0', className)} style={{ gap }}>
            {Array.from({ length: lines }).map((_, i) => (
                <Skeleton
                    key={i}
                    width={i === lines - 1 ? lastLineWidth : '100%'}
                    height={lineHeight}
                    rounded="sm"
                    className="mb-2"
                />
            ))}
        </div>
    )
}

// =============================================================================
// CARD SKELETONS
// =============================================================================

interface SkeletonCardProps {
    /** Show header section */
    hasHeader?: boolean
    /** Number of content lines */
    contentLines?: number
    /** Show footer/action area */
    hasFooter?: boolean
    /** CSS class */
    className?: string
}

export function SkeletonCard({
    hasHeader = true,
    contentLines = 3,
    hasFooter = false,
    className,
}: SkeletonCardProps) {
    return (
        <div
            className={cn(
                'rounded-xl bg-muted border border-border p-6 space-y-4',
                className
            )}
        >
            {hasHeader && (
                <div className="flex items-center gap-3">
                    <Skeleton width={32} height={32} rounded="full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton width="40%" height={14} rounded="sm" />
                        <Skeleton width="25%" height={10} rounded="sm" />
                    </div>
                </div>
            )}

            <SkeletonText lines={contentLines} />

            {hasFooter && (
                <div className="flex gap-3 pt-2">
                    <Skeleton width={80} height={32} rounded="md" />
                    <Skeleton width={80} height={32} rounded="md" />
                </div>
            )}
        </div>
    )
}

// =============================================================================
// BRIEFING SKELETON
// =============================================================================

export function SkeletonBriefing({
    className,
}: {
    className?: string
}) {
    return (
        <motion.div
            className={cn(
                'rounded-2xl bg-gradient-to-br from-muted to-muted/50',
                'border border-border p-8',
                className
            )}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <Skeleton width={40} height={40} rounded="lg" />
                <div className="space-y-2">
                    <Skeleton width={180} height={20} rounded="sm" />
                    <Skeleton width={100} height={12} rounded="sm" />
                </div>
            </div>

            {/* Main briefing text */}
            <div className="space-y-3 mb-6">
                <Skeleton width="100%" height={18} rounded="sm" />
                <Skeleton width="95%" height={18} rounded="sm" />
                <Skeleton width="100%" height={18} rounded="sm" />
                <Skeleton width="75%" height={18} rounded="sm" />
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
                <Skeleton width={100} height={36} rounded="lg" />
                <Skeleton width={100} height={36} rounded="lg" />
            </div>
        </motion.div>
    )
}

// =============================================================================
// STAT SKELETON
// =============================================================================

export function SkeletonStat({
    className,
}: {
    className?: string
}) {
    return (
        <div
            className={cn(
                'rounded-xl bg-muted border border-border p-4',
                className
            )}
        >
            <div className="flex items-center gap-2 mb-2">
                <Skeleton width={16} height={16} rounded="sm" />
                <Skeleton width={60} height={12} rounded="sm" />
            </div>
            <Skeleton width={80} height={28} rounded="sm" className="mb-1" />
            <Skeleton width={50} height={10} rounded="sm" />
        </div>
    )
}

// =============================================================================
// CHAT SKELETON
// =============================================================================

interface SkeletonMessageProps {
    /** Message is from AI (left) or user (right) */
    isAI?: boolean
    /** CSS class */
    className?: string
}

export function SkeletonMessage({
    isAI = true,
    className,
}: SkeletonMessageProps) {
    return (
        <div
            className={cn(
                'flex gap-3',
                isAI ? 'justify-start' : 'justify-end',
                className
            )}
        >
            {isAI && <Skeleton width={32} height={32} rounded="full" />}

            <div className={cn('max-w-[80%] space-y-2', !isAI && 'order-first')}>
                <Skeleton
                    width={isAI ? 240 : 180}
                    height={isAI ? 60 : 40}
                    rounded="lg"
                />
            </div>

            {!isAI && <Skeleton width={32} height={32} rounded="full" />}
        </div>
    )
}

export function SkeletonChat({
    messageCount = 3,
    className,
}: {
    messageCount?: number
    className?: string
}) {
    return (
        <div className={cn('space-y-4', className)}>
            {Array.from({ length: messageCount }).map((_, i) => (
                <SkeletonMessage key={i} isAI={i % 2 === 0} />
            ))}
        </div>
    )
}

// =============================================================================
// TYPING INDICATOR
// =============================================================================

export function TypingIndicator({
    className,
}: {
    className?: string
}) {
    return (
        <div
            className={cn(
                'flex items-center gap-1 px-4 py-3 bg-muted rounded-2xl w-fit',
                className
            )}
        >
            {[0, 1, 2].map((i) => (
                <motion.div
                    key={i}
                    className="w-2 h-2 bg-white/40 rounded-full"
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.15,
                        ease: 'easeInOut',
                    }}
                />
            ))}
        </div>
    )
}
