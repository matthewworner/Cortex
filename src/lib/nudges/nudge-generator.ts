import { cyclingParser } from '../integrations/cycling-parser'
import { calendarAdapter } from '../integrations/apple-calendar-adapter'
import { remindersShortcutAdapter } from '../integrations/apple-reminders-shortcut-adapter'
import { patternAnalyzer } from '../patterns/pattern-analyzer'

export interface SmartNudge {
    id: string
    type: 'action' | 'insight' | 'warning' | 'celebration'
    priority: 'high' | 'medium' | 'low'
    title: string
    message: string
    action?: {
        label: string
        url?: string
    }
    icon: string
    color: string
}

export class NudgeGenerator {
    /**
     * Generate all smart nudges based on current patterns
     */
    async generateNudges(): Promise<SmartNudge[]> {
        const nudges: SmartNudge[] = []

        // Get current context
        const now = new Date()
        const today = new Date(now)
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        const stats = cyclingParser.getStats(90)
        const todayEvents = calendarAdapter.getEventsByDateRange(today, tomorrow)
        const tomorrowEnd = new Date(tomorrow)
        tomorrowEnd.setDate(tomorrowEnd.getDate() + 1)
        const tomorrowEvents = calendarAdapter.getEventsByDateRange(tomorrow, tomorrowEnd)

        // NUDGE: Long break from cycling
        if (stats.daysSinceLastWorkout !== null && stats.daysSinceLastWorkout >= 7) {
            const last90 = cyclingParser.getRecentWorkouts(90)
            const avgFrequency = last90.length > 0 ? Math.round(90 / last90.length) : 10

            if (stats.daysSinceLastWorkout > avgFrequency * 2) {
                nudges.push({
                    id: 'cycling-overdue',
                    type: 'action',
                    priority: 'high',
                    title: '🚴 Time for a Ride?',
                    message: `It's been ${stats.daysSinceLastWorkout} days since your last ride. Your average is every ${avgFrequency} days. ${todayEvents.length === 0 ? 'Today looks clear!' : ''}`,
                    action: {
                        label: 'View Calendar',
                        url: '/timeline'
                    },
                    icon: '🚴',
                    color: '#a855f7'
                })
            }
        }

        // NUDGE: Heavy day tomorrow
        if (tomorrowEvents.length >= 5) {
            nudges.push({
                id: 'busy-tomorrow',
                type: 'warning',
                priority: 'medium',
                title: '⚠️ Heavy Day Tomorrow',
                message: `You have ${tomorrowEvents.length} events scheduled tomorrow. Consider prepping tonight to stay ahead.`,
                action: {
                    label: 'View Tomorrow',
                    url: '/timeline'
                },
                icon: '⚠️',
                color: '#ff9800'
            })
        }

        // NUDGE: Light day - perfect for cycling
        if (todayEvents.length <= 2 && stats.daysSinceLastWorkout && stats.daysSinceLastWorkout >= 3) {
            const correlation = patternAnalyzer.analyzeCyclingProductivity(90)

            if (correlation.productivityMultiplier > 1.3) {
                nudges.push({
                    id: 'optimal-cycling-day',
                    type: 'insight',
                    priority: 'high',
                    title: '✨ Peak Productivity Window',
                    message: `Light calendar today (${todayEvents.length} events) + you're ${correlation.productivityMultiplier}x more productive on cycling days. Perfect time for a ride!`,
                    action: {
                        label: 'See Patterns',
                        url: '/dashboard'
                    },
                    icon: '✨',
                    color: '#00e5ff'
                })
            }
        }

        // NUDGE: Productivity insight
        const correlation = patternAnalyzer.analyzeCyclingProductivity(90)
        if (correlation.cyclingDays >= 5 && correlation.productivityMultiplier >= 1.5) {
            nudges.push({
                id: 'productivity-boost',
                type: 'insight',
                priority: 'low',
                title: '📊 Productivity Pattern Detected',
                message: `You complete ${correlation.productivityMultiplier}x more tasks on cycling days. Consistency could boost your output.`,
                icon: '📊',
                color: '#ff2e97'
            })
        }

        // NUDGE: Cycling streak
        if (stats.totalWorkouts >= 3) {
            const last7 = cyclingParser.getRecentWorkouts(7)
            if (last7.length >= 3) {
                nudges.push({
                    id: 'cycling-streak',
                    type: 'celebration',
                    priority: 'low',
                    title: '🔥 On a Roll!',
                    message: `${last7.length} rides in the last 7 days! Keep the momentum going.`,
                    icon: '🔥',
                    color: '#ffa500'
                })
            }
        }

        // NUDGE: Weekend coming - plan ahead
        const dayOfWeek = today.getDay()
        if (dayOfWeek === 5) { // Friday
            const saturday = new Date(today)
            saturday.setDate(saturday.getDate() + 1)
            const sunday = new Date(today)
            sunday.setDate(sunday.getDate() + 2)
            const mondayStart = new Date(today)
            mondayStart.setDate(mondayStart.getDate() + 3)

            const weekendEvents = calendarAdapter.getEventsByDateRange(saturday, mondayStart)

            if (weekendEvents.length === 0) {
                nudges.push({
                    id: 'clear-weekend',
                    type: 'insight',
                    priority: 'medium',
                    title: '🌅 Clear Weekend Ahead',
                    message: `No events scheduled this weekend. Perfect time to recharge or catch up on cycling!`,
                    icon: '🌅',
                    color: '#00e5ff'
                })
            }
        }

        // NUDGE: Overdue reminders
        const overdueReminders = remindersShortcutAdapter.getAllReminders({ includeCompleted: false })
            .filter(r => {
                if (!r.dueDate || r.dueDate === 'missing value') return false
                const dueDate = new Date(r.dueDate)
                return dueDate < today
            })

        if (overdueReminders.length >= 3) {
            nudges.push({
                id: 'overdue-tasks',
                type: 'warning',
                priority: 'high',
                title: '📋 Overdue Tasks Piling Up',
                message: `You have ${overdueReminders.length} overdue reminders. Time to clear the backlog?`,
                action: {
                    label: 'View Reminders',
                    url: '/timeline'
                },
                icon: '📋',
                color: '#ff9800'
            })
        }

        // Sort by priority
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        nudges.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])

        return nudges
    }

    /**
     * Get top nudges (limit to most important)
     */
    async getTopNudges(limit: number = 3): Promise<SmartNudge[]> {
        const allNudges = await this.generateNudges()
        return allNudges.slice(0, limit)
    }

    /**
     * Get nudges by type
     */
    async getNudgesByType(type: SmartNudge['type']): Promise<SmartNudge[]> {
        const allNudges = await this.generateNudges()
        return allNudges.filter(n => n.type === type)
    }
}

// Export singleton
export const nudgeGenerator = new NudgeGenerator()
