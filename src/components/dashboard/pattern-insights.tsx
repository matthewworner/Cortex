'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/animations'

interface PatternInsight {
    id: string
    type: 'correlation' | 'streak' | 'trend' | 'anomaly'
    title: string
    description: string
    confidence: number
    metadata?: Record<string, any>
}

export function PatternInsights() {
    const [insights, setInsights] = useState<PatternInsight[]>([])
    const [loading, setLoading] = useState(true)
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        fetchInsights()
        // Refresh every 5 minutes
        const interval = setInterval(fetchInsights, 5 * 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    const fetchInsights = async () => {
        try {
            const response = await fetch('/api/patterns?action=insights')
            const data = await response.json()
            if (data.success) {
                setInsights(data.data)
            }
        } catch (error) {
            console.error('Failed to fetch insights:', error)
        } finally {
            setLoading(false)
        }
    }

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'correlation': return 'text-neon-purple'
            case 'streak': return 'text-orange-400'
            case 'anomaly': return 'text-neon-cyan'
            case 'trend': return 'text-neon-pink'
            default: return 'text-white'
        }
    }

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'correlation': return '🔗'
            case 'streak': return '🔥'
            case 'anomaly': return '⚡'
            case 'trend': return '📈'
            default: return '💡'
        }
    }

    if (loading) {
        return (
            <div className="rounded-2xl border border-white/10 p-6" style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                backdropFilter: 'blur(12px) saturate(180%)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)'
            }}>
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">🧠</span>
                    <h2 className="text-xl font-semibold text-white">Pattern Insights</h2>
                </div>
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-cyan"></div>
                </div>
            </div>
        )
    }

    if (insights.length === 0) {
        return (
            <div className="rounded-2xl border border-white/10 p-6" style={{
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                backdropFilter: 'blur(12px) saturate(180%)',
                boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)'
            }}>
                <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">🧠</span>
                    <h2 className="text-xl font-semibold text-white">Pattern Insights</h2>
                </div>
                <p className="text-white/60">
                    Analyzing your patterns... Check back soon!
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-2xl border border-white/10 p-6" style={{
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            backdropFilter: 'blur(12px) saturate(180%)',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)'
        }}>
            <div className="flex items-center gap-3 mb-6">
                <span className="text-2xl">🧠</span>
                <div>
                    <h2 className="text-xl font-semibold text-white">Pattern Insights</h2>
                    <p className="text-sm text-white/60">{insights.length} patterns discovered</p>
                </div>
            </div>

            <div className="space-y-4">
                {insights.map((insight, index) => (
                    <motion.div
                        key={insight.id}
                        initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.3, delay: index * 0.1 }}
                        className="rounded-xl border border-white/10 p-4 transition-all"
                        style={{
                            backgroundColor: 'rgba(255, 255, 255, 0.02)',
                            backdropFilter: 'blur(8px)',
                            boxShadow: '0 4px 16px 0 rgba(0, 0, 0, 0.2)'
                        }}
                        whileHover={shouldReduceMotion ? {} : {
                            scale: 1.01,
                            backgroundColor: 'rgba(255, 255, 255, 0.05)',
                            boxShadow: '0 8px 24px rgba(0, 229, 255, 0.15)'
                        }}
                    >
                        <div className="flex items-start gap-3">
                            <span className="text-2xl flex-shrink-0">
                                {getTypeIcon(insight.type)}
                            </span>
                            <div className="flex-1">
                                <h3 className={`font-semibold mb-1 ${getTypeColor(insight.type)}`}>
                                    {insight.title}
                                </h3>
                                <p className="text-white/80 text-sm leading-relaxed">
                                    {insight.description}
                                </p>

                                {/* Confidence indicator */}
                                {insight.confidence > 0 && (
                                    <div className="mt-3">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={shouldReduceMotion ? { scaleX: insight.confidence } : { scaleX: 0 }}
                                                    animate={{ scaleX: insight.confidence }}
                                                    transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.5, delay: index * 0.1 + 0.2 }}
                                                    className="h-full bg-neon-cyan/60 origin-left"
                                                />
                                            </div>
                                            <span className="text-xs text-white/40">
                                                {Math.round(insight.confidence * 100)}% confidence
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Show productivity multiplier if available */}
                                {insight.metadata?.productivityMultiplier && (
                                    <div className="mt-3 flex items-center gap-2 text-xs">
                                        <span className="px-2 py-1 rounded bg-neon-purple/20 text-neon-purple border border-neon-purple/30">
                                            {insight.metadata.productivityMultiplier}x multiplier
                                        </span>
                                        <span className="text-white/40">
                                            {insight.metadata.cyclingDays} cycling days analyzed
                                        </span>
                                    </div>
                                )}

                                {/* Show streak if available */}
                                {insight.metadata?.streak && (
                                    <div className="mt-3">
                                        <span className="px-2 py-1 rounded bg-orange-400/20 text-orange-400 border border-orange-400/30 text-xs">
                                            {insight.metadata.streak} day streak
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Last updated timestamp */}
            <div className="mt-4 text-xs text-white/30 text-center">
                Auto-refreshes every 5 minutes
            </div>
        </div>
    )
}
