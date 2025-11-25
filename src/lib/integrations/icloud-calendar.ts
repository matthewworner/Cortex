/**
 * iCloud Calendar Integration using CalDAV
 * 
 * Works with iCloud Calendar using App-Specific Passwords
 * No Apple Developer account required!
 */

import { DAVClient, DAVCalendar, DAVCalendarObject } from 'tsdav'
import ICAL from 'ical.js'

export interface CalendarEvent {
    id: string
    title: string
    description?: string
    location?: string
    start: Date
    end: Date
    allDay: boolean
    attendees?: Array<{
        name?: string
        email: string
        status?: 'accepted' | 'declined' | 'tentative' | 'needs-action'
    }>
    recurrence?: string
    calendarId: string
}

export interface CreateEventOptions {
    title: string
    description?: string
    location?: string
    start: Date
    end: Date
    allDay?: boolean
    attendees?: string[]
    calendarId?: string
}

/**
 * iCloud Calendar Integration Class
 * 
 * Uses CalDAV protocol to access iCloud Calendar
 * Requires App-Specific Password from appleid.apple.com
 */
export class ICloudCalendarIntegration {
    private client: DAVClient
    private email: string
    private calendars: DAVCalendar[] = []

    constructor(email: string, appSpecificPassword: string) {
        this.email = email

        this.client = new DAVClient({
            serverUrl: 'https://caldav.icloud.com',
            credentials: {
                username: email,
                password: appSpecificPassword
            },
            authMethod: 'Basic',
            defaultAccountType: 'caldav'
        })
    }

    /**
     * Initialize and fetch calendars
     */
    private async ensureConnected(): Promise<void> {
        if (this.calendars.length === 0) {
            await this.client.login()
            this.calendars = await this.client.fetchCalendars()
        }
    }

    /**
     * Parse iCal data to CalendarEvent
     */
    private parseICalToEvent(icalData: string, calendarId: string): CalendarEvent | null {
        try {
            const jcalData = ICAL.parse(icalData)
            const comp = new ICAL.Component(jcalData)
            const vevent = comp.getFirstSubcomponent('vevent')

            if (!vevent) return null

            const event = new ICAL.Event(vevent)

            return {
                id: event.uid,
                title: event.summary || '(No Title)',
                description: event.description || undefined,
                location: event.location || undefined,
                start: event.startDate.toJSDate(),
                end: event.endDate.toJSDate(),
                allDay: !event.startDate.isDate ? false : true,
                attendees: this.parseAttendees(vevent),
                recurrence: this.parseRecurrence(vevent),
                calendarId
            }
        } catch (error) {
            console.error('Failed to parse iCal data:', error)
            return null
        }
    }

    /**
     * Parse attendees from vevent component
     */
    private parseAttendees(vevent: ICAL.Component): CalendarEvent['attendees'] {
        const attendees: CalendarEvent['attendees'] = []
        const attendeeProps = vevent.getAllProperties('attendee')

        for (const prop of attendeeProps) {
            const email = prop.getFirstValue()?.toString().replace('mailto:', '') || ''
            const name = prop.getParameter('cn')?.toString()
            const partstat = prop.getParameter('partstat')?.toString().toLowerCase()

            let status: 'accepted' | 'declined' | 'tentative' | 'needs-action' = 'needs-action'
            if (partstat === 'accepted') status = 'accepted'
            else if (partstat === 'declined') status = 'declined'
            else if (partstat === 'tentative') status = 'tentative'

            attendees.push({ email, name, status })
        }

        return attendees.length > 0 ? attendees : undefined
    }

    /**
     * Parse recurrence rule
     */
    private parseRecurrence(vevent: ICAL.Component): string | undefined {
        const rrule = vevent.getFirstProperty('rrule')
        return rrule ? rrule.getFirstValue()?.toString() : undefined
    }

    /**
     * Create iCal string from event options
     */
    private createICalString(options: CreateEventOptions): string {
        const cal = new ICAL.Component(['vcalendar', [], []])
        cal.updatePropertyWithValue('prodid', '-//Spec Assistant//EN')
        cal.updatePropertyWithValue('version', '2.0')

        const vevent = new ICAL.Component('vevent')
        const event = new ICAL.Event(vevent)

        event.uid = `${Date.now()}@spec-assistant`
        event.summary = options.title
        if (options.description) event.description = options.description
        if (options.location) event.location = options.location

        // Set dates
        event.startDate = ICAL.Time.fromJSDate(options.start, false)
        event.endDate = ICAL.Time.fromJSDate(options.end, false)

        // Add attendees
        if (options.attendees && options.attendees.length > 0) {
            for (const email of options.attendees) {
                const attendee = vevent.addPropertyWithValue('attendee', `mailto:${email}`)
                attendee.setParameter('rsvp', 'TRUE')
                attendee.setParameter('partstat', 'NEEDS-ACTION')
            }
        }

        cal.addSubcomponent(vevent)
        return cal.toString()
    }

    /**
     * List all available calendars
     */
    async listCalendars(): Promise<Array<{ id: string; name: string; color?: string }>> {
        await this.ensureConnected()

        return this.calendars.map(cal => ({
            id: cal.url,
            name: typeof cal.displayName === 'string' ? cal.displayName : 'Unnamed Calendar',
            color: cal.calendarColor
        }))
    }

