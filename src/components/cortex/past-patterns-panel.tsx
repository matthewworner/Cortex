'use client'

import { Activity, TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react'

interface Project {
    project: string
    projectType?: string
    cognitiveLoad?: string
    fileCount: number
    filesPerDay?: number
    firstActivity: string
    lastActivity: string
    daysSinceLastActivity: number
    currentState: 'active' | 'declining' | 'dormant' | 'abandoned'
}

interface TimelineEvent {
    date: string
    description: string
    significance: 'high' | 'medium' | 'low'
}

interface RecurringPattern {
    name: string
    description: string
    confidence: number
    occurrences: number
}

interface PastPatternsData {
    projectActivity: Project[]
    timeline: TimelineEvent[]
    recurringPatterns: RecurringPattern[]
    insights: string[]
}

interface Props {
    data: PastPatternsData | null | undefined
    isLoading: boolean
}

export function PastPatternsPanel({ data, isLoading }: Props) {
    if (isLoading || !data) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-20 bg-slate-800/30 rounded-lg"></div>
                <div className="h-20 bg-slate-800/30 rounded-lg"></div>
                <div className="h-20 bg-slate-800/30 rounded-lg"></div>
            </div>
        )
    }

    const stateConfig = {
        active: { emoji: '🟢', color: 'emerald', label: 'ACTIVE' },
        declining: { emoji: '🟡', color: 'yellow', label: 'DECLINING' },
        dormant: { emoji: '🟠', color: 'orange', label: 'DORMANT' },
        abandoned: { emoji: '🔴', color: 'red', label: 'ABANDONED' }
    }

    return (
        <div className="space-y-6 max-h-[900px] overflow-y-auto custom-scrollbar">
            {/* Project Activity */}
            <div>
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                    <Activity className="w-5 h-5 text-neon-cyan" />
                    Project Activity
                </h3>
                <div className="space-y-3">
                    {data.projectActivity.slice(0, 6).map((project, idx) => {
                        const config = stateConfig[project.currentState]
                        return (
                            <div
                                key={idx}
                                className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:border-neon-cyan/30 hover:bg-slate-800/40 transition-all duration-200"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg">{config.emoji}</span>
                                        <span className="text-sm font-semibold text-white">{project.project}</span>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded bg-${config.color}-500/20 text-${config.color}-400 border border-${config.color}-500/30`}>
                                        {config.label}
                                    </span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                                    <div>
                                        <span className="text-slate-500">Type:</span> {project.projectType || 'unknown'}
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Load:</span> {project.cognitiveLoad || 'unknown'}
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Files:</span> {project.fileCount} ({project.filesPerDay?.toFixed(1) || '?'}/day)
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Last:</span> {project.daysSinceLastActivity}d ago
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Timeline */}
            <div>
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-neon-cyan" />
                    Timeline
                </h3>
                <div className="space-y-2">
                    {data.timeline.slice(-8).map((event, idx) => {
                        const emoji = event.significance === 'high' ? '⚡' : event.significance === 'medium' ? '📍' : '·'
                        return (
                            <div key={idx} className="flex items-start gap-3 text-sm group">
                                <span className="text-lg flex-shrink-0 group-hover:scale-125 transition-transform">{emoji}</span>
                                <div className="flex-1">
                                    <span className="text-slate-500">{new Date(event.date).toLocaleDateString()}:</span>
                                    <span className="text-slate-300 ml-2">{event.description}</span>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Recurring Patterns */}
            {data.recurringPatterns && data.recurringPatterns.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <span className="text-xl">🔄</span> Recurring Patterns
                    </h3>
                    <div className="space-y-3">
                        {data.recurringPatterns.map((pattern, idx) => (
                            <div
                                key={idx}
                                className="p-4 rounded-xl bg-neon-cyan/5 border border-neon-cyan/20"
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-semibold text-white">{pattern.name}</span>
                                    <span className="text-xs text-neon-cyan">
                                        {Math.round(pattern.confidence * 100)}% confidence
                                    </span>
                                </div>
                                <p className="text-sm text-slate-300 mb-1">{pattern.description}</p>
                                <p className="text-xs text-slate-500">Occurrences: {pattern.occurrences}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Insights */}
            {data.insights && data.insights.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <span className="text-xl">💡</span> Key Insights
                    </h3>
                    <div className="space-y-2">
                        {data.insights.map((insight, idx) => (
                            <p key={idx} className="text-sm text-slate-300 leading-relaxed pl-4 border-l-2 border-neon-cyan/30">
                                {insight}
                            </p>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
