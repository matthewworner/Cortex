'use client'

import { Activity, Moon, Heart, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCountUp, useReducedMotion } from '@/lib/animations/hooks'

interface BiometricHUDProps {
    hrv: number | null
    sleepHours: number | null
    restingHeartRate: number | null
    lastSync?: Date
}

export function BiometricHUD({ hrv, sleepHours, restingHeartRate, lastSync }: BiometricHUDProps) {
    const reducedMotion = useReducedMotion()

    // Counting animations
    const hrvCount = useCountUp({
        from: reducedMotion ? (hrv || 0) : 0,
        to: hrv || 0,
        decimals: 0,
        startOnView: !reducedMotion
    })
    const sleepCount = useCountUp({
        from: reducedMotion ? (sleepHours || 0) : 0,
        to: sleepHours || 0,
        decimals: 1,
        startOnView: !reducedMotion
    })
    const rhrCount = useCountUp({
        from: reducedMotion ? (restingHeartRate || 0) : 0,
        to: restingHeartRate || 0,
        decimals: 0,
        startOnView: !reducedMotion
    })

    // Status colors for animation
    const statusColors = {
        optimal: 'hsl(120, 70%, 50%)',
        ready: 'hsl(180, 70%, 50%)',
        strained: 'hsl(30, 70%, 50%)',
        critical: 'hsl(0, 70%, 50%)'
    }

    // Calculate readiness score (mocked algorithm for now based on available metrics)
    const calculateReadiness = () => {
        if (!hrv || !sleepHours) return { score: 0, label: 'Unknown', colorKey: 'critical' }

        let score = 50 // Base

        // HRV Contribution (Higher is better)
        if (hrv > 50) score += 25
        else if (hrv > 30) score += 10
        else score -= 10

        // Sleep Contribution
        if (sleepHours > 7.5) score += 25
        else if (sleepHours > 6) score += 10
        else score -= 15

        // Cap at 100
        score = Math.min(100, Math.max(0, score))

        if (score >= 80) return { score, label: 'Optimal', colorKey: 'optimal' }
        if (score >= 60) return { score, label: 'Ready', colorKey: 'ready' }
        if (score >= 40) return { score, label: 'Strained', colorKey: 'strained' }
        return { score, label: 'Critical', colorKey: 'critical' }
    }

    const readiness = calculateReadiness()

    return (
        <div className="bg-[#10182c] border border-[#2c3b5a] rounded-xl p-6 shadow-lg relative overflow-hidden group hover:border-[#3c4b6a] transition-all">
            {/* Ambient Glow */}
            <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-[100px] opacity-10 pointer-events-none ${readiness.score >= 60 ? 'bg-neon-green' : 'bg-red-500'}`}></div>

            <div className="flex items-center justify-between mb-6 relative z-10">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Zap className="w-5 h-5 text-neon-green" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                    Bio-Sync Status
                </h3>
                <div className="flex flex-col items-end">
                    <motion.span
                        animate={{ color: statusColors[readiness.colorKey as keyof typeof statusColors] }}
                        transition={{ duration: 0.5 }}
                        className="text-sm font-bold tracking-wider uppercase"
                    >
                        {readiness.label}
                    </motion.span>
                    {lastSync && (
                        <span className="text-xs text-slate-500">
                            Updates: {new Date(lastSync).toLocaleDateString()}
                        </span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4 relative z-10">
                {/* HRV: Neural Link */}
                <motion.div
                    whileHover={{ y: -4, boxShadow: '0 10px 25px rgba(0,0,0,0.3)', transition: { type: "spring", stiffness: 400, damping: 25 } }}
                    className="flex flex-col gap-2 p-3 rounded-lg bg-[#0a0f1f]/50 border border-slate-800/50"
                >
                    <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider">
                        <Activity className="w-3 h-3 text-neon-purple" />
                        <span>HRV (ms)</span>
                    </div>
                    <div className="flex items-end gap-1">
                        <span className="text-2xl font-bold text-white">
                            {hrv ? hrvCount.displayValue : '--'}
                        </span>
                        {hrv && (
                            <div className="w-full h-1.5 bg-slate-800 rounded-full mb-2 ml-2">
                                <div
                                    className="h-full bg-neon-purple rounded-full shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                                    style={{ width: `${Math.min(100, (hrv / 100) * 100)}%` }}
                                ></div>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Sleep: Recharge */}
                <motion.div
                    whileHover={{ y: -4, boxShadow: '0 10px 25px rgba(0,0,0,0.3)', transition: { type: "spring", stiffness: 400, damping: 25 } }}
                    className="flex flex-col gap-2 p-3 rounded-lg bg-[#0a0f1f]/50 border border-slate-800/50"
                >
                    <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider">
                        <Moon className="w-3 h-3 text-neon-cyan" />
                        <span>Sleep (h)</span>
                    </div>
                    <div className="flex items-end gap-1">
                        <span className="text-2xl font-bold text-white">
                            {sleepHours ? sleepCount.displayValue : '--'}
                        </span>
                        {sleepHours && (
                            <div className="w-full h-1.5 bg-slate-800 rounded-full mb-2 ml-2">
                                <div
                                    className="h-full bg-neon-cyan rounded-full shadow-[0_0_8px_rgba(6,182,212,0.5)]"
                                    style={{ width: `${Math.min(100, (sleepHours / 9) * 100)}%` }}
                                ></div>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* RHR: System Load */}
                <motion.div
                    whileHover={{ y: -4, boxShadow: '0 10px 25px rgba(0,0,0,0.3)', transition: { type: "spring", stiffness: 400, damping: 25 } }}
                    className="flex flex-col gap-2 p-3 rounded-lg bg-[#0a0f1f]/50 border border-slate-800/50"
                >
                    <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider">
                        <Heart className="w-3 h-3 text-red-500" />
                        <span>RHR (bpm)</span>
                    </div>
                    <div className="flex items-end gap-1">
                        <span className="text-2xl font-bold text-white">
                            {restingHeartRate ? rhrCount.displayValue : '--'}
                        </span>
                        {restingHeartRate && (
                            <div className="w-full h-1.5 bg-slate-800 rounded-full mb-2 ml-2">
                                <div
                                    className="h-full bg-red-500 rounded-full shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                                    style={{ width: `${Math.min(100, ((100 - restingHeartRate) / 60) * 100)}%` }}
                                ></div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    )
}
