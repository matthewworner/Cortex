'use client'

import { AlertCircle, CheckCircle, XCircle, Zap } from 'lucide-react'

interface Connection {
    type: string
    strength: 'strong' | 'moderate' | 'weak'
    description: string
}

interface CurrentState {
    activeProjects: number
    cognitiveLoad: 'high' | 'medium' | 'low'
    balanceScore: number
    focusQuality: string
}

interface HealthState {
    sleepQuality: 'good' | 'fair' | 'poor' | 'unknown'
    avgSleepHours: number | null
    hrvScore: number | null
    hrvQuality: 'good' | 'fair' | 'poor' | 'unknown'
}

interface RealityCheck {
    perception: string
    reality: string
    gap: 'major' | 'minor' | 'aligned'
}

interface PresentTruthData {
    currentState: CurrentState
    connections: Connection[]
    realityChecks: RealityCheck[]
    currentMomentum: string
    healthState?: HealthState | null
}

interface Props {
    data: PresentTruthData | null | undefined
    isLoading: boolean
}

export function PresentTruthPanel({ data, isLoading }: Props) {
    if (isLoading || !data) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-24 bg-slate-800/30 rounded-lg"></div>
                <div className="h-32 bg-slate-800/30 rounded-lg"></div>
                <div className="h-20 bg-slate-800/30 rounded-lg"></div>
            </div>
        )
    }

    const loadColors = {
        high: 'text-red-400 bg-red-500/10 border-red-500/30',
        medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
        low: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
    }

    const strengthColors = {
        strong: 'border-neon-pink/50 bg-neon-pink/5',
        moderate: 'border-orange-500/50 bg-orange-500/5',
        weak: 'border-slate-600/50 bg-slate-700/5'
    }

    const gapIcons = {
        major: <XCircle className="w-5 h-5 text-red-400" />,
        minor: <AlertCircle className="w-5 h-5 text-yellow-400" />,
        aligned: <CheckCircle className="w-5 h-5 text-emerald-400" />
    }

    return (
        <div className="space-y-6 max-h-[900px] overflow-y-auto custom-scrollbar">
            {/* Current State */}
            <div className="p-4 rounded-lg bg-gradient-to-br from-neon-pink/10 to-transparent border border-neon-pink/20">
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                    <Zap className="w-5 h-5 text-neon-pink" />
                    Current State
                </h3>
                <div className="grid grid-cols-2 gap-3">
                    <div className="text-center p-3 rounded bg-slate-800/30 border border-slate-700/50">
                        <div className="text-2xl font-bold text-neon-pink">{data.currentState.activeProjects}</div>
                        <div className="text-xs text-slate-400 mt-1">Active Projects</div>
                    </div>
                    <div className="text-center p-3 rounded bg-slate-800/30 border border-slate-700/50">
                        <div className={`text-sm font-bold px-2 py-1 rounded border ${loadColors[data.currentState.cognitiveLoad]}`}>
                            {data.currentState.cognitiveLoad.toUpperCase()}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">Cognitive Load</div>
                    </div>
                </div>
                <div className="mt-3 p-3 rounded bg-slate-800/30 border border-slate-700/50">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-slate-400">Balance Score</span>
                        <span className="text-sm font-bold text-white">{data.currentState.balanceScore}/100</span>
                    </div>
                    <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-neon-pink to-neon-purple transition-all duration-500"
                            style={{ width: `${data.currentState.balanceScore}%` }}
                        ></div>
                    </div>
                </div>
                {data.currentState.focusQuality && (
                    <p className="mt-3 text-sm text-slate-300 italic">
                        Focus: {data.currentState.focusQuality}
                    </p>
                )}
            </div>

            {/* Health State */}
            {data.healthState && (
                <div className="p-4 rounded-lg bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20">
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <span className="text-xl">❤️</span> Health State
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                        {data.healthState.sleepQuality !== 'unknown' && (
                            <div className="text-center p-3 rounded bg-slate-800/30 border border-slate-700/50">
                                <div className={`text-sm font-bold px-2 py-1 rounded border ${
                                    data.healthState.sleepQuality === 'good' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' :
                                    data.healthState.sleepQuality === 'fair' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' :
                                    'text-red-400 bg-red-500/10 border-red-500/30'
                                }`}>
                                    {data.healthState.sleepQuality.toUpperCase()}
                                </div>
                                <div className="text-xs text-slate-400 mt-1">
                                    Sleep Quality {data.healthState.avgSleepHours ? `(${data.healthState.avgSleepHours}h)` : ''}
                                </div>
                            </div>
                        )}
                        {data.healthState.hrvQuality !== 'unknown' && (
                            <div className="text-center p-3 rounded bg-slate-800/30 border border-slate-700/50">
                                <div className={`text-sm font-bold px-2 py-1 rounded border ${
                                    data.healthState.hrvQuality === 'good' ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' :
                                    data.healthState.hrvQuality === 'fair' ? 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' :
                                    'text-red-400 bg-red-500/10 border-red-500/30'
                                }`}>
                                    {data.healthState.hrvQuality.toUpperCase()}
                                </div>
                                <div className="text-xs text-slate-400 mt-1">
                                    Recovery {data.healthState.hrvScore ? `(${data.healthState.hrvScore}ms)` : ''}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Connections */}
            {data.connections && data.connections.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <span className="text-xl">🔗</span> Hidden Connections
                    </h3>
                    <div className="space-y-2">
                        {data.connections.map((connection, idx) => (
                            <div
                                key={idx}
                                className={`p-4 rounded-xl bg-slate-800/30 border ${strengthColors[connection.strength]} transition-all`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-semibold text-white text-sm">{connection.type}</span>
                                    <span className="text-xs text-slate-400 capitalize">{connection.strength}</span>
                                </div>
                                <p className="text-xs text-slate-300">{connection.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Reality Checks */}
            {data.realityChecks && data.realityChecks.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <span className="text-xl">⚖️</span> Reality Checks
                    </h3>
                    <div className="space-y-3">
                        {data.realityChecks.map((check, idx) => (
                            <div
                                key={idx}
                                className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50"
                            >
                                <div className="flex items-start gap-3">
                                    <div className="flex-shrink-0 mt-0.5">{gapIcons[check.gap]}</div>
                                    <div className="flex-1 space-y-1">
                                        <div>
                                            <span className="text-xs text-slate-500">You think:</span>
                                            <p className="text-sm text-slate-300">{check.perception}</p>
                                        </div>
                                        <div>
                                            <span className="text-xs text-slate-500">Reality is:</span>
                                            <p className="text-sm text-white font-medium">{check.reality}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Current Momentum */}
            {data.currentMomentum && (
                <div className="p-4 rounded-lg bg-slate-800/20 border border-neon-pink/20">
                    <h3 className="text-base font-bold text-white mb-3">
                        Momentum
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                        {data.currentMomentum}
                    </p>
                </div>
            )}
        </div>
    )
}
