
/**
 * Past Patterns Analyzer
 * 
 * Analyzes historical file/note/email activity to detect:
 * - Temporal patterns (when you work on what)
 * - Project cycles (obsession → abandonment)
 * - Behavioral markers (stress indicators, decision avoidance)
 */

import { universalFiles, FileResult } from './universal-files'
import { bearDB } from './bear-db'
import { patternCorrelationsAnalyzer, CrossAppAnalysis } from './pattern-correlations'
import fs from 'fs/promises'
import path from 'path'

export interface TimelineEvent {
    date: Date
    type: 'file_created' | 'file_modified' | 'note_created' | 'note_edited' | 'pattern_shift'
    description: string
    project?: string
    significance: 'low' | 'medium' | 'high'
}

export interface Pattern {
    name: string
    description: string
    occurrences: number
    lastSeen: Date
    confidence: number
}

export type ProjectType = 'focus' | 'creative-rest' | 'maintenance' | 'wrapping'
export type CognitiveLoad = 'high' | 'medium' | 'low' | 'restorative'

export interface ProjectActivity {
    project: string
    fileCount: number
    firstActivity: Date
    lastActivity: Date
    peakActivity: Date
    currentState: 'active' | 'declining' | 'dormant' | 'abandoned'
    daysSinceLastActivity: number
    projectType?: ProjectType
    cognitiveLoad?: CognitiveLoad
    filesPerDay?: number
}

export interface PastPatterns {
    timeline: TimelineEvent[]
    projectActivity: ProjectActivity[]
    recurringPatterns: Pattern[]
    crossAppCorrelations: CrossAppAnalysis
    insights: string[]
}

export class PastPatternsAnalyzer {
    private static instance: PastPatternsAnalyzer

    private constructor() { }

    public static getInstance(): PastPatternsAnalyzer {
        if (!PastPatternsAnalyzer.instance) {
            PastPatternsAnalyzer.instance = new PastPatternsAnalyzer()
        }
        return PastPatternsAnalyzer.instance
    }

    /**
     * Analyze patterns over a time period
     */
    public async analyzePatterns(days: number = 90): Promise<PastPatterns> {
        console.log(`🔍 Analyzing patterns from last ${days} days...`)

        // Get all file activity
        const files = await this.getRecentFileActivity(days)
        const notes = await this.getRecentNoteActivity(days)

        // Detect projects from file paths
        const projectActivity = this.analyzeProjectActivity(files, days)

        // Build timeline
        const timeline = this.buildTimeline(files, notes, projectActivity)

        // Detect recurring patterns
        const recurringPatterns = this.detectRecurringPatterns(projectActivity, timeline)

        // Analyze cross-app correlations
        const crossAppCorrelations = await patternCorrelationsAnalyzer.analyzeCorrelations(projectActivity, days)

        // Generate enhanced insights including correlations
        const insights = this.generateInsights(projectActivity, recurringPatterns, crossAppCorrelations)

        return {
            timeline,
            projectActivity,
            recurringPatterns,
            crossAppCorrelations,
            insights
        }
    }

    /**
     * Get recent file activity
     */
    private async getRecentFileActivity(days: number): Promise<FileResult[]> {
        const results: FileResult[] = []
        const directories = ['/Users/username/Projects', '/Users/username/Documents']
        const cutoffDate = new Date()
        cutoffDate.setDate(cutoffDate.getDate() - days)

        for (const dir of directories) {
            try {
                const files = await universalFiles.getRecentFiles([dir], 500)
                results.push(...files.filter(f => f.modified >= cutoffDate))
            } catch (e) {
                console.warn(`Failed to scan ${dir}`)
            }
        }

        return results.sort((a, b) => b.modified.getTime() - a.modified.getTime())
    }

    /**
     * Get recent note activity from Bear
     */
    private async getRecentNoteActivity(days: number) {
        const cutoffDate = new Date()
        cutoffDate.setDate(cutoffDate.getDate() - days)

        const allNotes = bearDB.getRecentNotes(100)
        return allNotes.filter(note => note.modificationDate >= cutoffDate)
    }

