import { cyclingParser } from '../integrations/cycling-parser'
import { remindersShortcutAdapter } from '../integrations/apple-reminders-shortcut-adapter'
import { calendarAdapter } from '../integrations/apple-calendar-adapter'

export interface PatternInsight {
    id: string
    type: 'correlation' | 'streak' | 'trend' | 'anomaly'
    title: string
    description: string
    confidence: number // 0-1
    metadata?: Record<string, any>
}

export interface CyclingProductivityCorrelation {
    cyclingDays: number
    nonCyclingDays: number
    avgCompletionsOnCyclingDays: number
    avgCompletionsOnNonCyclingDays: number
    productivityMultiplier: number
    confidence: number
    daysSinceLastRide: number | null
    currentStreak: number
}

export class PatternAnalyzer {
    /**
     * Analyze correlation between cycling and task completion
     */
    analyzeCyclingProductivity(days: number = 90): CyclingProductivityCorrelation {
        // Get cycling workouts for the period
        const workouts = cyclingParser.getRecentWorkouts(days)
        const reminders = remindersShortcutAdapter.getAllReminders({ includeCompleted: true })

        // Create date map for cycling days
        const cyclingDates = new Set<string>()
        workouts.forEach(workout => {
            const dateKey = workout.startDate.toISOString().split('T')[0]
            cyclingDates.add(dateKey)
        })

        // Get completed reminders in the time period
        const now = new Date()
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)

        const completedReminders = reminders.filter(r => {
            if (!r.completionDate || r.completionDate === 'missing value') return false
            const completionDate = new Date(r.completionDate)
            return completionDate >= startDate && completionDate <= now
        })

        // Group completions by date
        const completionsByDate = new Map<string, number>()
        completedReminders.forEach(reminder => {
            if (!reminder.completionDate || reminder.completionDate === 'missing value') return
            const dateKey = new Date(reminder.completionDate).toISOString().split('T')[0]
            completionsByDate.set(dateKey, (completionsByDate.get(dateKey) || 0) + 1)
        })

        // Calculate stats for cycling vs non-cycling days
        let cyclingDayCompletions = 0
        let cyclingDayCount = 0
        let nonCyclingDayCompletions = 0
        let nonCyclingDayCount = 0

        // Iterate over all dates in the period
        for (let i = 0; i < days; i++) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
            const dateKey = date.toISOString().split('T')[0]
            const completions = completionsByDate.get(dateKey) || 0

            if (cyclingDates.has(dateKey)) {
                cyclingDayCompletions += completions
                cyclingDayCount++
            } else {
                nonCyclingDayCompletions += completions
                nonCyclingDayCount++
            }
        }

        // Calculate averages
        const avgCycling = cyclingDayCount > 0 ? cyclingDayCompletions / cyclingDayCount : 0
        const avgNonCycling = nonCyclingDayCount > 0 ? nonCyclingDayCompletions / nonCyclingDayCount : 0
        const multiplier = avgNonCycling > 0 ? avgCycling / avgNonCycling : 1

        // Calculate days since last ride
        const sortedWorkouts = workouts.sort((a, b) => b.startDate.getTime() - a.startDate.getTime())
        const lastRide = sortedWorkouts[0]
        const daysSince = lastRide
            ? Math.floor((now.getTime() - lastRide.startDate.getTime()) / (1000 * 60 * 60 * 24))
            : null

        // Calculate current streak
        let currentStreak = 0
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        for (let i = 0; i < 30; i++) {
            const checkDate = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
            const dateKey = checkDate.toISOString().split('T')[0]
            if (cyclingDates.has(dateKey)) {
                currentStreak++
            } else {
                break
            }
        }

        // Confidence based on sample size
        const totalDays = cyclingDayCount + nonCyclingDayCount
        const confidence = Math.min(totalDays / 90, 1) * Math.min(cyclingDayCount / 10, 1)

        return {
            cyclingDays: cyclingDayCount,
            nonCyclingDays: nonCyclingDayCount,
            avgCompletionsOnCyclingDays: Math.round(avgCycling * 10) / 10,
            avgCompletionsOnNonCyclingDays: Math.round(avgNonCycling * 10) / 10,
            productivityMultiplier: Math.round(multiplier * 10) / 10,
            confidence: Math.round(confidence * 100) / 100,
            daysSinceLastRide: daysSince,
            currentStreak
        }
    }

    /**
     * Get all pattern insights
     */
    getInsights(): PatternInsight[] {
        const insights: PatternInsight[] = []

        // Cycling productivity correlation
        const cyclingCorr = this.analyzeCyclingProductivity(90)

        if (cyclingCorr.cyclingDays >= 5 && cyclingCorr.confidence > 0.3) {
            const multiplier = cyclingCorr.productivityMultiplier

            if (multiplier > 1.5) {
                insights.push({
                    id: 'cycling-productivity-high',
                    type: 'correlation',
                    title: '🚴 Cycling Boosts Productivity',
                    description: `You complete ${multiplier}x more tasks on days you cycle. Last ride: ${cyclingCorr.daysSinceLastRide} days ago.`,
                    confidence: cyclingCorr.confidence,
                    metadata: cyclingCorr
                })
            } else if (multiplier < 0.7) {
                insights.push({
                    id: 'cycling-productivity-low',
                    type: 'correlation',
                    title: '🚴 Cycling Days Are Busy',
                    description: `You complete ${(1 / multiplier).toFixed(1)}x fewer tasks on cycling days - might be time-constrained.`,
                    confidence: cyclingCorr.confidence,
                    metadata: cyclingCorr
                })
            }
        }

        // Streak insight
        if (cyclingCorr.currentStreak >= 3) {
            insights.push({
                id: 'cycling-streak',
                type: 'streak',
                title: '🔥 On a Roll!',
                description: `${cyclingCorr.currentStreak} day cycling streak. Keep it up!`,
                confidence: 1.0,
                metadata: { streak: cyclingCorr.currentStreak }
            })
        }

        // Days since last ride
        if (cyclingCorr.daysSinceLastRide !== null && cyclingCorr.daysSinceLastRide > 7) {
            insights.push({
                id: 'cycling-break',
                type: 'anomaly',
                title: '⏰ Time for a Ride?',
                description: `It's been ${cyclingCorr.daysSinceLastRide} days since your last ride. Your average is every ${Math.round(90 / cyclingCorr.cyclingDays)} days.`,
                confidence: 0.8,
                metadata: { daysSince: cyclingCorr.daysSinceLastRide }
            })
        }

        return insights
    }

    /**
     * Check if today is a good cycling day based on calendar
     */
    getOptimalCyclingDays(lookAhead: number = 7): { date: Date; events: number; recommended: boolean }[] {
        const recommendations = []
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        for (let i = 0; i < lookAhead; i++) {
            const checkDate = new Date(today.getTime() + i * 24 * 60 * 60 * 1000)
            const nextDay = new Date(checkDate.getTime() + 24 * 60 * 60 * 1000)

            const events = calendarAdapter.getEventsByDateRange(checkDate, nextDay)
            const eventCount = events.length

            // Recommend if: few events (< 3) and not today (need planning)
            const recommended = eventCount < 3 && i > 0

            recommendations.push({
                date: checkDate,
                events: eventCount,
                recommended
            })
        }

        return recommendations
    }
}

// Export singleton
export const patternAnalyzer = new PatternAnalyzer()
