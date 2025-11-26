// Context builder that aggregates data from connected apps
// This will gather recent emails, calendar events, tasks, and files
// to provide Claude with relevant context for user queries

import { getBearIntegration, type BearNote } from '../integrations/bear'
import { getICloudMail } from '../integrations/icloud-mail'
import { getICloudCalendar } from '../integrations/icloud-calendar'
import { getProjectStructure, formatStructure, type FileNode } from '../integrations/cursor'
import { getLatestMission, type Mission } from '../integrations/missions'

export interface AppContext {
    emails?: {
        recent: Array<{
            subject: string
            from: string
            snippet: string
            date: string
        }>
    }
    calendar?: {
        upcomingEvents: Array<{
            title: string
            start: string
            end: string
            location?: string
        }>
    }
    tasks?: {
        todos: Array<{
            title: string
            tags: string[]
            created: string
        }>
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
    const context: AppContext = {
        emails: { recent: [] },
        calendar: { upcomingEvents: [] },
        tasks: { todos: [] },
        files: { recent: [] },
        codebase: { structure: [], formatted: '' },
        agent: { latestMission: null }
    }

    // Check which integrations are available
    const hasICloudCreds = !!(process.env.ICLOUD_EMAIL && process.env.ICLOUD_APP_PASSWORD)
    const hasBearToken = !!process.env.BEAR_API_TOKEN

    // Fetch data from all available integrations in parallel
    try {
        const promises: Promise<any>[] = []

        // Antigravity / Agent Context
        promises.push(
            (async () => {
                try {
                    // TODO: Use real user ID
                    const mission = await getLatestMission('00000000-0000-0000-0000-000000000000')
                    context.agent = { latestMission: mission }
                    if (mission) console.log(`✅ Fetched latest mission: ${mission.title} (${mission.status})`)
                } catch (error) {
                    console.warn('⚠️ Antigravity integration failed:', error)
                }
            })()
        )

        // Cursor / Codebase Context (Always available in local dev)
        promises.push(
            (async () => {
                try {
                    const structure = getProjectStructure(process.cwd(), 0, 2) // Depth 2 to keep it manageable
                    const formatted = formatStructure(structure)
                    context.codebase = { structure, formatted }
                    console.log(`✅ Fetched codebase structure (${structure.length} root items)`)
                } catch (error) {
                    console.warn('⚠️ Cursor integration failed:', error)
                }
            })()
        )

        // iCloud Mail
        if (hasICloudCreds) {
            promises.push(
                (async () => {
                    try {
                        const mail = getICloudMail()
                        const [unreadEmails, stats] = await Promise.all([
                            mail.getUnreadMessages(),
                            mail.getStats()
                        ])

                        context.emails = {
                            recent: unreadEmails.slice(0, 10).map(email => ({
                                subject: email.subject,
                                from: email.from.address,
                                snippet: email.snippet.substring(0, 150),
                                date: email.date.toISOString()
                            }))
                        }

                        console.log(`✅ Fetched ${unreadEmails.length} unread emails (${stats.unread} total unread)`)
                    } catch (error) {
                        console.warn('⚠️ iCloud Mail integration failed:', error)
                    }
                })()
            )
        }

        // iCloud Calendar
        if (hasICloudCreds) {
            promises.push(
                (async () => {
                    try {
                        const calendar = getICloudCalendar()
                        const [todayEvents, upcomingEvents] = await Promise.all([
                            calendar.getTodayEvents(),
                            calendar.listEvents(7) // Next 7 days
                        ])

                        context.calendar = {
                            upcomingEvents: upcomingEvents.slice(0, 10).map(event => ({
                                title: event.title,
                                start: event.start.toISOString(),
                                end: event.end.toISOString(),
                                location: event.location
                            }))
                        }

                        console.log(`✅ Fetched ${todayEvents.length} events today, ${upcomingEvents.length} upcoming`)
                    } catch (error) {
                        console.warn('⚠️ iCloud Calendar integration failed:', error)
                    }
                })()
            )
        }

        // Bear Notes
        if (hasBearToken) {
            promises.push(
                (async () => {
                    try {
                        const bear = getBearIntegration(process.env.BEAR_API_TOKEN!)
                        const [todayNotes, todoNotes] = await Promise.all([
                            bear.getTodayNotes(),
                            bear.getTodoNotes()
                        ])

                        context.notes = {
                            today: todayNotes,
                            todos: todoNotes
                        }

                        console.log(`✅ Fetched ${todayNotes.length} notes today, ${todoNotes.length} todo notes`)
                    } catch (error) {
                        console.warn('⚠️ Bear integration failed:', error)
                    }
                })()
            )
        }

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

    // Codebase context
    if (context.codebase && context.codebase.formatted) {
        contextString += `## 💻 Codebase Structure (Cursor Integration)\n`
        contextString += `Current working directory: ${process.cwd()}\n`
        contextString += "```\n" + context.codebase.formatted + "```\n\n"
        contextString += "You have access to the project structure above. You can answer questions about where files are located.\n\n"
    }

    // Email context
    if (context.emails && context.emails.recent.length > 0) {
        contextString += `## 📧 Unread Emails (${context.emails.recent.length})\n\n`
        context.emails.recent.forEach(email => {
            contextString += `- **${email.subject}**\n`
            contextString += `  From: ${email.from}\n`
            contextString += `  Date: ${new Date(email.date).toLocaleString()}\n`
            contextString += `  Preview: ${email.snippet}\n\n`
        })
    }

    // Calendar context
    if (context.calendar && context.calendar.upcomingEvents.length > 0) {
        contextString += `## 📅 Upcoming Calendar Events (${context.calendar.upcomingEvents.length})\n\n`
        context.calendar.upcomingEvents.forEach(event => {
            const start = new Date(event.start)
            const end = new Date(event.end)
            contextString += `- **${event.title}**\n`
            contextString += `  When: ${start.toLocaleString()} - ${end.toLocaleTimeString()}\n`
            if (event.location) {
                contextString += `  Where: ${event.location}\n`
            }
            contextString += `\n`
        })
    }

    // Tasks context
    if (context.tasks && context.tasks.todos.length > 0) {
        contextString += `## ✅ Active Tasks (${context.tasks.todos.length})\n\n`
        context.tasks.todos.forEach(task => {
            contextString += `- ${task.title}`
            if (task.tags.length > 0) {
                contextString += ` [${task.tags.join(", ")}]`
            }
            contextString += `\n`
        })
        contextString += `\n`
    }

    // Bear notes context
    if (context.notes) {
        if (context.notes.today && context.notes.today.length > 0) {
            contextString += `## 📝 Today's Notes from Bear (${context.notes.today.length})\n\n`
            context.notes.today.forEach(note => {
                const tags = note.tags.length > 0 ? ` [${note.tags.join(", ")}]` : ''
                contextString += `- **${note.title}**${tags}\n`
            })
            contextString += `\n`
        }

        if (context.notes.todos && context.notes.todos.length > 0) {
            contextString += `## ✓ Bear Todo Notes (${context.notes.todos.length})\n\n`
            context.notes.todos.forEach(note => {
                const tags = note.tags.length > 0 ? ` [${note.tags.join(", ")}]` : ''
                contextString += `- **${note.title}**${tags}\n`
            })
            contextString += `\n`
        }
    }

    // No data available message
    if (!context.emails?.recent.length &&
        !context.calendar?.upcomingEvents.length &&
        !context.tasks?.todos.length &&
        !context.notes?.today?.length &&
        !context.notes?.todos?.length &&
        !context.codebase?.structure.length &&
        !context.agent?.latestMission) {

        contextString += "## ⚠️ No Data Available\n\n"

        if (!hasICloudCreds) {
            contextString += "- iCloud credentials not configured (ICLOUD_EMAIL and ICLOUD_APP_PASSWORD)\n"
        }
        if (!hasBearToken) {
            contextString += "- Bear API token not configured (BEAR_API_TOKEN)\n"
        }

        contextString += "\nUser needs to configure their app connections to enable full functionality.\n"
    }

    return contextString
}
