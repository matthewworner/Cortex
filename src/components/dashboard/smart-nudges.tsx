'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import Link from 'next/link'

interface SmartNudge {
    id: string
    type: 'action' | 'insight' | 'warning' | 'celebration'
    priority: 'high' | 'medium' | 'low'
    title: string
    message: string
    action?: {
        label: string
        url?: string
    }
    icon: string
    color: string
}

export function SmartNudges() {
    const [nudges, setNudges] = useState<SmartNudge[]>([])
    const [loading, setLoading] = useState(true)
    const shouldReduceMotion = useReducedMotion()

    const dismissNudge = (id: string) => {
        setNudges(nudges.filter(n => n.id !== id))
    }

    useEffect(() => {
        fetchNudges()
        // Refresh every 10 minutes
        const interval = setInterval(fetchNudges, 10 * 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    const fetchNudges = async () => {
        try {
            const response = await fetch('/api/nudges?action=top&limit=3')
            const data = await response.json()
            if (data.success) {
                setNudges(data.data)
            }
        } catch (error) {
            console.error('Failed to fetch nudges:', error)
        } finally {
            setLoading(false)
        }
    }

    const getTypeStyles = (type: string) => {
        switch (type) {
            case 'action':
                return 'bg-neon-purple/10 border-neon-purple/30'
            case 'insight':
                return 'bg-neon-cyan/10 border-neon-cyan/30'
            case 'warning':
                return 'bg-orange-500/10 border-orange-500/30'
            case 'celebration':
                return 'bg-green-500/10 border-green-500/30'
            default:
                return 'bg-white/5 border-white/10'
        }
    }

    const getPriorityIndicator = (priority: string) => {
        switch (priority) {
            case 'high':
                return <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            case 'medium':
                return <div className="w-2 h-2 rounded-full bg-yellow-500" />
            case 'low':
                return <div className="w-2 h-2 rounded-full bg-green-500" />
        }
    }

    if (loading) {
        return (
            <div className="intelligence-card glass-panel">
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">💡</span>
                    <h2 className="text-xl font-semibold text-foreground">Smart Nudges</h2>
                </div>
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </div>
        )
    }

    if (nudges.length === 0) {
        return (
            <div className="intelligence-card glass-panel">
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">💡</span>
                    <h2 className="text-xl font-semibold text-foreground">Smart Nudges</h2>
                </div>
                <div className="text-center py-8">
                    <p className="text-muted-foreground">✨ All good! No urgent nudges right now.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="intelligence-card glass-panel">
            <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">💡</span>
                <div>
                    <h2 className="text-xl font-semibold text-foreground">Smart Nudges</h2>
                    <p className="text-sm text-muted-foreground">{nudges.length} suggestions</p>
                </div>
            </div>

            <AnimatePresence>
                <div className="space-y-4">
                    {nudges.map((nudge, index) => (
                        <motion.div
                            key={nudge.id}
                            initial={{ x: "100%" }}
                            animate={{
                                x: 0,
                                boxShadow: nudge.priority === 'high' ? ["0px 0px 0px 0px rgba(239, 68, 68, 0)", "0px 0px 20px 0px rgba(239, 68, 68, 0.5)", "0px 0px 0px 0px rgba(239, 68, 68, 0)"] : "0px 0px 0px 0px rgba(0,0,0,0)"
                            }}
                            exit={{ x: "100%", opacity: 0 }}
                            transition={{
                                x: shouldReduceMotion ? { duration: 0.3 } : { type: "spring", stiffness: 300, damping: 30 },
                                boxShadow: nudge.priority === 'high' ? { repeat: 3, duration: 1.5 } : {}
                            }}
                            drag="x"
                            dragConstraints={{ left: -200, right: 200 }}
                            dragElastic={0.1}
                            onDragEnd={(event, info) => {
                                if (Math.abs(info.offset.x) > 100) {
                                    dismissNudge(nudge.id)
                                }
                            }}
                            className={`rounded-lg border p-4 ${getTypeStyles(nudge.type)}`}
                        >
                        <div className="flex items-start gap-3">
                            {/* Priority indicator */}
                            <div className="flex-shrink-0 mt-1">
                                {getPriorityIndicator(nudge.priority)}
                            </div>

                            {/* Icon */}
                            <span className="text-2xl flex-shrink-0">
                                {nudge.icon}
                            </span>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-foreground mb-1">
                                    {nudge.title}
                                </h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {nudge.message}
                                </p>

                                {/* Action button */}
                                {nudge.action && (
                                    <div className="mt-3">
                                        {nudge.action.url ? (
                                            <Link
                                                href={nudge.action.url}
                                                className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent/80 transition-colors"
                                            >
                                                {nudge.action.label}
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </Link>
                                        ) : (
                                            <button className="text-sm font-medium text-accent hover:text-accent/80 transition-colors">
                                                {nudge.action.label}
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
            </AnimatePresence>

            {/* Last updated */}
            <div className="mt-4 text-xs text-muted-foreground text-center">
                Auto-refreshes every 10 minutes
            </div>
        </div>
    )
}
