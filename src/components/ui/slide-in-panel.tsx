/**
 * Slide-in Panel Component
 * 
 * A sliding overlay panel with gesture support for dismissal.
 * Used for nudges, notifications, and side panels.
 */

'use client'

import { ReactNode, useCallback } from 'react'
import { motion, AnimatePresence, PanInfo, useAnimation } from 'framer-motion'
import { X } from 'lucide-react'
import { springs, slideInFromRight, slideInFromBottom, useReducedMotion } from '@/lib/animations'
import { cn } from '@/lib/utils'

// =============================================================================
// TYPES
// =============================================================================

type SlideDirection = 'right' | 'bottom' | 'left' | 'top'

interface SlideInPanelProps {
    /** Whether the panel is visible */
    isOpen: boolean
    /** Callback when panel should close */
    onClose: () => void
    /** Panel content */
    children: ReactNode
    /** Direction panel slides from */
    direction?: SlideDirection
    /** Panel width (for left/right) or height (for top/bottom) */
    size?: string | number
    /** Show close button */
    showCloseButton?: boolean
    /** Allow swipe/drag to dismiss */
    swipeToDismiss?: boolean
    /** Threshold for swipe dismissal (0-1, default: 0.3) */
    dismissThreshold?: number
    /** Show backdrop overlay */
    showBackdrop?: boolean
    /** Click backdrop to close */
    backdropClose?: boolean
    /** CSS class for panel */
    className?: string
    /** CSS class for content */
    contentClassName?: string
    /** Title for header */
    title?: string
    /** Urgency level for styling */
    urgency?: 'normal' | 'warning' | 'critical'
}

// =============================================================================
// ANIMATION VARIANTS
// =============================================================================

const getVariants = (direction: SlideDirection) => {
    const offsets = {
        right: { x: '100%', y: 0 },
        left: { x: '-100%', y: 0 },
        bottom: { y: '100%', x: 0 },
        top: { y: '-100%', x: 0 },
    }

    return {
        hidden: {
            ...offsets[direction],
            opacity: 0.8,
        },
        visible: {
            x: 0,
            y: 0,
            opacity: 1,
            transition: springs.slideIn,
        },
        exit: {
            ...offsets[direction],
            opacity: 0,
            transition: springs.snappy,
        },
    }
}

// =============================================================================
// COMPONENT
// =============================================================================

