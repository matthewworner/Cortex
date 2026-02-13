'use client'

import { TrendingUp, AlertTriangle, Target, Lightbulb, Brain, Calendar, BarChart3 } from 'lucide-react'

interface LikelyOutcome {
    outcome: string
    probability: number
    timeframe: string
    reasoning: string
}

interface Intervention {
    priority: 'high' | 'medium' | 'low'
    suggestion: string
    rationale: string
}

interface OutcomePrediction {
    project: string
    completionProbability: number
    expectedCompletionDate: string
    riskLevel: 'low' | 'medium' | 'high'
    confidence: number
    factors: string[]
}

interface TrajectoryPrediction {
    timeframe: '3months' | '6months'
    overallCompletionRate: number
    burnoutProbability: number
    newProjectRate: number
    productivityTrend: 'increasing' | 'stable' | 'decreasing'
    recommendations: string[]
}

interface PredictedFutureData {
    likelyOutcomes: LikelyOutcome[]
    riskFactors: string[]
    interventions: Intervention[]
    summary: string
    // New ML-enhanced predictions
    outcomePredictions?: OutcomePrediction[]
    trajectory3Month?: TrajectoryPrediction
    trajectory6Month?: TrajectoryPrediction
}

interface Props {
    data: PredictedFutureData | null | undefined
    isLoading: boolean
}

