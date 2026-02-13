'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '@/lib/animations'

interface TimelineEvent {
    id: string
    timestamp: Date
    source: 'reminders' | 'calendar' | 'health' | 'bear' | 'files'
    type: string
    title: string
    description?: string
    metadata?: Record<string, any>
    icon?: string
    color?: string
}

interface UnifiedTimelineProps {
    days?: number
    sources?: string[]
    limit?: number
}

export default function UnifiedTimeline({
    days = 7,
    sources,
    limit = 100
}: UnifiedTimelineProps) {
    const [events, setEvents] = useState<TimelineEvent[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [selectedSource, setSelectedSource] = useState<string>('all')
    const [view, setView] = useState<'today' | 'week' | 'timeline'>('today')
    const shouldReduceMotion = useReducedMotion()

    useEffect(() => {
        fetchTimeline()
    }, [view, selectedSource])

    const fetchTimeline = async () => {
        setLoading(true)
        setError(null)

        try {
            const sourcesParam = selectedSource !== 'all' ? `&sources=${selectedSource}` : ''
            const url = `/api/unified/timeline?action=${view}${sourcesParam}&limit=${limit}`

            const response = await fetch(url)
            const data = await response.json()

            if (data.success) {
                // Convert timestamp strings to Date objects
                const eventsWithDates = data.data.map((event: any) => ({
                    ...event,
                    timestamp: new Date(event.timestamp)
                }))
                setEvents(eventsWithDates)
            } else {
                setError(data.error || 'Failed to load timeline')
            }
        } catch (err) {
            setError('Failed to fetch timeline')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const groupEventsByDate = (events: TimelineEvent[]) => {
        const groups: Record<string, TimelineEvent[]> = {}

        events.forEach(event => {
            const dateKey = event.timestamp.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })

            if (!groups[dateKey]) {
                groups[dateKey] = []
            }
            groups[dateKey].push(event)
        })

        return groups
    }

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        })
    }

    const getSourceColor = (source: string) => {
        const colors: Record<string, string> = {
            reminders: '#00e5ff', // neon-cyan
            calendar: '#ff2e97',  // neon-pink
            health: '#a855f7',    // neon-purple
            bear: '#fbbf24',      // neon-yellow
            files: '#10b981'      // neon-green
        }
        return colors[source] || '#00e5ff'
    }

    const groupedEvents = groupEventsByDate(events)
    const dateKeys = Object.keys(groupedEvents)

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-neon-cyan animate-pulse">Loading timeline...</div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-neon-pink">{error}</div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Controls */}
            <div className="flex items-center justify-between gap-4 flex-wrap">
                {/* View Selector */}
                <div className="flex gap-2">
                    {(['today', 'week', 'timeline'] as const).map((v) => (
                        <button
                            key={v}
                            onClick={() => setView(v)}
                            className={`px-4 py-2 rounded border transition-all ${view === v
                                ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan'
                                : 'border-white/10 text-white/60 hover:border-white/30'
                                }`}
                        >
                            {v === 'timeline' ? 'Year' : v.charAt(0).toUpperCase() + v.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Source Filter */}
                <div className="flex gap-2">
                    {['all', 'reminders', 'calendar', 'health'].map((source) => (
                        <button
                            key={source}
                            onClick={() => setSelectedSource(source)}
                            className={`px-3 py-1.5 rounded text-sm border transition-all ${selectedSource === source
                                ? 'border-white/30 text-white'
                                : 'border-white/10 text-white/40 hover:border-white/20'
                                }`}
                            style={{
                                borderColor: selectedSource === source ? getSourceColor(source) : undefined,
                                color: selectedSource === source ? getSourceColor(source) : undefined
                            }}
                        >
                            {source.charAt(0).toUpperCase() + source.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Event Count */}
                <div className="text-white/60 text-sm">
                    {events.length} {events.length === 1 ? 'event' : 'events'}
                </div>
            </div>

            {/* Timeline */}
            {events.length === 0 ? (
                <div className="text-center py-12 text-white/40">
                    <div className="text-4xl mb-4">📭</div>
                    <div>No events found</div>
                    <div className="text-sm mt-2">Try exporting your Reminders and Calendar data</div>
                </div>
            ) : (
                <div className="space-y-8">
                    {dateKeys.map((dateKey, dateIndex) => (
                        <motion.div
                            key={dateKey}
                            initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={shouldReduceMotion ? { duration: 0 } : { delay: dateIndex * 0.1 }}
                        >
                            {/* Date Header */}
                            <div className="flex items-center gap-4 mb-4">
                                <div className="text-neon-cyan font-bold text-lg">
                                    {dateKey}
                                </div>
                                <div className="flex-1 h-px bg-gradient-to-r from-neon-cyan/30 to-transparent" />
                            </div>

                            {/* Events for this date */}
                            <div className="space-y-3 pl-4 border-l-2 border-white/10">
                                {groupedEvents[dateKey].map((event, eventIndex) => (
                                    <motion.div
                                        key={event.id}
                                        initial={shouldReduceMotion ? {} : { opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={shouldReduceMotion ? { duration: 0 } : { delay: dateIndex * 0.1 + eventIndex * 0.05 }}
                                        className="relative group"
                                    >
                                        {/* Timeline dot */}
                                        <div
                                            className="absolute -left-[21px] top-2 w-3 h-3 rounded-full border-2 transition-all group-hover:scale-150"
                                            style={{
                                                borderColor: event.color || getSourceColor(event.source),
                                                backgroundColor: 'rgba(0, 0, 0, 0.8)'
                                            }}
                                        />

                                        {/* Event Card - Glassmorphic */}
                                        <motion.div
                                            className="p-4 rounded-2xl border transition-all cursor-pointer"
                                            style={{
                                                borderColor: `${event.color || getSourceColor(event.source)}40`,
                                                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                                                backdropFilter: 'blur(12px) saturate(180%)',
                                                boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.37), inset 0 1px 0 0 rgba(255, 255, 255, 0.05)`
                                            }}
                                            whileHover={shouldReduceMotion ? {} : {
                                                scale: 1.02,
                                                y: -4,
                                                boxShadow: `0 12px 40px rgba(${event.source === 'health' ? '168, 85, 247' : event.source === 'calendar' ? '255, 46, 151' : '0, 229, 255'}, 0.3)`,
                                                borderColor: `${event.color || getSourceColor(event.source)}80`
                                            }}
                                            transition={{ duration: 0.2 }}
                                        >
                                            <div className="flex items-start gap-3">
                                                {/* Icon */}
                                                <div className="text-2xl flex-shrink-0">
                                                    {event.icon || '📌'}
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <span className="text-white/40 text-sm font-mono">
                                                            {formatTime(event.timestamp)}
                                                        </span>
                                                        <span
                                                            className="text-xs px-2 py-0.5 rounded"
                                                            style={{
                                                                backgroundColor: `${event.color || getSourceColor(event.source)}20`,
                                                                color: event.color || getSourceColor(event.source)
                                                            }}
                                                        >
                                                            {event.source}
                                                        </span>
                                                    </div>

                                                    <div className="text-white font-medium mb-1">
                                                        {event.title}
                                                    </div>

                                                    {event.description && (
                                                        <div className="text-white/60 text-sm">
                                                            {event.description}
                                                        </div>
                                                    )}

                                                    {/* Metadata */}
                                                    {event.metadata && Object.keys(event.metadata).length > 0 && (
                                                        <div className="mt-2 flex flex-wrap gap-2">
                                                            {Object.entries(event.metadata).map(([key, value]) => {
                                                                if (typeof value === 'object' || key === 'reminderId') return null
                                                                return (
                                                                    <span
                                                                        key={key}
                                                                        className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded"
                                                                    >
                                                                        {key}: {String(value)}
                                                                    </span>
                                                                )
                                                            })}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </motion.div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}