    /**
     * List upcoming events
     * @param daysAhead - Number of days to look ahead (default: 30)
     * @param calendarId - Optional specific calendar ID
     */
    async listEvents(daysAhead: number = 30, calendarId?: string): Promise<CalendarEvent[]> {
        await this.ensureConnected()

        const calendarsToSearch = calendarId
            ? this.calendars.filter(cal => cal.url === calendarId)
            : this.calendars

        const now = new Date()
        const end = new Date()
        end.setDate(end.getDate() + daysAhead)

        const allEvents: CalendarEvent[] = []

        for (const calendar of calendarsToSearch) {
            try {
                const objects = await this.client.fetchCalendarObjects({
                    calendar,
                    timeRange: {
                        start: now.toISOString(),
                        end: end.toISOString()
                    }
                })

                for (const obj of objects) {
                    const event = this.parseICalToEvent(obj.data, calendar.url)
                    if (event) allEvents.push(event)
                }
            } catch (error) {
                console.error(`Failed to fetch from calendar ${calendar.displayName}:`, error)
            }
        }

        // Sort by start date
        return allEvents.sort((a, b) => a.start.getTime() - b.start.getTime())
    }

    /**
     * Get today's events
     */
    async getTodayEvents(): Promise<CalendarEvent[]> {
        await this.ensureConnected()

        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        const allEvents: CalendarEvent[] = []

        for (const calendar of this.calendars) {
            try {
                const objects = await this.client.fetchCalendarObjects({
                    calendar,
                    timeRange: {
                        start: today.toISOString(),
                        end: tomorrow.toISOString()
                    }
                })

                for (const obj of objects) {
                    const event = this.parseICalToEvent(obj.data, calendar.url)
                    if (event) allEvents.push(event)
                }
            } catch (error) {
                console.error(`Failed to fetch from calendar ${calendar.displayName}:`, error)
            }
        }

        return allEvents.sort((a, b) => a.start.getTime() - b.start.getTime())
    }

    /**
     * Get a specific event by ID
     */
    async getEvent(id: string): Promise<CalendarEvent | null> {
        await this.ensureConnected()

        for (const calendar of this.calendars) {
            try {
                const objects = await this.client.fetchCalendarObjects({
                    calendar
                })

                for (const obj of objects) {
                    const event = this.parseICalToEvent(obj.data, calendar.url)
                    if (event && event.id === id) {
                        return event
                    }
                }
            } catch (error) {
                console.error('Error fetching event:', error)
            }
        }

        return null
    }

    /**
     * Create a new calendar event
     */
    async createEvent(options: CreateEventOptions): Promise<string | null> {
        await this.ensureConnected()

        // Use specified calendar or default to first calendar
        const calendar = options.calendarId
            ? this.calendars.find(cal => cal.url === options.calendarId)
            : this.calendars[0]

        if (!calendar) {
            throw new Error('No calendar available')
        }

        try {
            const icalString = this.createICalString(options)
            const filename = `${Date.now()}.ics`

            await this.client.createCalendarObject({
                calendar,
                filename,
                iCalString: icalString
            })

            return `${Date.now()}@spec-assistant`
        } catch (error) {
            console.error('Failed to create event:', error)
            return null
        }
    }

    /**
     * Update an existing event
     * Note: This is a simplified implementation - finds and replaces the event
     */
    async updateEvent(id: string, updates: Partial<CreateEventOptions>): Promise<boolean> {
        await this.ensureConnected()

        // Find the event
        const existingEvent = await this.getEvent(id)
        if (!existingEvent) return false

        // Delete old event
        await this.deleteEvent(id)

        // Create new event with updates
        const newEventData: CreateEventOptions = {
            title: updates.title || existingEvent.title,
            description: updates.description !== undefined ? updates.description : existingEvent.description,
            location: updates.location !== undefined ? updates.location : existingEvent.location,
            start: updates.start || existingEvent.start,
            end: updates.end || existingEvent.end,
            allDay: updates.allDay !== undefined ? updates.allDay : existingEvent.allDay,
            calendarId: existingEvent.calendarId
        }

        const newId = await this.createEvent(newEventData)
        return newId !== null
    }

    /**
     * Delete an event
     */
    async deleteEvent(id: string): Promise<boolean> {
        await this.ensureConnected()

        for (const calendar of this.calendars) {
            try {
                const objects = await this.client.fetchCalendarObjects({
                    calendar
                })

                for (const obj of objects) {
                    const event = this.parseICalToEvent(obj.data, calendar.url)
                    if (event && event.id === id) {
                        await this.client.deleteCalendarObject({
                            calendarObject: obj
                        })
                        return true
                    }
                }
            } catch (error) {
                console.error('Error deleting event:', error)
            }
        }

        return false
    }

    /**
     * Search events by title
     */
    async searchEvents(query: string, daysAhead: number = 90): Promise<CalendarEvent[]> {
        const allEvents = await this.listEvents(daysAhead)
        const lowercaseQuery = query.toLowerCase()

        return allEvents.filter(event =>
            event.title.toLowerCase().includes(lowercaseQuery) ||
            event.description?.toLowerCase().includes(lowercaseQuery) ||
            event.location?.toLowerCase().includes(lowercaseQuery)
        )
    }
}

/**
 * Helper function to create a singleton instance
 */
let icloudCalendarInstance: ICloudCalendarIntegration | null = null

export function getICloudCalendar(email?: string, password?: string): ICloudCalendarIntegration {
    if (!icloudCalendarInstance) {
        const emailAddr = email || process.env.ICLOUD_EMAIL || ''
        const pass = password || process.env.ICLOUD_APP_PASSWORD || ''

        if (!emailAddr || !pass) {
            throw new Error('iCloud email and app-specific password are required')
        }

        icloudCalendarInstance = new ICloudCalendarIntegration(emailAddr, pass)
    }

    return icloudCalendarInstance
}
