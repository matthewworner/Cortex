import { remindersShortcutAdapter } from './apple-reminders-shortcut-adapter'
import { calendarAdapter } from './apple-calendar-adapter'
import { healthParser } from './apple-health-parser'

export interface TimelineEvent {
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

export interface TimelineQuery {
    startDate?: Date
    endDate?: Date
    sources?: string[]
    limit?: number
    offset?: number
}

export class UnifiedTimeline {
    /**
     * Get merged timeline from all sources
     */
    async getTimeline(query: TimelineQuery = {}): Promise<TimelineEvent[]> {
        const events: TimelineEvent[] = []

        // Set default date range (current calendar year)
        const now = new Date()
        const startDate = query.startDate || new Date(now.getFullYear(), 0, 1) // Jan 1 of current year
        const endDate = query.endDate || new Date(now.getFullYear(), 11, 31, 23, 59, 59) // Dec 31 of current year

        // Collect events from all sources
        if (!query.sources || query.sources.includes('reminders')) {
            events.push(...this.getRemindersEvents(startDate, endDate))
        }

        if (!query.sources || query.sources.includes('calendar')) {
            events.push(...this.getCalendarEvents(startDate, endDate))
        }

        if (!query.sources || query.sources.includes('health')) {
            events.push(...await this.getHealthEvents(startDate, endDate))
        }

        // Sort chronologically (newest first)
        events.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())

        // Apply pagination
        const offset = query.offset || 0
        const limit = query.limit || 100

        return events.slice(offset, offset + limit)
    }

    /**
     * Get timeline for a specific day
     */
    async getToday(): Promise<TimelineEvent[]> {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        return this.getTimeline({
            startDate: today,
            endDate: tomorrow
        })
    }

    /**
     * Get timeline for current week
     */
    async getThisWeek(): Promise<TimelineEvent[]> {
        const now = new Date()
        const startOfWeek = new Date(now)
        startOfWeek.setDate(now.getDate() - now.getDay()) // Sunday
        startOfWeek.setHours(0, 0, 0, 0)

        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 7)

