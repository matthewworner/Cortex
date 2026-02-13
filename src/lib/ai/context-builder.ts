// Context builder that aggregates data from connected apps
// This will gather recent emails, calendar events, tasks, and files
// to provide Claude with relevant context for user queries

import { getBearIntegration, type BearNote } from '../integrations/bear'
import { remindersShortcutAdapter } from '../integrations/apple-reminders-shortcut-adapter'
import { calendarAdapter } from '../integrations/apple-calendar-adapter'
import { cyclingParser } from '../integrations/cycling-parser'
import { healthParser } from '../integrations/apple-health-parser'
import { getProjectStructure, formatStructure, type FileNode } from '../integrations/cursor'
import { getLatestMission, type Mission } from '../integrations/missions'
import { contextCache } from '../integrations/context-cache'

export interface AppContext {
    reminders?: {
        today: Array<{
            title: string
            dueDate?: string
            priority: number
            completed: boolean
        }>
        upcoming: Array<{
            title: string
            dueDate: string
            priority: number
            list: string
        }>
    }
    calendar?: {
        today: Array<{
            title: string
            start: string
            end: string
            location?: string
            allDay: boolean
        }>
        upcoming: Array<{
            title: string
            start: string
            end: string
            location?: string
            allDay: boolean
        }>
    }
    health?: {
        cycling: {
            recentWorkouts: Array<{
                startDate: string
                duration: number
                distance?: number
                type: string
            }>
            stats: {
                totalWorkouts: number
                daysSinceLastWorkout?: number
                avgFrequency?: number
            }
        }
        biology?: {
            hrv?: number
            sleep?: number
            rhr?: number
            readiness?: string
        }
    }
    notes?: {
        today: BearNote[]
        todos: BearNote[]
    }
    files?: {
        recent: Array<{
            name: string
            path: string
            modified: string
        }>
    }
    codebase?: {
        structure: FileNode[]
        formatted: string
    }
    agent?: {
        latestMission: Mission | null
    }
    browser?: {
        context: "personal" | "work"
        recentPages?: Array<{
            title: string
            url: string
            visitedAt: string
        }>
    }
}

