// Pattern Correlations Analyzer
// Analyzes relationships between different data sources:
// - Calendar events vs. productivity patterns
// - Cycling activity vs. work output
// - Reminder completion vs. cognitive load
// - Seasonal patterns in activity

import { calendarAdapter } from './apple-calendar-adapter'
import { remindersShortcutAdapter } from './apple-reminders-shortcut-adapter'
import { cyclingParser } from './cycling-parser'
import { ProjectActivity } from './past-patterns'

export interface CorrelationResult {
    type: 'calendar_productivity' | 'cycling_productivity' | 'reminder_completion' | 'seasonal_activity'
    strength: number // -1 to 1 (negative to positive correlation)
    confidence: number // 0 to 1
    description: string
    insights: string[]
    data: any
}

export interface CrossAppAnalysis {
    calendarProductivity: CorrelationResult
    cyclingProductivity: CorrelationResult
    reminderCompletion: CorrelationResult
    seasonalPatterns: CorrelationResult[]
}

export class PatternCorrelationsAnalyzer {
    private static instance: PatternCorrelationsAnalyzer

    private constructor() {}

    public static getInstance(): PatternCorrelationsAnalyzer {
        if (!PatternCorrelationsAnalyzer.instance) {
            PatternCorrelationsAnalyzer.instance = new PatternCorrelationsAnalyzer()
        }
        return PatternCorrelationsAnalyzer.instance
    }

    /**
     * Analyze correlations across all data sources
     */
    public async analyzeCorrelations(
        projectActivity: ProjectActivity[],
        days: number = 90
    ): Promise<CrossAppAnalysis> {
        console.log(`🔗 Analyzing cross-app correlations over ${days} days...`)

        const startDate = new Date()
        startDate.setDate(startDate.getDate() - days)

        // Run all correlation analyses in parallel
        const [
            calendarProductivity,
            cyclingProductivity,
            reminderCompletion,
            seasonalPatterns
        ] = await Promise.all([
            this.analyzeCalendarProductivity(projectActivity, startDate),
            this.analyzeCyclingProductivity(projectActivity, startDate),
            this.analyzeReminderCompletion(startDate),
            this.analyzeSeasonalPatterns(projectActivity, startDate)
        ])

        return {
            calendarProductivity,
            cyclingProductivity,
            reminderCompletion,
            seasonalPatterns
        }
    }

    /**
     * Analyze how calendar events correlate with productivity
     */
    private async analyzeCalendarProductivity(
        projects: ProjectActivity[],
        startDate: Date
    ): Promise<CorrelationResult> {
        try {
            // Get calendar events for the period
            const endDate = new Date()
            const calendarEvents = calendarAdapter.getEventsByDateRange(startDate, endDate)

            // Group events by day
            const eventsByDay = new Map<string, number>()
            calendarEvents.forEach(event => {
                const dayKey = event.startDate.toISOString().split('T')[0]
                eventsByDay.set(dayKey, (eventsByDay.get(dayKey) || 0) + 1)
            })

            // Get productivity by day (files modified)
            const productivityByDay = new Map<string, number>()
            projects.forEach(project => {
                // This is a simplified version - in reality we'd need daily file activity
                const projectDays = Math.max(1, Math.floor(
                    (project.lastActivity.getTime() - project.firstActivity.getTime()) /
                    (1000 * 60 * 60 * 24)
                ))
                const avgFilesPerDay = project.fileCount / projectDays

                // Distribute project activity across its active days
                for (let i = 0; i < projectDays; i++) {
                    const date = new Date(project.firstActivity)
                    date.setDate(date.getDate() + i)
                    const dayKey = date.toISOString().split('T')[0]
                    productivityByDay.set(dayKey,
                        (productivityByDay.get(dayKey) || 0) + avgFilesPerDay)
                }
            })

            // Calculate correlation
            const correlation = this.calculateCorrelation(eventsByDay, productivityByDay)

            let description = ''
            let insights: string[] = []

            if (correlation.strength > 0.3) {
                description = 'Calendar events positively correlate with productivity'
                insights = [
                    'You tend to be more productive on days with scheduled events',
                    'Consider scheduling important work sessions',
                    `Correlation strength: ${correlation.strength.toFixed(2)}`
                ]
            } else if (correlation.strength < -0.3) {
                description = 'Calendar events negatively correlate with productivity'
                insights = [
                    'Busy calendar days tend to reduce deep work time',
                    'Consider protecting focus time from meetings',
                    `Correlation strength: ${correlation.strength.toFixed(2)}`
                ]
            } else {
                description = 'No significant correlation between calendar events and productivity'
                insights = [
                    'Your productivity patterns are independent of calendar density',
                    'Focus on time-blocking rather than event avoidance'
                ]
            }

            return {
                type: 'calendar_productivity',
                strength: correlation.strength,
                confidence: correlation.confidence,
                description,
                insights,
                data: {
                    eventsByDay: Object.fromEntries(eventsByDay),
                    productivityByDay: Object.fromEntries(productivityByDay),
                    sampleSize: correlation.sampleSize
                }
            }
        } catch (error) {
            console.warn('Calendar productivity analysis failed:', error)
            return {
                type: 'calendar_productivity',
                strength: 0,
                confidence: 0,
                description: 'Unable to analyze calendar-productivity correlation',
                insights: ['Calendar data may not be available'],
                data: {}
            }
        }
    }