    /**
     * Analyze activity by project
     */
    private analyzeProjectActivity(files: FileResult[], totalDays: number): ProjectActivity[] {
        // Group files by project (extract from path)
        const projectMap = new Map<string, FileResult[]>()

        files.forEach(file => {
            // Extract project from path (e.g., /Users/username/Projects/[Project]/... -> [Project])
            const match = file.path.match(/\/Projects\/([^\/]+)/)
            if (match) {
                const project = match[1]
                if (!projectMap.has(project)) {
                    projectMap.set(project, [])
                }
                projectMap.get(project)!.push(file)
            }
        })

        // Analyze each project
        const activities: ProjectActivity[] = []
        const now = new Date()

        projectMap.forEach((files, project) => {
            const dates = files.map(f => f.modified.getTime())
            const first = new Date(Math.min(...dates))
            const last = new Date(Math.max(...dates))

            // Find peak activity (day with most files modified)
            const dayMap = new Map<string, number>()
            files.forEach(f => {
                const day = f.modified.toISOString().split('T')[0]
                dayMap.set(day, (dayMap.get(day) || 0) + 1)
            })
            const peakDay = Array.from(dayMap.entries()).sort((a, b) => b[1] - a[1])[0]
            const peak = new Date(peakDay[0])

            // Determine current state
            const daysSince = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24))
            let state: ProjectActivity['currentState']

            if (daysSince <= 2) state = 'active'
            else if (daysSince <= 7) state = 'declining'
            else if (daysSince <= 21) state = 'dormant'
            else state = 'abandoned'

            // Calculate files per day
            const projectDays = Math.max(1, Math.floor((last.getTime() - first.getTime()) / (1000 * 60 * 60 * 24)))
            const filesPerDay = files.length / projectDays

            activities.push({
                project,
                fileCount: files.length,
                firstActivity: first,
                lastActivity: last,
                peakActivity: peak,
                currentState: state,
                daysSinceLastActivity: daysSince,
                filesPerDay
            })
        })

        // Classify projects by type and cognitive load
        const classified = this.classifyProjects(activities)

        return classified.sort((a, b) => b.fileCount - a.fileCount)
    }

    /**
     * Classify projects by type and cognitive load
     */
    private classifyProjects(projects: ProjectActivity[]): ProjectActivity[] {
        return projects.map(project => {
            const { project: name, fileCount, filesPerDay, daysSinceLastActivity, currentState } = project

            // Classification rules based on project characteristics
            let projectType: ProjectType = 'focus'
            let cognitiveLoad: CognitiveLoad = 'medium'

            // Creative rest: side projects, mind wandering, low files/day
            if (name.match(/blueprint|cortex|life/i) || (filesPerDay && filesPerDay < 3)) {
                projectType = 'creative-rest'
                cognitiveLoad = 'restorative'
            }
            // Maintenance: low activity, steady drip  
            else if (
                (filesPerDay && filesPerDay < 2) ||
                name.match(/pct|moe|archives/i)
            ) {
                projectType = 'maintenance'
                cognitiveLoad = 'low'
            }
            // Wrapping: recently completed or about to complete
            else if (
                (daysSinceLastActivity <= 1 && fileCount < 15) ||
                name.match(/recall|gw/i)
            ) {
                projectType = 'wrapping'
                cognitiveLoad = 'low'
            }
            // Focus: High file count, high velocity
            else if (
                fileCount > 50 ||
                (filesPerDay && filesPerDay > 3) ||
                name.match(/project|example/i)
            ) {
                projectType = 'focus'
                cognitiveLoad = 'high'
            }

            return {
                ...project,
                projectType,
                cognitiveLoad
            }
        })
    }

    /**
     * Build timeline of significant events
     */
    private buildTimeline(
        files: FileResult[],
        notes: any[],
        projects: ProjectActivity[]
    ): TimelineEvent[] {
        const events: TimelineEvent[] = []

        // Add project start events
        projects.forEach(p => {
            events.push({
                date: p.firstActivity,
                type: 'pattern_shift',
                description: `${p.project} project started`,
                project: p.project,
                significance: 'high'
            })

            // Add peak activity
            if (p.peakActivity.getTime() !== p.firstActivity.getTime()) {
                events.push({
                    date: p.peakActivity,
                    type: 'pattern_shift',
                    description: `${p.project} peak activity`,
                    project: p.project,
                    significance: 'medium'
                })
            }

            // Add abandonment if applicable
            if (p.currentState === 'abandoned') {
                events.push({
                    date: p.lastActivity,
                    type: 'pattern_shift',
                    description: `${p.project} went dormant`,
                    project: p.project,
                    significance: 'high'
                })
            }
        })

        return events.sort((a, b) => a.date.getTime() - b.date.getTime())
    }

    /**
     * Detect recurring patterns
     */
    private detectRecurringPatterns(
        projects: ProjectActivity[],
        timeline: TimelineEvent[]
    ): Pattern[] {
        const patterns: Pattern[] = []

        // Pattern 1: Serial focus (projects don't overlap, they kill each other)
        const activeProjects = projects.filter(p => p.currentState === 'active')
        const dormantProjects = projects.filter(p => p.currentState === 'dormant' || p.currentState === 'abandoned')

        if (activeProjects.length === 1 && dormantProjects.length >= 2) {
            patterns.push({
                name: 'Serial Focus Mode',
                description: 'You focus on one project intensely, abandoning others completely',
                occurrences: dormantProjects.length,
                lastSeen: activeProjects[0].lastActivity,
                confidence: 0.9
            })
        }

        // Pattern 2: Recent spike in activity suggests urgency/stress
        const last7Days = projects.filter(p => p.daysSinceLastActivity <= 7)
        const activitySpike = last7Days.some(p => p.fileCount / 7 > 5) // More than 5 files/day

        if (activitySpike) {
            patterns.push({
                name: 'Activity Spike',
                description: 'Intense burst of activity suggests urgency or obsession',
                occurrences: 1,
                lastSeen: new Date(),
                confidence: 0.8
            })
        }

        // Pattern 3: Project abandonment after completion markers
        const completedProjects = projects.filter(p =>
            p.currentState === 'abandoned' &&
            p.fileCount < 10 // Suggests it was "finished"
        )

        if (completedProjects.length >= 2) {
            patterns.push({
                name: 'Completion → Abandonment',
                description: 'You complete projects but don\'t maintain or iterate on them',
                occurrences: completedProjects.length,
                lastSeen: completedProjects[0].lastActivity,
                confidence: 0.7
            })
        }

        return patterns
    }

    /**
     * Generate human-readable insights
     */
    private generateInsights(projects: ProjectActivity[], patterns: Pattern[], crossAppCorrelations: CrossAppAnalysis): string[] {
        const insights: string[] = []

        // Active vs dormant analysis
        const active = projects.filter(p => p.currentState === 'active')
        const dormant = projects.filter(p => p.currentState === 'dormant' || p.currentState === 'abandoned')

        if (active.length === 1 && dormant.length >= 2) {
            insights.push(
                `You're in serial focus mode: ${active[0].project} is consuming everything. ` +
                `${dormant.length} other projects have gone dormant.`
            )
        }

        // Temporal concentration
        const recentlyActive = projects.filter(p => p.daysSinceLastActivity <= 7)
        if (recentlyActive.length > 0) {
            const totalFiles = recentlyActive.reduce((sum, p) => sum + p.fileCount, 0)
            insights.push(
                `${totalFiles} files modified in last 7 days across ${recentlyActive.length} project(s). ` +
                `This is elevated activity.`
            )
        }

        // Pattern-based insights
        patterns.forEach(pattern => {
            if (pattern.name === 'Serial Focus Mode') {
                insights.push(
                    'Historical pattern: Each new priority kills the previous one completely. ' +
                    'Consider protecting time for "not urgent" work.'
                )
            }
        })

        // Cross-app correlation insights
        console.log('Cross-app correlations structure:', Object.keys(crossAppCorrelations))
        if (crossAppCorrelations.calendarProductivity) {
            insights.push(
                `Productivity patterns show ${crossAppCorrelations.calendarProductivity.strength > 0.7 ? 'strong' : 'moderate'} ` +
                `correlation with calendar events. ${crossAppCorrelations.calendarProductivity.insights.join(' ')}`
            )
        }

        if (crossAppCorrelations.cyclingProductivity) {
            insights.push(
                `Health metrics correlate with productivity: ${crossAppCorrelations.cyclingProductivity.insights.join(' ')}`
            )
        }

        return insights
    }
}

export const pastPatternsAnalyzer = PastPatternsAnalyzer.getInstance()