        return this.getTimeline({
            startDate: startOfWeek,
            endDate: endOfWeek
        })
    }

    /**
     * Extract reminder events
     */
    private getRemindersEvents(startDate: Date, endDate: Date): TimelineEvent[] {
        const events: TimelineEvent[] = []
        const reminders = remindersShortcutAdapter.getAllReminders({ includeCompleted: true })

        for (const reminder of reminders) {
            // Completion events
            if (reminder.completionDate) {
                const completionDate = new Date(reminder.completionDate)
                if (completionDate >= startDate && completionDate <= endDate) {
                    events.push({
                        id: `reminder-complete-${reminder.id}`,
                        timestamp: completionDate,
                        source: 'reminders',
                        type: 'completion',
                        title: reminder.title,
                        description: `Completed: ${reminder.title}`,
                        metadata: {
                            list: reminder.list,
                            reminderId: reminder.id
                        },
                        icon: '✅',
                        color: '#00e5ff' // neon-cyan
                    })
                }
            }

            // Due date events
            if (reminder.dueDate && reminder.dueDate !== 'missing value' && !reminder.completed) {
                const dueDate = new Date(reminder.dueDate)
                if (dueDate >= startDate && dueDate <= endDate) {
                    events.push({
                        id: `reminder-due-${reminder.id}`,
                        timestamp: dueDate,
                        source: 'reminders',
                        type: 'due',
                        title: reminder.title,
                        description: `Due: ${reminder.title}`,
                        metadata: {
                            list: reminder.list,
                            reminderId: reminder.id,
                            priority: reminder.priority || 0
                        },
                        icon: '📋',
                        color: '#00e5ff' // neon-cyan
                    })
                }
            }
        }

        return events
    }

    /**
     * Extract calendar events
     */
    private getCalendarEvents(startDate: Date, endDate: Date): TimelineEvent[] {
        const events: TimelineEvent[] = []
        const calendarEvents = calendarAdapter.getEventsByDateRange(startDate, endDate)

        for (const event of calendarEvents) {
            events.push({
                id: `calendar-${event.title}-${event.startDate.getTime()}`,
                timestamp: event.startDate,
                source: 'calendar',
                type: event.allDay ? 'all-day-event' : 'event',
                title: event.title,
                description: event.description || `${event.title} (${event.calendar})`,
                metadata: {
                    calendar: event.calendar,
                    location: event.location,
                    endDate: event.endDate,
                    allDay: event.allDay
                },
                icon: event.allDay ? '📅' : '🗓️',
                color: '#ff2e97' // neon-pink
            })
        }

        return events
    }

    /**
     * Extract health events (workouts, sleep, vitals, activity)
     */
    private async getHealthEvents(startDate: Date, endDate: Date): Promise<TimelineEvent[]> {
        const events: TimelineEvent[] = []

        // Use full health parser for comprehensive data
        if (!healthParser.isAvailable()) {
            return events
        }

        // Limit range for performance
        const healthData = await healthParser.parseExport({ minDate: startDate })
        if (!healthData) return events

        // Workouts
        const workouts = healthData.workouts.filter(w =>
            w.date >= startDate && w.date <= endDate
        )

        for (const workout of workouts) {
            const duration = `${Math.round(workout.duration)}min`
            const distance = workout.distance ? ` ${workout.distance.toFixed(1)}km` : ''
            const calories = workout.calories ? ` ${Math.round(workout.calories)}kcal` : ''

            events.push({
                id: `workout-${workout.startDate.getTime()}`,
                timestamp: workout.startDate,
                source: 'health',
                type: 'workout',
                title: `🚴 ${workout.type}`,
                description: `${workout.type}: ${duration}${distance}${calories}`,
                metadata: {
                    duration: Math.round(workout.duration),
                    distance: workout.distance,
                    calories: workout.calories,
                    type: workout.type,
                    endDate: workout.endDate
                },
                icon: '🚴',
                color: '#a855f7' // neon-purple
            })
        }

        // Sleep events
        const sleepEvents = healthData.sleepData.filter(s =>
            s.date >= startDate && s.date <= endDate
        )

        for (const sleep of sleepEvents) {
            const duration = `${sleep.duration.toFixed(1)}h`
            const quality = sleep.quality ? ` (${sleep.quality})` : ''

            events.push({
                id: `sleep-${sleep.startDate.getTime()}`,
                timestamp: sleep.startDate,
                source: 'health',
                type: 'sleep',
                title: `😴 Sleep`,
                description: `Sleep: ${duration}${quality}`,
                metadata: {
                    duration: sleep.duration,
                    quality: sleep.quality,
                    startDate: sleep.startDate,
                    endDate: sleep.endDate
                },
                icon: '😴',
                color: '#06b6d4' // cyan
            })
        }

        // Key vitals (daily summaries for major metrics)
        this.addVitalEvents(events, healthData, startDate, endDate)

        // Activity metrics (steps, active energy)
        this.addActivityEvents(events, healthData, startDate, endDate)

        return events
    }

    /**
     * Add vital sign events (heart rate, blood pressure, etc.)
     */
    private addVitalEvents(events: TimelineEvent[], healthData: any, startDate: Date, endDate: Date) {
        const vitals = [
            { data: healthData.restingHeartRate, name: 'Resting HR', unit: 'bpm', icon: '❤️', color: '#ef4444' },
            { data: healthData.heartRateVariability, name: 'HRV', unit: 'ms', icon: '💓', color: '#f97316' },
            { data: healthData.bloodPressure.systolic, name: 'Systolic BP', unit: 'mmHg', icon: '🩸', color: '#dc2626' },
            { data: healthData.bodyTemperature, name: 'Body Temp', unit: '°C', icon: '🌡️', color: '#ea580c' },
            { data: healthData.bloodGlucose, name: 'Blood Glucose', unit: 'mg/dL', icon: '🩸', color: '#b91c1c' }
        ]

        for (const vital of vitals) {
            // Group by day and take latest reading
            const dailyReadings = this.groupByDay(vital.data.filter((d: any) => d.date >= startDate && d.date <= endDate))

            for (const [dateStr, readings] of Object.entries(dailyReadings)) {
                const latest = (readings as any[]).sort((a, b) => b.date.getTime() - a.date.getTime())[0]
                if (latest) {
                    events.push({
                        id: `${vital.name.toLowerCase().replace(' ', '-')}-${dateStr}`,
                        timestamp: latest.date,
                        source: 'health',
                        type: 'vital',
                        title: `${vital.icon} ${vital.name}`,
                        description: `${vital.name}: ${latest.value} ${vital.unit}`,
                        metadata: {
                            value: latest.value,
                            unit: vital.unit,
                            type: vital.name,
                            date: latest.date
                        },
                        icon: vital.icon,
                        color: vital.color
                    })
                }
            }
        }
    }

    /**
     * Add activity events (steps, active energy, etc.)
     */
    private addActivityEvents(events: TimelineEvent[], healthData: any, startDate: Date, endDate: Date) {
        const activities = [
            { data: healthData.steps, name: 'Steps', unit: 'steps', icon: '🚶', color: '#10b981' },
            { data: healthData.activeEnergy, name: 'Active Energy', unit: 'kcal', icon: '⚡', color: '#f59e0b' },
            { data: healthData.walkingRunningDistance, name: 'Walking Distance', unit: 'km', icon: '🏃', color: '#059669' },
            { data: healthData.flightsClimbed, name: 'Flights Climbed', unit: 'flights', icon: '🪜', color: '#0d9488' }
        ]

        for (const activity of activities) {
            // Group by day and sum values
            const dailyTotals = this.groupByDay(activity.data.filter((d: any) => d.date >= startDate && d.date <= endDate))

            for (const [dateStr, readings] of Object.entries(dailyTotals)) {
                const total = (readings as any[]).reduce((sum, r) => sum + r.value, 0)
                if (total > 0) {
                    const date = new Date(dateStr)
                    events.push({
                        id: `${activity.name.toLowerCase().replace(' ', '-')}-${dateStr}`,
                        timestamp: date,
                        source: 'health',
                        type: 'activity',
                        title: `${activity.icon} ${activity.name}`,
                        description: `${activity.name}: ${Math.round(total)} ${activity.unit}`,
                        metadata: {
                            value: Math.round(total),
                            unit: activity.unit,
                            type: activity.name,
                            date: date
                        },
                        icon: activity.icon,
                        color: activity.color
                    })
                }
            }
        }
    }

    /**
     * Group health metrics by day
     */
    private groupByDay(data: any[]): Record<string, any[]> {
        const grouped: Record<string, any[]> = {}

        for (const item of data) {
            const dateStr = item.date.toISOString().split('T')[0] // YYYY-MM-DD
            if (!grouped[dateStr]) grouped[dateStr] = []
            grouped[dateStr].push(item)
        }

        return grouped
    }

    /**
     * Get statistics about timeline
     */
    async getStatistics(query: TimelineQuery = {}): Promise<{
        total: number
        bySource: Record<string, number>
        byType: Record<string, number>
        dateRange: { start: Date, end: Date }
    }> {
        const events = await this.getTimeline(query)

        const bySource: Record<string, number> = {}
        const byType: Record<string, number> = {}

        for (const event of events) {
            bySource[event.source] = (bySource[event.source] || 0) + 1
            byType[event.type] = (byType[event.type] || 0) + 1
        }

        const timestamps = events.map(e => e.timestamp.getTime())
        const start = new Date(Math.min(...timestamps))
        const end = new Date(Math.max(...timestamps))

        return {
            total: events.length,
            bySource,
            byType,
            dateRange: { start, end }
        }
    }
}

// Export singleton
export const unifiedTimeline = new UnifiedTimeline()