export function PredictedFuturePanel({ data, isLoading }: Props) {
    if (isLoading || !data) {
        return (
            <div className="space-y-4 animate-pulse">
                <div className="h-24 bg-slate-800/30 rounded-lg"></div>
                <div className="h-32 bg-slate-800/30 rounded-lg"></div>
                <div className="h-20 bg-slate-800/30 rounded-lg"></div>
            </div>
        )
    }

    const priorityConfig = {
        high: { emoji: '🔴', color: 'red', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30' },
        medium: { emoji: '🟡', color: 'yellow', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/30' },
        low: { emoji: '🟢', color: 'emerald', bgColor: 'bg-emerald-500/10', borderColor: 'border-emerald-500/30' }
    }

    return (
        <div className="space-y-6 max-h-[900px] overflow-y-auto custom-scrollbar">
            {/* Likely Outcomes */}
            <div>
                <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-neon-purple" />
                    Likely Outcomes
                </h3>
                <div className="space-y-3">
                    {data.likelyOutcomes.map((prediction, idx) => {
                        const probability = Math.round(prediction.probability * 100)
                        const isHighProb = probability >= 70

                        return (
                            <div
                                key={idx}
                                className={`p-4 rounded-xl border transition-all ${isHighProb
                                    ? 'bg-neon-purple/10 border-neon-purple/40'
                                    : 'bg-slate-800/20 border-slate-700/40'
                                    }`}
                            >
                                <div className="flex items-start gap-3 mb-2">
                                    <div className="flex-shrink-0 mt-1">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isHighProb ? 'bg-neon-purple/20 border-2 border-neon-purple/50' : 'bg-slate-700/30 border border-slate-600'
                                            }`}>
                                            <span className="text-lg font-bold text-white">{probability}%</span>
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-semibold text-white mb-1">{prediction.outcome}</h4>
                                        <p className="text-xs text-slate-400 mb-2">
                                            <span className="text-neon-purple">⏱</span> {prediction.timeframe}
                                        </p>
                                        <p className="text-sm text-slate-300 leading-relaxed">
                                            {prediction.reasoning}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Risk Factors */}
            {data.riskFactors && data.riskFactors.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-orange-400" />
                        Risk Factors
                    </h3>
                    <div className="space-y-2">
                        {data.riskFactors.map((risk, idx) => (
                            <div
                                key={idx}
                                className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 flex items-start gap-3"
                            >
                                <span className="text-orange-400 flex-shrink-0 mt-0.5">⚠️</span>
                                <p className="text-sm text-slate-300 flex-1">{risk}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Interventions */}
            {data.interventions && data.interventions.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <Target className="w-5 h-5 text-emerald-400" />
                        Recommended Interventions
                    </h3>
                    <div className="space-y-3">
                        {data.interventions.map((intervention, idx) => {
                            const config = priorityConfig[intervention.priority]

                            return (
                                <div
                                    key={idx}
                                    className={`group p-4 rounded-lg border ${config.bgColor} ${config.borderColor} hover:border-opacity-60 transition-all`}
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-xl flex-shrink-0 group-hover:scale-125 transition-transform">
                                            {config.emoji}
                                        </span>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <h4 className="font-semibold text-white text-sm">{intervention.suggestion}</h4>
                                                <span className={`text-xs px-2 py-0.5 rounded ${config.bgColor} text-${config.color}-400 border ${config.borderColor} uppercase tracking-wider`}>
                                                    {intervention.priority}
                                                </span>
                                            </div>
                                            <p className="text-xs text-slate-400">
                                                <span className="text-slate-500">Rationale:</span> {intervention.rationale}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* ML Outcome Predictions */}
            {data.outcomePredictions && data.outcomePredictions.length > 0 && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <Brain className="w-5 h-5 text-blue-400" />
                        ML Project Predictions
                    </h3>
                    <div className="space-y-3">
                        {data.outcomePredictions.map((prediction, idx) => {
                            const completionPercent = Math.round(prediction.completionProbability * 100)
                            const riskColors = {
                                low: 'text-green-400 bg-green-500/10 border-green-500/30',
                                medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
                                high: 'text-red-400 bg-red-500/10 border-red-500/30'
                            }

                            return (
                                <div
                                    key={idx}
                                    className="p-4 rounded-xl bg-slate-800/20 border border-slate-700/40"
                                >
                                    <div className="flex items-start gap-3 mb-3">
                                        <div className="flex-shrink-0">
                                            <div className="w-12 h-12 rounded-full bg-blue-500/20 border-2 border-blue-500/50 flex items-center justify-center">
                                                <span className="text-sm font-bold text-blue-400">{completionPercent}%</span>
                                            </div>
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-white mb-1">{prediction.project}</h4>
                                            <div className="flex items-center gap-3 text-xs text-slate-400 mb-2">
                                                <span>📅 {new Date(prediction.expectedCompletionDate).toLocaleDateString()}</span>
                                                <span className={`px-2 py-0.5 rounded border ${riskColors[prediction.riskLevel]}`}>
                                                    {prediction.riskLevel.toUpperCase()} RISK
                                                </span>
                                                <span>🎯 {(prediction.confidence * 100).toFixed(0)}% confidence</span>
                                            </div>
                                            <div className="text-xs text-slate-500">
                                                Key factors: {prediction.factors.join(' • ')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Trajectory Predictions */}
            {(data.trajectory3Month || data.trajectory6Month) && (
                <div>
                    <h3 className="text-base font-bold text-white mb-4 flex items-center gap-3">
                        <BarChart3 className="w-5 h-5 text-purple-400" />
                        Long-term Trajectory
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.trajectory3Month && (
                            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
                                <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-purple-400" />
                                    3-Month Outlook
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Completion Rate:</span>
                                        <span className="text-white">{(data.trajectory3Month.overallCompletionRate * 100).toFixed(0)}%</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Burnout Risk:</span>
                                        <span className={data.trajectory3Month.burnoutProbability > 0.5 ? 'text-red-400' : 'text-green-400'}>
                                            {(data.trajectory3Month.burnoutProbability * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Productivity:</span>
                                        <span className={`capitalize ${
                                            data.trajectory3Month.productivityTrend === 'increasing' ? 'text-green-400' :
                                            data.trajectory3Month.productivityTrend === 'decreasing' ? 'text-red-400' :
                                            'text-yellow-400'
                                        }`}>
                                            {data.trajectory3Month.productivityTrend}
                                        </span>
                                    </div>
                                    {data.trajectory3Month.recommendations.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-slate-700/50">
                                            <div className="text-xs text-slate-500 mb-1">Recommendations:</div>
                                            <ul className="text-xs text-slate-400 space-y-1">
                                                {data.trajectory3Month.recommendations.slice(0, 2).map((rec, idx) => (
                                                    <li key={idx}>• {rec}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {data.trajectory6Month && (
                            <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
                                <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-purple-400" />
                                    6-Month Outlook
                                </h4>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Completion Rate:</span>
                                        <span className="text-white">{(data.trajectory6Month.overallCompletionRate * 100).toFixed(0)}%</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Burnout Risk:</span>
                                        <span className={data.trajectory6Month.burnoutProbability > 0.5 ? 'text-red-400' : 'text-green-400'}>
                                            {(data.trajectory6Month.burnoutProbability * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Productivity:</span>
                                        <span className={`capitalize ${
                                            data.trajectory6Month.productivityTrend === 'increasing' ? 'text-green-400' :
                                            data.trajectory6Month.productivityTrend === 'decreasing' ? 'text-red-400' :
                                            'text-yellow-400'
                                        }`}>
                                            {data.trajectory6Month.productivityTrend}
                                        </span>
                                    </div>
                                    {data.trajectory6Month.recommendations.length > 0 && (
                                        <div className="mt-3 pt-3 border-t border-slate-700/50">
                                            <div className="text-xs text-slate-500 mb-1">Recommendations:</div>
                                            <ul className="text-xs text-slate-400 space-y-1">
                                                {data.trajectory6Month.recommendations.slice(0, 2).map((rec, idx) => (
                                                    <li key={idx}>• {rec}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Summary */}
            {data.summary && (
                <div className="p-4 rounded-lg bg-gradient-to-br from-neon-purple/10 to-transparent border border-neon-purple/30">
                    <h3 className="text-base font-bold text-white mb-3 flex items-center gap-3">
                        <Lightbulb className="w-5 h-5 text-neon-purple" />
                        Most Likely Path
                    </h3>
                    <p className="text-sm text-slate-200 leading-relaxed font-medium">
                        {data.summary}
                    </p>
                </div>
            )}
        </div>
    )
}
