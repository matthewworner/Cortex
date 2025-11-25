import { getICloudMail } from './icloud-mail'
import { getICloudCalendar } from './icloud-calendar'
import { getBearIntegration } from './bear'

export interface Nudge {
    id: string
    type: 'urgent' | 'followup' | 'conflict' | 'reminder' | 'suggestion'
    icon: string
    iconColor: string
    title: string
    description: string
    actions: Array<{ label: string; primary: boolean; action?: string }>
    hasIndicator: boolean
    priority: number
}

export async function generateNudges(): Promise<Nudge[]> {
    const nudges: Nudge[] = []

    try {
        // Check for iCloud Mail nudges
        if (process.env.ICLOUD_EMAIL && process.env.ICLOUD_APP_PASSWORD) {
            const mail = getICloudMail()
            const unreadEmails = await mail.getUnreadMessages().catch(() => [])

            // Find emails older than 3 days that need follow-up
            const oldUnreadEmails = unreadEmails.filter(email => {
                const daysSince = (Date.now() - email.date.getTime()) / (1000 * 60 * 60 * 24)
                return daysSince >= 3
            })

            if (oldUnreadEmails.length > 0) {
                const oldestEmail = oldUnreadEmails[0]
                nudges.push({
                    id: `email-followup-${oldestEmail.id}`,
                    type: 'followup',
                    icon: 'Users',
                    iconColor: 'text-neon-cyan',
                    title: `Follow up: ${oldestEmail.from.name || oldestEmail.from.address}`,
                    description: `Email from ${Math.floor((Date.now() - oldestEmail.date.getTime()) / (1000 * 60 * 60 * 24))} days ago: "${oldestEmail.subject}". Draft a reply?`,
                    actions: [
                        { label: 'Draft Reply', primary: true, action: 'draft-reply' },
                        { label: 'Mark as Done', primary: false, action: 'mark-done' }
                    ],
                    hasIndicator: false,
                    priority: 2
                })
            }

            // Check for urgent keywords in recent emails
            const urgentEmails = unreadEmails.filter(email =>
                /urgent|asap|important|deadline|critical/i.test(email.subject) ||
                /urgent|asap|important|deadline|critical/i.test(email.snippet)
            )

            if (urgentEmails.length > 0) {
                const urgentEmail = urgentEmails[0]
                nudges.push({
                    id: `email-urgent-${urgentEmail.id}`,
                    type: 'urgent',
                    icon: 'AlertTriangle',
                    iconColor: 'text-yellow-400',
                    title: `Urgent: ${urgentEmail.subject}`,
                    description: `From ${urgentEmail.from.name || urgentEmail.from.address}: ${urgentEmail.snippet.substring(0, 100)}...`,
                    actions: [
                        { label: 'Read Now', primary: true, action: 'read-email' },
                        { label: 'Dismiss', primary: false, action: 'dismiss' }
                    ],
                    hasIndicator: true,
                    priority: 1
                })
            }
        }

        // Check for calendar conflicts and upcoming events
        if (process.env.ICLOUD_EMAIL && process.env.ICLOUD_APP_PASSWORD) {
            const calendar = getICloudCalendar()
            const todayEvents = await calendar.getTodayEvents().catch(() => [])

            // Check for overlapping events today
            for (let i = 0; i < todayEvents.length - 1; i++) {
                const event1 = todayEvents[i]
                const event2 = todayEvents[i + 1]

                if (event1.end > event2.start) {
                    nudges.push({
                        id: `conflict-${event1.id}-${event2.id}`,
                        type: 'conflict',
                        icon: 'Calendar',
                        iconColor: 'text-pink-400',
                        title: 'Scheduling Conflict Detected',
                        description: `"${event1.title}" and "${event2.title}" overlap. Reschedule one?`,
                        actions: [
                            { label: 'Reschedule', primary: true, action: 'reschedule' },
                            { label: 'Ignore', primary: false, action: 'ignore' }
                        ],
                        hasIndicator: false,
                        priority: 2
                    })
                    break // Only show one conflict at a time
                }
            }

            // Check for events happening soon (within 1 hour)
            const soonEvents = todayEvents.filter(event => {
                const minutesUntil = (event.start.getTime() - Date.now()) / (1000 * 60)
                return minutesUntil > 0 && minutesUntil <= 60
            })

            if (soonEvents.length > 0) {
                const nextEvent = soonEvents[0]
                const minutesUntil = Math.floor((nextEvent.start.getTime() - Date.now()) / (1000 * 60))
                nudges.push({
                    id: `reminder-${nextEvent.id}`,
                    type: 'reminder',
                    icon: 'Bell',
                    iconColor: 'text-yellow-400',
                    title: `Upcoming: ${nextEvent.title}`,
                    description: `Starting in ${minutesUntil} minutes at ${nextEvent.location || 'your calendar'}`,
                    actions: [
                        { label: 'View Details', primary: true, action: 'view-event' },
                        { label: 'Dismiss', primary: false, action: 'dismiss' }
                    ],
                    hasIndicator: true,
                    priority: 1
                })
            }
        }

        // Check for Bear Notes todos
        if (process.env.BEAR_API_TOKEN) {
            const bear = getBearIntegration(process.env.BEAR_API_TOKEN)
            const todoNotes = await bear.getTodoNotes().catch(() => [])

            // Find notes with "deadline" or "due" in title
            const deadlineNotes = todoNotes.filter(note =>
                /deadline|due|urgent/i.test(note.title)
            )

            if (deadlineNotes.length > 0) {
                const deadlineNote = deadlineNotes[0]
                nudges.push({
                    id: `note-deadline-${deadlineNote.identifier}`,
                    type: 'urgent',
                    icon: 'AlertTriangle',
                    iconColor: 'text-yellow-400',
                    title: `Note: ${deadlineNote.title}`,
                    description: 'This note mentions a deadline. Would you like me to help organize it?',
                    actions: [
                        { label: 'Open Note', primary: true, action: 'open-note' },
                        { label: 'Dismiss', primary: false, action: 'dismiss' }
                    ],
                    hasIndicator: true,
                    priority: 1
                })
            }
        }

    } catch (error) {
        console.error('Error generating nudges:', error)
    }

    // Sort by priority (lower number = higher priority)
    nudges.sort((a, b) => a.priority - b.priority)

    // Limit to top 5 nudges
    return nudges.slice(0, 5)
}