export function SlideInPanel({
    isOpen,
    onClose,
    children,
    direction = 'right',
    size,
    showCloseButton = true,
    swipeToDismiss = true,
    dismissThreshold = 0.3,
    showBackdrop = true,
    backdropClose = true,
    className,
    contentClassName,
    title,
    urgency = 'normal',
}: SlideInPanelProps) {
    const prefersReducedMotion = useReducedMotion()
    const controls = useAnimation()

    // Determine if horizontal or vertical
    const isHorizontal = direction === 'left' || direction === 'right'

    // Default sizes
    const defaultSize = isHorizontal ? '380px' : '50vh'
    const panelSize = size ?? defaultSize

    // Urgency colors
    const urgencyStyles = {
        normal: 'border-white/10',
        warning: 'border-yellow-500/30',
        critical: 'border-red-500/30',
    }

    // Handle drag end
    const handleDragEnd = useCallback(
        (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
            const isRightSwipe = direction === 'right' && info.offset.x > 0
            const isLeftSwipe = direction === 'left' && info.offset.x < 0
            const isBottomSwipe = direction === 'bottom' && info.offset.y > 0
            const isTopSwipe = direction === 'top' && info.offset.y < 0

            const velocity = isHorizontal ? Math.abs(info.velocity.x) : Math.abs(info.velocity.y)
            const offset = isHorizontal ? Math.abs(info.offset.x) : Math.abs(info.offset.y)

            // Get panel dimension for threshold calculation
            const panelDimension = isHorizontal
                ? typeof panelSize === 'number' ? panelSize : 380
                : typeof panelSize === 'number' ? panelSize : 300

            const shouldDismiss =
                (isRightSwipe || isLeftSwipe || isBottomSwipe || isTopSwipe) &&
                (offset > panelDimension * dismissThreshold || velocity > 500)

            if (shouldDismiss) {
                onClose()
            } else {
                // Snap back
                controls.start({ x: 0, y: 0 })
            }
        },
        [direction, dismissThreshold, isHorizontal, onClose, panelSize, controls]
    )

    // Drag constraints
    const dragConstraints = {
        right: { left: 0, right: 0, top: 0, bottom: 0 },
        left: { left: 0, right: 0, top: 0, bottom: 0 },
        bottom: { left: 0, right: 0, top: 0, bottom: 0 },
        top: { left: 0, right: 0, top: 0, bottom: 0 },
    }

    // Drag direction
    const dragDirection = isHorizontal ? 'x' : 'y'

    // Position styles
    const positionStyles = {
        right: 'right-0 top-0 bottom-0',
        left: 'left-0 top-0 bottom-0',
        bottom: 'bottom-0 left-0 right-0',
        top: 'top-0 left-0 right-0',
    }

    // Size styles
    const sizeStyle = isHorizontal
        ? { width: panelSize }
        : { height: panelSize }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    {showBackdrop && (
                        <motion.div
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={backdropClose ? onClose : undefined}
                        />
                    )}

                    {/* Panel */}
                    <motion.div
                        className={cn(
                            'fixed z-50',
                            'bg-gray-900/95 backdrop-blur-xl',
                            'border',
                            urgencyStyles[urgency],
                            positionStyles[direction],
                            direction === 'right' && 'rounded-l-2xl border-r-0',
                            direction === 'left' && 'rounded-r-2xl border-l-0',
                            direction === 'bottom' && 'rounded-t-2xl border-b-0',
                            direction === 'top' && 'rounded-b-2xl border-t-0',
                            className
                        )}
                        style={sizeStyle}
                        variants={getVariants(direction)}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        drag={swipeToDismiss && !prefersReducedMotion ? dragDirection : false}
                        dragConstraints={dragConstraints[direction]}
                        dragElastic={0.2}
                        onDragEnd={handleDragEnd}
                    >
                        {/* Drag handle indicator */}
                        {swipeToDismiss && (
                            <div className={cn(
                                'absolute',
                                isHorizontal
                                    ? 'top-1/2 -translate-y-1/2 w-1 h-12 rounded-full bg-white/20'
                                    : 'left-1/2 -translate-x-1/2 h-1 w-12 rounded-full bg-white/20',
                                direction === 'right' && 'left-2',
                                direction === 'left' && 'right-2',
                                direction === 'bottom' && 'top-2',
                                direction === 'top' && 'bottom-2',
                            )} />
                        )}

                        {/* Header */}
                        {(title || showCloseButton) && (
                            <div className="flex items-center justify-between p-4 border-b border-white/10">
                                {title && (
                                    <h2 className="text-lg font-semibold text-white">
                                        {title}
                                    </h2>
                                )}
                                {showCloseButton && (
                                    <button
                                        onClick={onClose}
                                        className={cn(
                                            'p-2 rounded-lg text-white/60 hover:text-white',
                                            'hover:bg-white/10 transition-colors',
                                            !title && 'ml-auto'
                                        )}
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Content */}
                        <div className={cn(
                            'overflow-y-auto',
                            'p-4',
                            title || showCloseButton ? 'h-[calc(100%-60px)]' : 'h-full',
                            contentClassName
                        )}>
                            {children}
                        </div>

                        {/* Urgency glow for critical */}
                        {urgency === 'critical' && !prefersReducedMotion && (
                            <motion.div
                                className="absolute inset-0 rounded-inherit pointer-events-none"
                                animate={{
                                    boxShadow: [
                                        '0 0 0 0 rgba(255,59,48,0)',
                                        'inset 0 0 30px 5px rgba(255,59,48,0.1)',
                                        '0 0 0 0 rgba(255,59,48,0)',
                                    ],
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                }}
                            />
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

// =============================================================================
// NUDGE VARIANT
// =============================================================================

interface NudgePanelProps {
    isOpen: boolean
    onClose: () => void
    children: ReactNode
    urgency?: 'normal' | 'warning' | 'critical'
    className?: string
}

export function NudgePanel({
    isOpen,
    onClose,
    children,
    urgency = 'normal',
    className,
}: NudgePanelProps) {
    return (
        <SlideInPanel
            isOpen={isOpen}
            onClose={onClose}
            direction="right"
            size={360}
            showBackdrop={false}
            urgency={urgency}
            title="Nudges"
            className={className}
        >
            {children}
        </SlideInPanel>
    )
}

// =============================================================================
// BOTTOM SHEET VARIANT (for mobile)
// =============================================================================

interface BottomSheetProps {
    isOpen: boolean
    onClose: () => void
    children: ReactNode
    title?: string
    /** Height: 'auto', percentage, or pixels */
    height?: string | number
    className?: string
}

export function BottomSheet({
    isOpen,
    onClose,
    children,
    title,
    height = '50vh',
    className,
}: BottomSheetProps) {
    return (
        <SlideInPanel
            isOpen={isOpen}
            onClose={onClose}
            direction="bottom"
            size={height}
            showBackdrop={true}
            backdropClose={true}
            title={title}
            className={cn('max-h-[90vh]', className)}
        >
            {children}
        </SlideInPanel>
    )
}
