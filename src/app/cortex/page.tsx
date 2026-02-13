'use client'

import { useState, useEffect } from 'react'
import { Sparkles, Clock, Eye, TrendingUp, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { PastPatternsPanel } from '@/components/cortex/past-patterns-panel'
import { PresentTruthPanel } from '@/components/cortex/present-truth-panel'
import { PredictedFuturePanel } from '@/components/cortex/predicted-future-panel'

export default function CortexPage() {
    const [isAnalyzing, setIsAnalyzing] = useState(true)
    const [analysisData, setAnalysisData] = useState<any>(null)
    const [timeRange, setTimeRange] = useState(90)

    useEffect(() => {
        const fetchAnalysis = async () => {
            setIsAnalyzing(true)
            try {
                const response = await fetch(`/api/cortex/analyze?days=${timeRange}`)
                const data = await response.json()
                setAnalysisData(data)
            } catch (error) {
                console.error('Failed to fetch analysis:', error)
            } finally {
                setIsAnalyzing(false)
            }
        }

        fetchAnalysis()
    }, [timeRange])

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0a0f1f] via-[#0d1526] to-[#0a0f1f] text-slate-100">
            {/* Atmospheric Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-neon-cyan/5 rounded-full blur-3xl animate-pulse-slow"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-pink/3 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '3s' }}></div>
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-slate-800/50 bg-[#0a0f1f]/80 backdrop-blur-xl">
                <div className="max-w-[1800px] mx-auto px-6 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link
                            href="/dashboard"
                            className="p-2 hover:bg-slate-800/50 rounded-lg transition-colors group"
                        >
                            <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-neon-cyan transition-colors" />
                        </Link>
                        <div className="flex items-center gap-3">
                            <Sparkles className="w-8 h-8 text-neon-cyan" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }} />
                            <div>
                                <h1 className="font-display text-2xl font-bold text-white tracking-wider">
                                    The Cortex
                                </h1>
                                <p className="text-sm text-slate-400">Pattern Recognition Engine</p>
                            </div>
                        </div>
                    </div>

                    {/* Time Range Selector */}
                    <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-400">Analysis Period:</span>
                        <div className="flex gap-2">
                            {[30, 60, 90, 180].map(days => (
                                <button
                                    key={days}
                                    onClick={() => setTimeRange(days)}
                                    className={`px-4 py-2 rounded-lg font-medium transition-all ${timeRange === days
                                            ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 shadow-glow-primary'
                                            : 'bg-slate-800/30 text-slate-400 border border-slate-700/50 hover:border-neon-cyan/30 hover:text-neon-cyan/80'
                                        }`}
                                >
                                    {days}d
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content - Three Panel Triptych */}
            <main className="relative z-10 max-w-[1800px] mx-auto px-6 py-8">
                {isAnalyzing && !analysisData ? (
                    <div className="flex items-center justify-center min-h-[600px]">
                        <div className="text-center space-y-4">
                            <div className="relative w-20 h-20 mx-auto">
                                <div className="absolute inset-0 border-4 border-neon-cyan/20 rounded-full"></div>
                                <div className="absolute inset-0 border-4 border-transparent border-t-neon-cyan rounded-full animate-spin"></div>
                            </div>
                            <p className="text-slate-400 text-lg">Analyzing your patterns...</p>
                            <p className="text-slate-500 text-sm">Reading {timeRange} days of data</p>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Panel 1: Past Patterns */}
                        <div className="group relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-neon-cyan/10 to-transparent rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                            <div className="relative bg-[#10182c]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:border-neon-cyan/30 transition-all duration-300">
                                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
                                    <Clock className="w-6 h-6 text-neon-cyan" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                                    <div>
                                        <h2 className="font-display text-xl font-bold text-white">Past Patterns</h2>
                                        <p className="text-sm text-slate-400">How did you get here?</p>
                                    </div>
                                </div>
                                <PastPatternsPanel data={analysisData?.pastPatterns} isLoading={isAnalyzing} />
                            </div>
                        </div>

                        {/* Panel 2: Present Truth */}
                        <div className="group relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-neon-pink/10 to-transparent rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                            <div className="relative bg-[#10182c]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:border-neon-pink/30 transition-all duration-300">
                                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
                                    <Eye className="w-6 h-6 text-neon-pink" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                                    <div>
                                        <h2 className="font-display text-xl font-bold text-white">Present Truth</h2>
                                        <p className="text-sm text-slate-400">What's actually happening?</p>
                                    </div>
                                </div>
                                <PresentTruthPanel data={analysisData?.presentTruth} isLoading={isAnalyzing} />
                            </div>
                        </div>

                        {/* Panel 3: Predicted Future */}
                        <div className="group relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-neon-purple/10 to-transparent rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                            <div className="relative bg-[#10182c]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:border-neon-purple/30 transition-all duration-300">
                                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-700/50">
                                    <TrendingUp className="w-6 h-6 text-neon-purple" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                                    <div>
                                        <h2 className="font-display text-xl font-bold text-white">Predicted Future</h2>
                                        <p className="text-sm text-slate-400">Where are you going?</p>
                                    </div>
                                </div>
                                <PredictedFuturePanel data={analysisData?.predictedFuture} isLoading={isAnalyzing} />
                            </div>
                        </div>
                    </div>
                )}

                {/* Insights Summary */}
                {analysisData && (
                    <div className="mt-8 relative group">
                        <div className="absolute inset-0 bg-gradient-to-r from-neon-cyan/5 via-neon-pink/5 to-neon-purple/5 rounded-2xl blur-xl"></div>
                        <div className="relative bg-[#10182c]/60 backdrop-blur-xl border border-slate-700/30 rounded-2xl p-6">
                            <h3 className="font-display text-lg font-bold text-white mb-4">Key Synthesis</h3>
                            <p className="text-slate-300 leading-relaxed">
                                {analysisData?.synthesis || "Analyzing patterns to reveal deeper insights about your work rhythm, focus areas, and trajectory..."}
                            </p>
                        </div>
                    </div>
                )}
            </main>

            {/* Philosophy Footer */}
            <footer className="relative z-10 border-t border-slate-800/50 mt-16">
                <div className="max-w-[1800px] mx-auto px-6 py-8 text-center">
                    <p className="text-slate-500 italic text-sm">
                        "The Cortex is not a life coach. It's a mirror showing you what you are."
                    </p>
                    <p className="text-slate-600 text-xs mt-2">
                        Self-knowledge, not judgment.
                    </p>
                </div>
            </footer>
        </div>
    )
}