    /**
     * Analyze how cycling activity correlates with productivity
     */
    private async analyzeCyclingProductivity(
        projects: ProjectActivity[],
        startDate: Date
    ): Promise<CorrelationResult> {
        try {
            // Get cycling workouts
            const workouts = cyclingParser.getRecentWorkouts(90)

            // Group workouts by day
            const cyclingByDay = new Map<string, boolean>()
            workouts.forEach(workout => {
                const dayKey = workout.startDate.toISOString().split('T')[0]
                cyclingByDay.set(dayKey, true)
            })

            // Get productivity by day
            const productivityByDay = new Map<string, number>()
            projects.forEach(project => {
                const projectDays = Math.max(1, Math.floor(
                    (project.lastActivity.getTime() - project.firstActivity.getTime()) /
                    (1000 * 60 * 60 * 24)
                ))
                const avgFilesPerDay = project.fileCount / projectDays

                for (let i = 0; i < projectDays; i++) {
                    const date = new Date(project.firstActivity)
                    date.setDate(date.getDate() + i)
                    const dayKey = date.toISOString().split('T')[0]
                    productivityByDay.set(dayKey,
                        (productivityByDay.get(dayKey) || 0) + avgFilesPerDay)
                }
            })

            // Calculate correlation
            const correlation = this.calculateCorrelation(cyclingByDay, productivityByDay)

            let description = ''
            let insights: string[] = []

            if (correlation.strength > 0.3) {
                description = 'Cycling days positively correlate with productivity'
                insights = [
                    'You are more productive on days you cycle',
                    'Physical activity appears to boost cognitive performance',
                    `Productivity multiplier: ${(1 + correlation.strength).toFixed(2)}x on cycling days`
                ]
            } else if (correlation.strength < -0.3) {
                description = 'Cycling days negatively correlate with productivity'
                insights = [
                    'Cycling days tend to be less productive (time constraints)',
                    'Consider shorter rides or different timing',
                    `Productivity on cycling days: ${((1 + correlation.strength) * 100).toFixed(0)}% of average`
                ]
            } else {
                description = 'No significant correlation between cycling and productivity'
                insights = [
                    'Cycling activity doesn\'t strongly impact your work output',
                    'Maintain cycling for health benefits regardless of productivity'
                ]
            }

            return {
                type: 'cycling_productivity',
                strength: correlation.strength,
                confidence: correlation.confidence,
                description,
                insights,
                data: {
                    cyclingDays: cyclingByDay.size,
                    totalDays: Math.ceil((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24)),
                    workoutsCount: workouts.length
                }
            }
        } catch (error) {
            console.warn('Cycling productivity analysis failed:', error)
            return {
                type: 'cycling_productivity',
                strength: 0,
                confidence: 0,
                description: 'Unable to analyze cycling-productivity correlation',
                insights: ['Cycling data may not be available'],
                data: {}
            }
        }
    }

