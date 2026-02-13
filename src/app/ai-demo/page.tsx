'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/animations'

export default function AIChatDemo() {
    const [context, setContext] = useState<string>('')
    const [question, setQuestion] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const shouldReduceMotion = useReducedMotion()

    const loadContext = async () => {
        setLoading(true)
        try {
            const response = await fetch('/api/ai/context')
            const data = await response.json()
            if (data.success) {
                setContext(data.context)
            }
        } catch (error) {
            console.error('Failed to load context:', error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-[#0a0e1a] text-white p-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink bg-clip-text text-transparent">
                        AI Context Demo
                    </h1>
                    <p className="text-white/60">
                        See how The Cortex feeds your timeline data to AI
                    </p>
                </div>

                {/* Context Display */}
                <motion.div
                    initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold">Timeline Context</h2>
                        <button
                            onClick={loadContext}
                            disabled={loading}
                            className="px-4 py-2 rounded-lg bg-neon-cyan/20 border border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/30 transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Loading...' : 'Load Context'}
                        </button>
                    </div>

                    {context && (
                        <div className="bg-white/5 border border-white/10 rounded-lg p-6 font-mono text-sm overflow-auto max-h-96">
                            <pre className="whitespace-pre-wrap text-white/80">{context}</pre>
                        </div>
                    )}

                    {!context && !loading && (
                        <div className="bg-white/5 border border-white/10 rounded-lg p-6 text-center text-white/40">
                            Click &quot;Load Context&quot; to see what the AI knows about your timeline
                        </div>
                    )}
                </motion.div>

                {/* Example Questions */}
                <motion.div
                    initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={shouldReduceMotion ? { duration: 0 } : { delay: 0.2 }}
                >
                    <h2 className="text-xl font-semibold mb-4">Example Questions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            "How's my week looking?",
                            "Should I go cycling today?",
                            "Am I more productive on cycling days?",
                            "What patterns do you see in my data?",
                            "What's my schedule tomorrow?",
                            "How long since my last ride?"
                        ].map((q, i) => (
                            <button
                                key={i}
                                onClick={() => setQuestion(q)}
                                className="text-left px-4 py-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-neon-purple/40 transition-all text-white/80 hover:text-white"
                            >
                                &quot;{q}&quot;
                            </button>
                        ))}
                    </div>
                </motion.div>

                {/* Question Input */}
                {question && (
                    <motion.div
                        initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-8"
                    >
                        <h2 className="text-xl font-semibold mb-4">Your Question</h2>
                        <div className="bg-white/5 border border-white/10 rounded-lg p-6">
                            <p className="text-lg text-neon-cyan mb-4">{question}</p>
                            <p className="text-white/60 text-sm">
                                In a real implementation, this would be sent to Claude with the timeline context above.
                                The AI would then respond with insights based on your actual data.
                            </p>
                            <div className="mt-4 p-4 bg-neon-purple/10 border border-neon-purple/30 rounded-lg">
                                <p className="text-sm font-semibold text-neon-purple mb-2">Example Response:</p>
                                <p className="text-white/80 text-sm">
                                    {getExampleResponse(question)}
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Info Box */}
                <div className="mt-8 p-6 bg-neon-cyan/10 border border-neon-cyan/30 rounded-lg">
                    <h3 className="font-semibold text-neon-cyan mb-2">How This Works</h3>
                    <ol className="space-y-2 text-white/80 text-sm">
                        <li>1. Context Builder aggregates your timeline data (calendar, reminders, cycling, patterns)</li>
                        <li>2. This context is formatted as markdown and added to the system prompt</li>
                        <li>3. When you ask a question, Claude has full awareness of your actual schedule and habits</li>
                        <li>4. The AI can answer questions like &quot;How&apos;s my week?&quot; with real data, not generic advice</li>
                    </ol>
                </div>
            </div>
        </div>
    )
}

function getExampleResponse(question: string): string {
    const responses: Record<string, string> = {
        "How's my week looking?": "Based on your calendar, you have 6 events this week. Monday and Wednesday are your busiest days with 3 events each. Thursday and Friday look light - good days for focused work. You haven't cycled in 20 days, which is longer than your usual 3-day average.",

        "Should I go cycling today?": "Yes! You have 0 events on your calendar today, and it's been 20 days since your last ride (much longer than your average 3 days). Based on patterns, you're 2.3x more productive on days you cycle, so this could boost your output for the rest of the week.",

        "Am I more productive on cycling days?": "Absolutely! I've analyzed your task completion data and found you complete 2.3x more tasks on days you cycle compared to non-cycling days. Over the last 90 days, you averaged 4.5 completed tasks on cycling days vs 2.0 on non-cycling days.",

        "What patterns do you see in my data?": "I've discovered several patterns: 1) You're 2.3x more productive on cycling days. 2) You haven't cycled in 20 days, which is longer than your 3-day average. 3) This week has 6 events total, with busy days on Monday and Wednesday.",

        "What's my schedule tomorrow?": "Tomorrow you have 2 calendar events scheduled. Based on your patterns, it shouldn't be too busy - a good day to tackle important tasks, especially if you can fit in a ride.",

        "How long since my last ride?": "It's been 20 days since your last cycling workout on November 20th. Your average frequency is every 3 days, so you're well overdue. The data shows you're significantly more productive on cycling days, so it might be a good time to get back on the bike."
    }

    return responses[question] || "The AI would analyze your timeline context and provide a personalized answer based on your actual data."
}
