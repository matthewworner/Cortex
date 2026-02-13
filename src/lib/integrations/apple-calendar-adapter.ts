import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'

export interface CalendarEvent {
    title: string
    startDate: Date
    endDate: Date
    calendar: string
    allDay: boolean
    location?: string
    description?: string
}

export interface CalendarExport {
    exportDate: string
    events: CalendarEvent[]
}

export class AppleCalendarAdapter {
    private exportPath: string

    constructor() {
        this.exportPath = join(homedir(), '.cortex', 'calendar-export.json')
    }

    /**
     * Parse AppleScript date format to JavaScript Date
     * Format: "Wednesday, 10 December 2025 at 9:00:00 am"
     */
    private parseAppleScriptDate(dateStr: string): Date {
        if (!dateStr || dateStr === 'missing value') {
            return new Date()
        }

        // Try standard Date parsing first
        const standardDate = new Date(dateStr)
        if (!isNaN(standardDate.getTime())) {
            return standardDate
        }

        // Parse AppleScript format: "Wednesday, 10 December 2025 at 9:00:00 am"
        const match = dateStr.match(/(\d+)\s+(\w+)\s+(\d+)\s+at\s+(\d+):(\d+):(\d+)\s+(am|pm)/i)
        if (match) {
            const [, day, month, year, hour, minute, second, ampm] = match
            const months: Record<string, number> = {
                january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
                july: 6, august: 7, september: 8, october: 9, november: 10, december: 11
            }

            let hours = parseInt(hour)
            if (ampm.toLowerCase() === 'pm' && hours !== 12) hours += 12
            if (ampm.toLowerCase() === 'am' && hours === 12) hours = 0

            return new Date(
                parseInt(year),
                months[month.toLowerCase()],
                parseInt(day),
                hours,
                parseInt(minute),
                parseInt(second)
            )
        }

        // Fallback
        return new Date()
    }

    /**
     * Read the latest calendar export
     */
    readExport(): CalendarExport | null {
        try {
            if (!existsSync(this.exportPath)) {
                console.log('No calendar export found at:', this.exportPath)
                return null
            }

            const data = readFileSync(this.exportPath, 'utf-8')
            const parsed = JSON.parse(data)

            // Convert date strings to Date objects
            if (parsed.events) {
                parsed.events = parsed.events.map((evt: any) => ({
                    ...evt,
                    startDate: this.parseAppleScriptDate(evt.startDate),
                    endDate: this.parseAppleScriptDate(evt.endDate)
                }))
            }

            return parsed as CalendarExport
        } catch (error) {
            console.error('Error reading calendar export:', error)
            return null
        }
    }

    /**
     * Get all events
     */
    getAllEvents(): CalendarEvent[] {
        const exportData = this.readExport()
        if (!exportData) return []
        return exportData.events
    }

    /**
     * Get today's events
     */
    getTodaysEvents(): CalendarEvent[] {
        const events = this.getAllEvents()
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        return events.filter(evt => {
            return evt.startDate >= today && evt.startDate < tomorrow
        }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    }

    /**
     * Get this week's events
     */
    getThisWeeksEvents(): CalendarEvent[] {
        const events = this.getAllEvents()
        const now = new Date()
        const startOfWeek = new Date(now)
        startOfWeek.setDate(now.getDate() - now.getDay()) // Sunday
        startOfWeek.setHours(0, 0, 0, 0)

        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 7)

        return events.filter(evt => {
            return evt.startDate >= startOfWeek && evt.startDate < endOfWeek
        }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    }

    /**
     * Get upcoming events (next N days)
     */
    getUpcomingEvents(days: number = 7): CalendarEvent[] {
        const events = this.getAllEvents()
        const now = new Date()
        const future = new Date(now)
        future.setDate(now.getDate() + days)

        return events.filter(evt => {
            return evt.startDate >= now && evt.startDate < future
        }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    }

    /**
     * Get events by date range
     */
    getEventsByDateRange(startDate: Date, endDate: Date): CalendarEvent[] {
        const events = this.getAllEvents()
        return events.filter(evt => {
            return evt.startDate >= startDate && evt.startDate < endDate
        }).sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    }

    /**
     * Get all calendars
     */
    getAllCalendars(): string[] {
        const events = this.getAllEvents()
        const calendarsSet = new Set(events.map(evt => evt.calendar))
        return Array.from(calendarsSet) as string[]
    }

    /**
     * Get events by calendar
     */
    getEventsByCalendar(calendarName: string): CalendarEvent[] {
        const events = this.getAllEvents()
        return events.filter(evt => evt.calendar === calendarName)
            .sort((a, b) => a.startDate.getTime() - b.startDate.getTime())
    }

    /**
     * Search events
     */
    searchEvents(query: string): CalendarEvent[] {
        const events = this.getAllEvents()
        const lowerQuery = query.toLowerCase()

        return events.filter(evt => {
            const titleMatch = evt.title.toLowerCase().includes(lowerQuery)
            const descMatch = evt.description?.toLowerCase().includes(lowerQuery)
            const locationMatch = evt.location?.toLowerCase().includes(lowerQuery)
            return titleMatch || descMatch || locationMatch
        })
    }

    /**
     * Get statistics
     */
    getStatistics() {
        const events = this.getAllEvents()
        const todayEvents = this.getTodaysEvents()
        const weekEvents = this.getThisWeeksEvents()
        const upcoming7Days = this.getUpcomingEvents(7)

        const allDayEvents = events.filter(evt => evt.allDay).length
        const timedEvents = events.length - allDayEvents

        return {
            total: events.length,
            today: todayEvents.length,
            thisWeek: weekEvents.length,
            next7Days: upcoming7Days.length,
            allDay: allDayEvents,
            timed: timedEvents,
            calendars: this.getAllCalendars().length
        }
    }

    /**
     * Check if export is available
     */
    isAvailable(): boolean {
        return existsSync(this.exportPath)
    }

    /**
     * Get export age
     */
    getExportAge(): number | null {
        const exportData = this.readExport()
        if (!exportData) return null

        const exportDate = new Date(exportData.exportDate)
        const now = new Date()
        const diffMs = now.getTime() - exportDate.getTime()
        return diffMs / (1000 * 60 * 60) // hours
    }

    /**
     * Get info
     */
    getInfo() {
        const age = this.getExportAge()
        return {
            path: this.exportPath,
            available: this.isAvailable(),
            lastExport: age !== null ? `${age.toFixed(1)} hours ago` : 'never',
            needsUpdate: age !== null && age > 24,
            stats: this.getStatistics()
        }
    }
}

// Export singleton
export const calendarAdapter = new AppleCalendarAdapter()
