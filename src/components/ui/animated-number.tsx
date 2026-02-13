/**
 * Animated Number Component
 * 
 * Counts up numbers with smooth easing.
 * Perfect for stats, metrics, and dashboards.
 */

'use client'

import { useCountUp, useReducedMotion } from '@/lib/animations'
import { motion } from 'framer-motion'
import { springs } from '@/lib/animations/springs'
import { cn } from '@/lib/utils'

interface AnimatedNumberProps {
    /** Target value to count to */
    value: number
    /** Starting value (default: 0) */
    from?: number
    /** Duration in seconds (default: auto-calculated) */
    duration?: number
    /** Delay before starting in seconds */
    delay?: number
    /** Number of decimal places (default: 0) */
    decimals?: number
    /** Format function (e.g., add units, commas) */
    format?: (value: number) => string
    /** Prefix (e.g., "$") */
    prefix?: string
    /** Suffix (e.g., "ms", "%", "km") */
    suffix?: string
    /** CSS class */
    className?: string
    /** Only animate when visible */
    animateOnView?: boolean
}

export function AnimatedNumber({
    value,
    from = 0,
    duration,
    delay = 0,
    decimals = 0,
    format,
    prefix = '',
    suffix = '',
    className,
    animateOnView = true,
}: AnimatedNumberProps) {
    const prefersReducedMotion = useReducedMotion()

    const { displayValue, ref, isComplete } = useCountUp({
        from,
        to: value,
        duration: prefersReducedMotion ? 0 : duration,
        delay: prefersReducedMotion ? 0 : delay,
        decimals,
        startOnView: animateOnView,
    })

    // Apply custom formatting or use displayValue
    const formattedValue = format
        ? format(parseFloat(displayValue.replace(/,/g, '')))
        : displayValue

    return (
        <motion.span
            ref={ref as React.RefObject<HTMLSpanElement>}
            className={cn('tabular-nums', className)}
            initial={{ opacity: prefersReducedMotion ? 1 : 0.5 }}
            animate={{ opacity: 1 }}
            transition={springs.snappy}
        >
            {prefix}{formattedValue}{suffix}
        </motion.span>
    )
}

/**
 * Animated Stat Card
 * 
 * A complete stat display with label, value, and optional trend
 */
interface AnimatedStatProps {
    /** Stat label */
    label: string
    /** Numeric value */
    value: number
    /** Unit/suffix for the value */
    suffix?: string
    /** Prefix (e.g., "$") */
    prefix?: string
    /** Previous value for trend calculation */
    previousValue?: number
    /** Status color: good (green), warning (yellow), critical (red) */
    status?: 'good' | 'warning' | 'critical' | 'neutral'
    /** Icon component */
    icon?: React.ReactNode
    /** Delay before animation starts */
    delay?: number
    /** CSS class */
    className?: string
    /** Number of decimals */
    decimals?: number
}

export function AnimatedStat({
    label,
    value,
    suffix,
    prefix,
    previousValue,
    status = 'neutral',
    icon,
    delay = 0,
    className,
    decimals = 0,
}: AnimatedStatProps) {
    const prefersReducedMotion = useReducedMotion()

    // Calculate trend
    const trend = previousValue !== undefined
        ? ((value - previousValue) / previousValue) * 100
        : undefined
    const trendDirection = trend !== undefined
        ? (trend > 0 ? 'up' : trend < 0 ? 'down' : 'neutral')
        : undefined

    // Status colors
    const statusColors = {
        good: 'text-green-400',
        warning: 'text-yellow-400',
        critical: 'text-red-400',
        neutral: 'text-white',
    }

    return (
        <motion.div
            className={cn(
                'rounded-xl bg-white/5 border border-white/10 p-4',
                'backdrop-blur-sm',
                className
            )}
            initial={prefersReducedMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springs.smooth, delay }}
            whileHover={prefersReducedMotion ? {} : {
                y: -2,
                boxShadow: '0 8px 30px rgba(0,0,0,0.2)',
                borderColor: 'rgba(255,255,255,0.2)',
            }}
        >
            {/* Label row */}
            <div className="flex items-center gap-2 mb-2">
                {icon && (
                    <span className="text-white/60">
                        {icon}
                    </span>
                )}
                <span className="text-sm text-white/60 font-medium">
                    {label}
                </span>
            </div>

            {/* Value */}
            <div className={cn('text-2xl font-bold', statusColors[status])}>
                <AnimatedNumber
                    value={value}
                    delay={delay + 0.1}
                    prefix={prefix}
                    suffix={suffix}
                    decimals={decimals}
                />
            </div>

            {/* Trend indicator */}
            {trend !== undefined && (
                <motion.div
                    className={cn(
                        'text-xs mt-1 flex items-center gap-1',
                        trendDirection === 'up' ? 'text-green-400' :
                            trendDirection === 'down' ? 'text-red-400' :
                                'text-white/40'
                    )}
                    initial={prefersReducedMotion ? {} : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ ...springs.snappy, delay: delay + 0.3 }}
                >
                    {trendDirection === 'up' && '↑'}
                    {trendDirection === 'down' && '↓'}
                    {Math.abs(trend).toFixed(1)}%
                    <span className="text-white/40 ml-1">vs previous</span>
                </motion.div>
            )}
        </motion.div>
    )
}

/**
 * Animated Progress
 * 
 * A progress bar that animates to the target value
 */
interface AnimatedProgressProps {
    /** Current value (0-100) */
    value: number
    /** Maximum value (default: 100) */
    max?: number
    /** Label */
    label?: string
    /** Show percentage text */
    showValue?: boolean
    /** Status color */
    status?: 'good' | 'warning' | 'critical' | 'neutral'
    /** Animation delay */
    delay?: number
    /** CSS class */
    className?: string
}

export function AnimatedProgress({
    value,
    max = 100,
    label,
    showValue = true,
    status = 'neutral',
    delay = 0,
    className,
}: AnimatedProgressProps) {
    const prefersReducedMotion = useReducedMotion()
    const percentage = Math.min((value / max) * 100, 100)

    const statusColors = {
        good: 'bg-green-500',
        warning: 'bg-yellow-500',
        critical: 'bg-red-500',
        neutral: 'bg-neon-cyan',
    }

    return (
        <div className={cn('w-full', className)}>
            {/* Label and value */}
            {(label || showValue) && (
                <div className="flex justify-between items-center mb-2 text-sm">
                    {label && <span className="text-white/60">{label}</span>}
                    {showValue && (
                        <AnimatedNumber
                            value={value}
                            delay={delay}
                            suffix="%"
                            className="text-white font-medium"
                        />
                    )}
                </div>
            )}

            {/* Progress bar */}
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                    className={cn('h-full rounded-full', statusColors[status])}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: percentage / 100 }}
                    transition={prefersReducedMotion ? { duration: 0 } : {
                        type: 'spring',
                        stiffness: 100,
                        damping: 20,
                        delay,
                    }}
                    style={{ transformOrigin: 'left' }}
                />
            </div>
        </div>
    )
}
