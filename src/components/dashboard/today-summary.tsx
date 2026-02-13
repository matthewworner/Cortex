'use client'

import { useEffect, useState } from 'react'
import { Calendar, CheckSquare, Activity, TrendingUp } from 'lucide-react'
import Link from 'next/link'

interface TodaySummary {
    reminders: number
    events: number
    timelineEvents: number
}

export function TodaySummary() {
    const [summary, setSummary] = useState<TodaySummary | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchSummary()
        // Refresh every 5 minutes
        const interval = setInterval(fetchSummary, 5 * 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    const fetchSummary = async () => {
        try {
            const [reminders, calendar, timeline] = await Promise.all([
                fetch('/api/reminders?action=today').then(r => r.json()),
                fetch('/api/calendar?action=today').then(r => r.json()),
                fetch('/api/unified/timeline?action=today').then(r => r.json())
            ])

            setSummary({
                reminders: reminders.count || 0,
                events: calendar.count || 0,
                timelineEvents: timeline.count || 0
            })
        } catch (error) {
            console.error('Error fetching summary:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="bg-[#10182c] border border-[#2c3b5a] rounded-xl p-6 shadow-lg">
                <div className="animate-pulse">
                    <div className="h-6 bg-white/10 rounded w-32 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-12 bg-white/5 rounded"></div>
                        <div className="h-12 bg-white/5 rounded"></div>
                        <div className="h-12 bg-white/5 rounded"></div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="bg-[#10182c] border border-[#2c3b5a] rounded-xl p-6 shadow-lg hover:border-[#3c4b6a] transition-all">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-neon-cyan" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                Today's Summary
            </h3>

            <div className="space-y-4">
                {/* Reminders */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-neon-cyan/10 to-transparent border border-neon-cyan/20 hover:border-neon-cyan/40 transition-all">
                    <div className="flex items-center gap-3">
                        <CheckSquare className="w-5 h-5 text-neon-cyan" style={{ filter: 'drop-shadow(0 0 4px currentColor)' }} />
                        <span className="text-white/80">Reminders Due</span>
                    </div>
                    <span className="text-2xl font-bold text-neon-cyan" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}>
                        {summary?.reminders || 0}
                    </span>
                </div>

                {/* Calendar */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-neon-pink/10 to-transparent border border-neon-pink/20 hover:border-neon-pink/40 transition-all">
                    <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-neon-pink" style={{ filter: 'drop-shadow(0 0 4px currentColor)' }} />
                        <span className="text-white/80">Calendar Events</span>
                    </div>
                    <span className="text-2xl font-bold text-neon-pink" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}>
                        {summary?.events || 0}
                    </span>
                </div>

                {/* Total Activity */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-neon-purple/10 to-transparent border border-neon-purple/20 hover:border-neon-purple/40 transition-all">
                    <div className="flex items-center gap-3">
                        <TrendingUp className="w-5 h-5 text-neon-purple" style={{ filter: 'drop-shadow(0 0 4px currentColor)' }} />
                        <span className="text-white/80">Total Activity</span>
                    </div>
                    <span className="text-2xl font-bold text-neon-purple" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }}>
                        {summary?.timelineEvents || 0}
                    </span>
                </div>
            </div>

            {/* View Timeline Link */}
            <Link
                href="/timeline"
                className="mt-4 block text-center py-2.5 px-4 rounded-lg bg-gradient-to-r from-neon-cyan/20 to-neon-pink/20 border border-neon-cyan/40 hover:border-neon-cyan/60 transition-all text-white/80 hover:text-white group"
            >
                <span className="flex items-center justify-center gap-2">
                    View Full Timeline
                    <Activity className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
            </Link>
        </div>
    )
}