    /**
     * Analyze reminder completion patterns
     */
    private async analyzeReminderCompletion(startDate: Date): Promise<CorrelationResult> {
        try {
            const allReminders = remindersShortcutAdapter.getAllReminders({ includeCompleted: true })

            // Filter to recent reminders
            const recentReminders = allReminders.filter(r => {
                const created = new Date(r.creationDate)
                return created >= startDate
            })

            const completed = recentReminders.filter(r => r.completed).length
            const total = recentReminders.length
            const completionRate = total > 0 ? completed / total : 0

            // Analyze by priority
            const highPriority = recentReminders.filter(r => r.priority >= 4)
            const highPriorityCompleted = highPriority.filter(r => r.completed).length
            const highPriorityRate = highPriority.length > 0 ? highPriorityCompleted / highPriority.length : 0

            let strength = 0
            let description = ''
            let insights: string[] = []

            if (completionRate > 0.8) {
                description = 'High reminder completion rate indicates good follow-through'
                strength = 0.5
                insights = [
                    `Excellent completion rate: ${(completionRate * 100).toFixed(0)}%`,
                    'You reliably follow through on commitments',
                    'Consider taking on more responsibilities'
                ]
            } else if (completionRate > 0.6) {
                description = 'Moderate reminder completion rate'
                strength = 0.2
                insights = [
                    `Completion rate: ${(completionRate * 100).toFixed(0)}%`,
                    'Room for improvement in task follow-through',
                    'Consider breaking large tasks into smaller ones'
                ]
            } else {
                description = 'Low reminder completion rate suggests overwhelm or avoidance'
                strength = -0.3
                insights = [
                    `Completion rate: ${(completionRate * 100).toFixed(0)}%`,
                    'Task completion is inconsistent',
                    'Consider reducing commitments or improving prioritization'
                ]
            }

            return {
                type: 'reminder_completion',
                strength,
                confidence: Math.min(1, total / 20), // Higher confidence with more data
                description,
                insights,
                data: {
                    totalReminders: total,
                    completedReminders: completed,
                    completionRate,
                    highPriorityRate
                }
            }
        } catch (error) {
            console.warn('Reminder completion analysis failed:', error)
            return {
                type: 'reminder_completion',
                strength: 0,
                confidence: 0,
                description: 'Unable to analyze reminder completion patterns',
                insights: ['Reminder data may not be available'],
                data: {}
            }
        }
    }

    /**
     * Analyze seasonal and temporal patterns
     */
    private async analyzeSeasonalPatterns(
        projects: ProjectActivity[],
        startDate: Date
    ): Promise<CorrelationResult[]> {
        const patterns: CorrelationResult[] = []

        try {
            // Analyze by day of week
            const dayOfWeekActivity = this.analyzeDayOfWeekPatterns(projects)
            if (dayOfWeekActivity.confidence > 0.6) {
                patterns.push(dayOfWeekActivity)
            }

            // Analyze by time of day (if we had that data)
            // This would require more detailed activity tracking

            // Analyze project start patterns
            const projectStartPatterns = this.analyzeProjectStartPatterns(projects)
            if (projectStartPatterns.confidence > 0.5) {
                patterns.push(projectStartPatterns)
            }

        } catch (error) {
            console.warn('Seasonal pattern analysis failed:', error)
        }

        return patterns
    }