export async function buildContext(userId: string): Promise<string> {
    // Check cache first
    const cachedContext = contextCache.get(userId)
    if (cachedContext) {
        return cachedContext
    }

    const context: AppContext = {
        reminders: { today: [], upcoming: [] },
        calendar: { today: [], upcoming: [] },
        health: {
            cycling: {
                recentWorkouts: [],
                stats: { totalWorkouts: 0 }
            }
        },
        files: { recent: [] },
        codebase: { structure: [], formatted: '' },
        agent: { latestMission: null }
    }

    // Check which integrations are available
    const hasAppleIntegrations = true // Apple ecosystem integrations are local
    const hasBearToken = !!process.env.BEAR_API_TOKEN

    // Fetch data from all available integrations in parallel
    try {
        const promises: Promise<any>[] = []

        // Antigravity / Agent Context
        promises.push(
            (async () => {
                console.time('Agent Context')
                try {
                    // TODO: Use real user ID
                    const mission = await getLatestMission('00000000-0000-0000-0000-000000000000')
                    context.agent = { latestMission: mission }
                    if (mission) console.log(`✅ Fetched latest mission: ${mission.title} (${mission.status})`)
                } catch (error) {
                    console.warn('⚠️ Antigravity integration failed:', error)
                }
                console.timeEnd('Agent Context')
            })()
        )

        // Cursor / Codebase Context (Always available in local dev)
        promises.push(
            (async () => {
                console.time('Codebase Context')
                try {
                    const structure = getProjectStructure(process.cwd(), 0, 2) // Depth 2 to keep it manageable
                    const formatted = formatStructure(structure)
                    context.codebase = { structure, formatted }
                    console.log(`✅ Fetched codebase structure (${structure.length} root items)`)
                } catch (error) {
                    console.warn('⚠️ Cursor integration failed:', error)
                }
                console.timeEnd('Codebase Context')
            })()
        )

        // Apple Reminders
        if (hasAppleIntegrations) {
            promises.push(
                (async () => {
                    console.time('Apple Reminders')
                    try {
                        const allReminders = remindersShortcutAdapter.getAllReminders({ includeCompleted: false })
                        const now = new Date()
                        const today = new Date(now)
                        today.setHours(0, 0, 0, 0)
                        const tomorrow = new Date(today)
                        tomorrow.setDate(tomorrow.getDate() + 1)

                        // Today's reminders
                        const todayReminders = allReminders.filter(r => {
                            if (!r.dueDate || r.dueDate === 'missing value') return false
                            const dueDate = new Date(r.dueDate)
                            return dueDate >= today && dueDate < tomorrow
                        })

                        // Upcoming reminders (next 7 days)
                        const upcomingReminders = allReminders.filter(r => {
                            if (!r.dueDate || r.dueDate === 'missing value') return false
                            const dueDate = new Date(r.dueDate)
                            return dueDate >= tomorrow && dueDate < new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
                        })

                        context.reminders = {
                            today: todayReminders.slice(0, 10).map(r => ({
                                title: r.title,
                                dueDate: r.dueDate,
                                priority: r.priority || 0,
                                completed: r.completed
                            })),
                            upcoming: upcomingReminders.slice(0, 10).map(r => ({
                                title: r.title,
                                dueDate: r.dueDate || '',
                                priority: r.priority || 0,
                                list: r.list || 'default'
                            }))
                        }

                        console.log(`✅ Fetched ${todayReminders.length} reminders due today, ${upcomingReminders.length} upcoming`)
                    } catch (error) {
                        console.warn('⚠️ Apple Reminders integration failed:', error)
                    }
                    console.timeEnd('Apple Reminders')
                })()
            )
        }

        // Apple Calendar
        if (hasAppleIntegrations) {
            promises.push(
                (async () => {
                    console.time('Apple Calendar')
                    try {
                        const now = new Date()
                        const today = new Date(now)
                        today.setHours(0, 0, 0, 0)
                        const tomorrow = new Date(today)
                        tomorrow.setDate(tomorrow.getDate() + 1)

                        // Today's events
                        const todayEvents = calendarAdapter.getEventsByDateRange(today, tomorrow)

                        // Upcoming events (next 7 days)
                        const upcomingEvents = calendarAdapter.getEventsByDateRange(
                            tomorrow,
                            new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
                        )

                        context.calendar = {
                            today: todayEvents.slice(0, 10).map(event => ({
                                title: event.title,
                                start: event.startDate.toISOString(),
                                end: event.endDate.toISOString(),
                                location: event.location,
                                allDay: event.allDay
                            })),
                            upcoming: upcomingEvents.slice(0, 10).map(event => ({
                                title: event.title,
                                start: event.startDate.toISOString(),
                                end: event.endDate.toISOString(),
                                location: event.location,
                                allDay: event.allDay
                            }))
                        }

                        console.log(`✅ Fetched ${todayEvents.length} events today, ${upcomingEvents.length} upcoming`)
                    } catch (error) {
                        console.warn('⚠️ Apple Calendar integration failed:', error)
                    }
                    console.timeEnd('Apple Calendar')
                })()
            )
        }

        // Bear Notes (Direct DB Access)
        promises.push(
            (async () => {
                console.time('Bear Notes')
                try {
                    const { bearDB } = await import('../integrations/bear-db')
                    const recentNotes = bearDB.getRecentNotes(10)

                    // Group by potential projects (tags)
                    const projectNotes = recentNotes.filter(n => n.tags.length > 0)

                    context.notes = {
                        today: recentNotes.map(n => ({
                            identifier: n.id,
                            title: n.title,
                            tags: n.tags,
                            modificationDate: n.modificationDate.toISOString(),
                            creationDate: n.creationDate.toISOString(),
                            content: n.text
                        })),
                        todos: [] // We can implement todo extraction later if needed
                    }

                    console.log(`✅ Fetched ${recentNotes.length} recent notes from Bear DB`)
                } catch (error) {
                    console.warn('⚠️ Bear DB integration failed:', error)
                }
                console.timeEnd('Bear Notes')
            })()
        )

        // Apple Health (Cycling & Biology)
        if (hasAppleIntegrations) {
            promises.push(
                (async () => {
                    console.time('Apple Health')
                    try {
                        // 1. Cycling Data (from Parser)
                        const recentWorkouts = cyclingParser.getRecentWorkouts(7)
                        const stats = cyclingParser.getStats(90)

                        const cyclingData = {
                            recentWorkouts: recentWorkouts.slice(0, 5).map(w => ({
                                startDate: w.startDate.toISOString(),
                                duration: Math.round(w.duration),
                                distance: w.distance,
                                type: 'Cycling'
                            })),
                            stats: {
                                totalWorkouts: stats.totalWorkouts || 0,
                                daysSinceLastWorkout: stats.daysSinceLastWorkout || undefined,
                                avgFrequency: stats.totalWorkouts > 0 ? Math.round(90 / stats.totalWorkouts) : undefined
                            }
                        }

                        // 2. Biological Data (from Health Parser)
                        let bioData = {}
                        if (healthParser.isAvailable()) {
                            const [hrv, sleep] = await Promise.all([
                                healthParser.getAverageHRV(7),
                                healthParser.getAverageSleep(7)
                            ])

                            // Quick parse for RHR (last 7 days only for performance)
                            const now = new Date()
                            const startOfWeek = new Date(now)
                            startOfWeek.setDate(now.getDate() - 7)
                            const exportData = await healthParser.parseExport({ minDate: startOfWeek })
                            const rhr = (exportData && exportData.restingHeartRate.length > 0)
                                ? exportData.restingHeartRate[0].value
                                : undefined

                            // Calculate simplified readiness label
                            let readiness = 'Unknown'
                            if (hrv && sleep) {
                                let score = 50
                                if (hrv > 50) score += 25
                                if (sleep > 7) score += 25
                                if (rhr && rhr < 60) score += 10

                                if (score > 80) readiness = 'Optimal'
                                else if (score > 60) readiness = 'Ready'
                                else if (score > 40) readiness = 'Strained'
                                else readiness = 'Critical'
                            }

                            bioData = {
                                hrv: hrv || undefined,
                                sleep: sleep || undefined,
                                rhr: rhr,
                                readiness
                            }
                        }

                        // @ts-ignore
                        context.health = {
                            cycling: cyclingData,
                            biology: bioData
                        }

                        console.log(`✅ Fetched Health data (Cycling + Biology)`)
                    } catch (error) {
                        console.warn('⚠️ Apple Health integration failed:', error)
                    }
                    console.timeEnd('Apple Health')
                })()
            )
        }

        // Universal File Access (Spotlight)
        promises.push(
            (async () => {
                console.time('Universal Files')
                try {
                    const { universalFiles } = await import('../integrations/universal-files')
                    const recentFiles = await universalFiles.getRecentFiles(
                        ['/Users/username/Projects'],
                        5
                    )

                    context.files = {
                        recent: recentFiles.map(f => ({
                            name: f.name,
                            path: f.path,
                            modified: f.modified.toISOString()
                        }))
                    }

                    console.log(`✅ Fetched ${recentFiles.length} recent files from Projects & Matthew`)
                } catch (error) {
                    console.warn('⚠️ Universal File integration failed:', error)
                }
                console.timeEnd('Universal Files')
            })()
        )

        // Wait for all integrations to complete
        await Promise.all(promises)

    } catch (error) {
        console.error('Error building context:', error)
    }

    // Format context for Claude
    let contextString = "# User's Current Context\n\n"

    // Agent context
    if (context.agent && context.agent.latestMission) {
        const m = context.agent.latestMission
        contextString += `## 🚀 Antigravity Agent Status\n`
        contextString += `Latest Mission: **${m.title}**\n`
        contextString += `Status: ${m.status.toUpperCase()}\n`
        contextString += `Description: ${m.description}\n`
        if (m.result) contextString += `Result: ${m.result}\n`
        contextString += `\n`
    }

    // Recent Files Context (Universal)
    if (context.files && context.files.recent.length > 0) {
        contextString += `## 📂 Recent Files (Projects & Life)\n\n`
        context.files.recent.forEach(file => {
            contextString += `- **${file.name}**\n`
            contextString += `  Path: ${file.path}\n`
            contextString += `  Modified: ${new Date(file.modified).toLocaleString()}\n\n`
        })
    }

    // Codebase context
    if (context.codebase && context.codebase.formatted) {
        contextString += `## 💻 Codebase Structure (Cursor Integration)\n`
        contextString += `Current working directory: ${process.cwd()}\n`
        contextString += "```\n" + context.codebase.formatted + "```\n\n"
        contextString += "You have access to the project structure above. You can answer questions about where files are located.\n\n"
    }

    // Reminders context
    if (context.reminders && (context.reminders.today.length > 0 || context.reminders.upcoming.length > 0)) {
        const totalReminders = context.reminders.today.length + context.reminders.upcoming.length
        contextString += `## ✅ Reminders (${totalReminders})\n\n`

        if (context.reminders.today.length > 0) {
            contextString += `**Due Today (${context.reminders.today.length}):**\n`
            context.reminders.today.forEach(reminder => {
                const priority = reminder.priority > 0 ? ` [Priority: ${reminder.priority}]` : ''
                contextString += `- ${reminder.title}${priority}\n`
            })
            contextString += `\n`
        }

        if (context.reminders.upcoming.length > 0) {
            contextString += `**Upcoming (${context.reminders.upcoming.length}):**\n`
            context.reminders.upcoming.forEach(reminder => {
                const dueDate = new Date(reminder.dueDate).toLocaleDateString()
                contextString += `- ${reminder.title} (Due: ${dueDate})\n`
            })
            contextString += `\n`
        }
    }

    // Calendar context
    if (context.calendar && (context.calendar.today.length > 0 || context.calendar.upcoming.length > 0)) {
        const totalEvents = context.calendar.today.length + context.calendar.upcoming.length
        contextString += `## 📅 Calendar Events (${totalEvents})\n\n`

        if (context.calendar.today.length > 0) {
            contextString += `**Today (${context.calendar.today.length}):**\n`
            context.calendar.today.forEach(event => {
                const time = event.allDay ? 'All day' : new Date(event.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                contextString += `- **${event.title}** at ${time}\n`
                if (event.location) contextString += `  Location: ${event.location}\n`
            })
            contextString += `\n`
        }

        if (context.calendar.upcoming.length > 0) {
            contextString += `**Upcoming (${context.calendar.upcoming.length}):**\n`
            context.calendar.upcoming.forEach(event => {
                const date = new Date(event.start).toLocaleDateString()
                const time = event.allDay ? 'All day' : new Date(event.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                contextString += `- **${event.title}** (${date} at ${time})\n`
                if (event.location) contextString += `  Location: ${event.location}\n`
            })
            contextString += `\n`
        }
    }

    // Health context
    if (context.health && context.health.cycling.recentWorkouts.length > 0) {
        contextString += `## 🚴 Cycling Activity\n\n`
        contextString += `**Recent Workouts (${context.health.cycling.recentWorkouts.length}):**\n`
        context.health.cycling.recentWorkouts.forEach(workout => {
            const date = new Date(workout.startDate).toLocaleDateString()
            const duration = `${Math.round(workout.duration / 60)}min`
            const distance = workout.distance ? ` ${workout.distance.toFixed(1)}km` : ''
            contextString += `- ${date}: ${duration}${distance}\n`
        })

        const stats = context.health.cycling.stats
        contextString += `\n**Stats:** ${stats.totalWorkouts} total workouts`
        if (stats.daysSinceLastWorkout) {
            contextString += `, ${stats.daysSinceLastWorkout} days since last ride`
        }
        if (stats.avgFrequency) {
            contextString += `, avg every ${stats.avgFrequency} days`
        }
        contextString += `\n\n`
    }

    // Biology context
    if (context.health?.biology && (context.health.biology.hrv || context.health.biology.sleep)) {
        const bio = context.health.biology
        contextString += `## 🧬 Biological Status (Readiness: ${bio.readiness})\n\n`
        if (bio.hrv) contextString += `- HRV (7d avg): ${bio.hrv}ms\n`
        if (bio.sleep) contextString += `- Sleep (7d avg): ${bio.sleep.toFixed(1)}h\n`
        if (bio.rhr) contextString += `- Resting Heart Rate: ${bio.rhr}bpm\n`
        contextString += `\n`
    }

    // Bear notes context
    if (context.notes && context.notes.today.length > 0) {
        contextString += `## 📝 Recent Bear Notes (Direct DB Access)\n\n`
        context.notes.today.forEach(note => {
            const tags = note.tags.length > 0 ? ` [${note.tags.join(", ")}]` : ''
            // Show first 100 chars of content for context
            const preview = note.content ? note.content.substring(0, 100).replace(/\n/g, ' ') + '...' : ''
            contextString += `- **${note.title}**${tags}\n`
            if (preview) contextString += `  "${preview}"\n`
        })
        contextString += `\n`
    }

    // No data available message
    if ((!context.reminders?.today?.length && !context.reminders?.upcoming?.length) &&
        (!context.calendar?.today?.length && !context.calendar?.upcoming?.length) &&
        (!context.health?.cycling.recentWorkouts?.length) &&
        !context.notes?.today?.length &&
        !context.notes?.todos?.length &&
        !context.codebase?.structure.length &&
        !context.agent?.latestMission) {

        contextString += "## ⚠️ Limited Data Available\n\n"

        contextString += "Apple ecosystem integrations are active, but no recent data was found.\n"
        if (!hasBearToken) {
            contextString += "- Bear API token not configured (BEAR_API_TOKEN) for notes access\n"
        }
        contextString += "\nMake sure you've exported your Apple data using the export scripts.\n"
    }

    // Smart context pruning to stay under 4K tokens (roughly 12,000 characters)
    const MAX_CONTEXT_LENGTH = 8000 // Conservative limit to account for token overhead
    let prunedContext = contextString

    if (contextString.length > MAX_CONTEXT_LENGTH) {
        console.log(`📏 Context too long (${contextString.length} chars), pruning to ${MAX_CONTEXT_LENGTH}...`)

        // Keep essential sections, truncate others
        const sections = contextString.split('\n## ')
        let prunedSections: string[] = []

        // Always keep the header
        if (sections[0].startsWith('# User')) {
            prunedSections.push(sections[0])
        }

        // Process each section, keeping most important ones and truncating others
        for (let i = 1; i < sections.length; i++) {
            const section = sections[i]
            const sectionHeader = section.split('\n')[0]

            // Priority sections (keep full)
            if (sectionHeader.includes('Reminders') ||
                sectionHeader.includes('Calendar Events') ||
                sectionHeader.includes('Cycling Activity') ||
                sectionHeader.includes('Agent Status')) {
                prunedSections.push('## ' + section)
            }
            // Medium priority (truncate to 3 items)
            else if (sectionHeader.includes('Recent Bear Notes') ||
                sectionHeader.includes('Recent Files')) {
                const lines = section.split('\n')
                const truncated = lines.slice(0, 6) // Header + 3 items
                if (truncated.length < lines.length) {
                    truncated.push(`... (${lines.length - truncated.length} more items truncated)`)
                }
                prunedSections.push('## ' + truncated.join('\n'))
            }
            // Low priority (truncate heavily or skip)
            else if (sectionHeader.includes('Codebase Structure')) {
                // Skip or heavily truncate codebase
                continue
            }
        }

        prunedContext = prunedSections.join('\n\n## ')
        console.log(`✅ Pruned context to ${prunedContext.length} characters`)
    }

    // Cache the result
    contextCache.set(userId, prunedContext)

    return prunedContext
}

/**
 * Build timeline context from local exports (Calendar, Reminders, Cycling, Patterns)
 * This is the new lightweight context based on exported data
 */
export async function buildTimelineContext(): Promise<string> {
    let context = `# Timeline Context\n\n`

    try {
        // Import timeline integrations
        const { cyclingParser } = await import('../integrations/cycling-parser')
        const { remindersShortcutAdapter } = await import('../integrations/apple-reminders-shortcut-adapter')
        const { calendarAdapter } = await import('../integrations/apple-calendar-adapter')
        const { patternAnalyzer } = await import('../patterns/pattern-analyzer')

        const now = new Date()
        const today = new Date(now)
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        // TODAY
        context += `## Today (${today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })})\n\n`

        // Today's calendar events
        const todayEvents = calendarAdapter.getEventsByDateRange(today, tomorrow)
        if (todayEvents.length > 0) {
            context += `### Calendar Events (${todayEvents.length})\n`
            todayEvents.forEach(event => {
                const time = event.allDay ? 'All day' : event.startDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                context += `- **${event.title}** at ${time}\n`
                if (event.location) context += `  Location: ${event.location}\n`
            })
            context += `\n`
        } else {
            context += `No calendar events today.\n\n`
        }

        // Today's reminders
        const todayReminders = remindersShortcutAdapter.getAllReminders({ includeCompleted: false })
            .filter(r => {
                if (!r.dueDate || r.dueDate === 'missing value') return false
                const dueDate = new Date(r.dueDate)
                return dueDate.toDateString() === today.toDateString()
            })

        if (todayReminders.length > 0) {
            context += `### Reminders Due (${todayReminders.length})\n`
            todayReminders.forEach(r => {
                context += `- ${r.title}\n`
            })
            context += `\n`
        }

        // THIS WEEK
        const weekStart = new Date(today)
        weekStart.setDate(today.getDate() - today.getDay())
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 7)

        context += `## This Week (${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})\n\n`

        const weekEvents = calendarAdapter.getEventsByDateRange(weekStart, weekEnd)
        context += `Total Events: ${weekEvents.length}\n\n`

        // Find busy days
        const dayEventCounts = new Map<string, number>()
        weekEvents.forEach(event => {
            const dateKey = event.startDate.toISOString().split('T')[0]
            dayEventCounts.set(dateKey, (dayEventCounts.get(dateKey) || 0) + 1)
        })

        const busyDays: string[] = []
        const lightDays: string[] = []

        for (let i = 0; i < 7; i++) {
            const checkDate = new Date(weekStart.getTime() + i * 24 * 60 * 60 * 1000)
            const dateKey = checkDate.toISOString().split('T')[0]
            const count = dayEventCounts.get(dateKey) || 0
            const dayName = checkDate.toLocaleDateString('en-US', { weekday: 'long' })

            if (count >= 4) {
                busyDays.push(`${dayName} (${count} events)`)
            } else if (count <= 1) {
                lightDays.push(dayName)
            }
        }

        if (busyDays.length > 0) {
            context += `Busy Days: ${busyDays.join(', ')}\n`
        }
        if (lightDays.length > 0) {
            context += `Light Days: ${lightDays.join(', ')}\n`
        }
        context += `\n`

        // CYCLING ACTIVITY
        context += `## Cycling Activity\n\n`

        const stats = cyclingParser.getStats(90)
        const last30 = cyclingParser.getRecentWorkouts(30)
        const last90 = cyclingParser.getRecentWorkouts(90)

        context += `- Days Since Last Ride: ${stats.daysSinceLastWorkout || 'No recent rides'}\n`
        context += `- Last 30 Days: ${last30.length} rides\n`
        context += `- Last 90 Days: ${last90.length} rides\n`

        if (last90.length > 0) {
            const avgFrequency = Math.round(90 / last90.length)
            context += `- Average Frequency: Every ${avgFrequency} days\n`
        }
        context += `\n`

        // DISCOVERED PATTERNS
        const insights = patternAnalyzer.getInsights()

        if (insights.length > 0) {
            context += `## Discovered Patterns\n\n`
            insights.forEach((insight, i) => {
                context += `${i + 1}. **${insight.title}**: ${insight.description}\n`
                context += `   Confidence: ${Math.round(insight.confidence * 100)}%\n\n`
            })
        }

        // PRODUCTIVITY CORRELATION
        const correlation = patternAnalyzer.analyzeCyclingProductivity(90)
        if (correlation.cyclingDays >= 5) {
            context += `## Cycling-Productivity Insights\n\n`
            context += `Based on ${correlation.cyclingDays} cycling days vs ${correlation.nonCyclingDays} non-cycling days:\n`
            context += `- Tasks on Cycling Days: ${correlation.avgCompletionsOnCyclingDays} average\n`
            context += `- Tasks on Non-Cycling Days: ${correlation.avgCompletionsOnNonCyclingDays} average\n`
            context += `- Productivity Multiplier: **${correlation.productivityMultiplier}x**\n`

            if (correlation.productivityMultiplier > 1.3) {
                context += `\n💡 You are significantly more productive on days you cycle!\n`
            } else if (correlation.productivityMultiplier < 0.8) {
                context += `\n💡 Cycling days tend to be busier with fewer completed tasks (time-constrained).\n`
            }
            context += `\n`
        }

    } catch (error) {
        context += `\n⚠️ Error loading timeline data: ${error}\n`
        context += `Make sure you've exported your data using the export scripts.\n\n`
    }

    return context
}