    /**
     * Analyze activity patterns by day of week
     */
    private analyzeDayOfWeekPatterns(projects: ProjectActivity[]): CorrelationResult {
        // This is a simplified analysis - in practice we'd need daily activity data
        const dayActivity: Record<string, number> = {
            'Sunday': 0, 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0,
            'Thursday': 0, 'Friday': 0, 'Saturday': 0
        }

        // Distribute project activity across days
        projects.forEach(project => {
            const days = Math.max(1, Math.floor(
                (project.lastActivity.getTime() - project.firstActivity.getTime()) /
                (1000 * 60 * 60 * 24)
            ))

            for (let i = 0; i < days; i++) {
                const date = new Date(project.firstActivity)
                date.setDate(date.getDate() + i)
                const dayName = date.toLocaleDateString('en-US', { weekday: 'long' })
                dayActivity[dayName] += project.filesPerDay || 0
            }
        })

        // Find most and least productive days
        const sortedDays = Object.entries(dayActivity).sort((a, b) => b[1] - a[1])
        const mostProductive = sortedDays[0]
        const leastProductive = sortedDays[sortedDays.length - 1]

        const ratio = leastProductive[1] > 0 ? mostProductive[1] / leastProductive[1] : 1
        const strength = Math.min(1, (ratio - 1) / 2) // Normalize to 0-1

        return {
            type: 'seasonal_activity',
            strength,
            confidence: 0.7, // Moderate confidence with available data
            description: `Most productive day: ${mostProductive[0]}, Least productive: ${leastProductive[0]}`,
            insights: [
                `${mostProductive[0]} shows ${ratio.toFixed(1)}x more activity than ${leastProductive[0]}`,
                'Consider scheduling important work on your most productive days',
                'Use less productive days for maintenance tasks'
            ],
            data: { dayActivity }
        }
    }

    /**
     * Analyze patterns in when projects are started
     */
    private analyzeProjectStartPatterns(projects: ProjectActivity[]): CorrelationResult {
        const startDays: Record<string, number> = {
            'Sunday': 0, 'Monday': 0, 'Tuesday': 0, 'Wednesday': 0,
            'Thursday': 0, 'Friday': 0, 'Saturday': 0
        }

        projects.forEach(project => {
            const dayName = project.firstActivity.toLocaleDateString('en-US', { weekday: 'long' })
            startDays[dayName]++
        })

        const sortedDays = Object.entries(startDays).sort((a, b) => b[1] - a[1])
        const favoriteStartDay = sortedDays[0]

        return {
            type: 'seasonal_activity',
            strength: favoriteStartDay[1] / projects.length, // Percentage of projects started on favorite day
            confidence: projects.length > 5 ? 0.8 : 0.4,
            description: `Projects most often started on ${favoriteStartDay[0]}`,
            insights: [
                `${favoriteStartDay[1]} of ${projects.length} projects started on ${favoriteStartDay[0]}`,
                'You have preferred days for starting new work',
                'Consider this when planning project launches'
            ],
            data: { startDays }
        }
    }

    /**
     * Calculate correlation coefficient between two datasets
     */
    private calculateCorrelation(
        data1: Map<string, number | boolean>,
        data2: Map<string, number>
    ): { strength: number, confidence: number, sampleSize: number } {
        const keys = new Set([...data1.keys(), ...data2.keys()])
        const values1: number[] = []
        const values2: number[] = []

        keys.forEach(key => {
            const val1 = typeof data1.get(key) === 'boolean' ?
                (data1.get(key) ? 1 : 0) : (data1.get(key) as number || 0)
            const val2 = data2.get(key) || 0

            values1.push(val1)
            values2.push(val2)
        })

        if (values1.length < 3) {
            return { strength: 0, confidence: 0, sampleSize: values1.length }
        }

        // Calculate Pearson correlation coefficient
        const n = values1.length
        const sum1 = values1.reduce((a, b) => a + b, 0)
        const sum2 = values2.reduce((a, b) => a + b, 0)
        const sum1Sq = values1.reduce((a, b) => a + b * b, 0)
        const sum2Sq = values2.reduce((a, b) => a + b * b, 0)
        const sum12 = values1.reduce((a, b, i) => a + b * values2[i], 0)

        const numerator = n * sum12 - sum1 * sum2
        const denominator = Math.sqrt((n * sum1Sq - sum1 * sum1) * (n * sum2Sq - sum2 * sum2))

        const correlation = denominator === 0 ? 0 : numerator / denominator

        return {
            strength: Math.max(-1, Math.min(1, correlation)), // Clamp to [-1, 1]
            confidence: Math.min(1, n / 30), // Higher confidence with more data points
            sampleSize: n
        }
    }
}

export const patternCorrelationsAnalyzer = PatternCorrelationsAnalyzer.getInstance()