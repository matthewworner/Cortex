/**
 * Morning Briefing Engine
 * 
 * Generates personalized, proactive daily briefings by synthesizing
 * the user's calendar, reminders, health data, and patterns.
 * 
 * This is the "Siri Killer" feature - the AI speaks first.
 */

import { buildContext } from './context-builder'
import { chatWithAI, Message } from './openrouter'

// =============================================================================
// TYPES
// =============================================================================

export interface MorningBriefing {
    /** The main briefing text (3-5 sentences) */
    text: string
    /** Key data points used in the briefing */
    highlights: BriefingHighlight[]
    /** Overall sentiment/urgency level */
    urgency: 'calm' | 'busy' | 'critical'
    /** Timestamp when generated */
    generatedAt: Date
    /** Time of day greeting */
    greeting: string
}

export interface BriefingHighlight {
    type: 'calendar' | 'health' | 'reminder' | 'pattern' | 'cycling'
    label: string
    value: string
    status: 'good' | 'warning' | 'critical'
}

export interface BriefingContext {
    // Calendar
    meetingCount: number
    nextMeeting?: { title: string; time: string }
    busiestTime?: string

    // Health
    hrv?: number
    hrvBaseline?: number
    sleep?: number
    readiness?: string

    // Reminders
    remindersDue: number
    overdueReminders: number

    // Cycling
    daysSinceCycling?: number
    cyclingStreak?: number

    // Patterns
    productivityPattern?: string
    burnoutRisk?: boolean
}

// =============================================================================
// CONTEXT EXTRACTION
// =============================================================================

/**
 * Extract structured data from the raw context string
 */
function extractBriefingContext(contextString: string): BriefingContext {
    const context: BriefingContext = {
        meetingCount: 0,
        remindersDue: 0,
        overdueReminders: 0,
    }

    // Parse calendar events
    const calendarMatch = contextString.match(/Calendar Events \((\d+)\)/)
    if (calendarMatch) {
        context.meetingCount = parseInt(calendarMatch[1], 10)
    }

    // Parse today's events
    const todayEventsMatch = contextString.match(/\*\*Today \((\d+)\):\*\*/)
    if (todayEventsMatch) {
        context.meetingCount = parseInt(todayEventsMatch[1], 10)
    }

    // Find next meeting
    const nextMeetingMatch = contextString.match(/- \*\*(.+?)\*\* at (.+?)(?:\n|$)/)
    if (nextMeetingMatch) {
        context.nextMeeting = {
            title: nextMeetingMatch[1],
            time: nextMeetingMatch[2],
        }
    }

    // Parse reminders
    const reminderMatch = contextString.match(/Reminders \((\d+)\)/)
    if (reminderMatch) {
        context.remindersDue = parseInt(reminderMatch[1], 10)
    }

    const dueTodayMatch = contextString.match(/\*\*Due Today \((\d+)\):\*\*/)
    if (dueTodayMatch) {
        context.remindersDue = parseInt(dueTodayMatch[1], 10)
    }

    // Parse health data
    const hrvMatch = contextString.match(/HRV.*?(\d+)ms/)
    if (hrvMatch) {
        context.hrv = parseInt(hrvMatch[1], 10)
        // Estimate baseline as 50ms if not available
        context.hrvBaseline = 52
    }

    const sleepMatch = contextString.match(/Sleep.*?(\d+\.?\d*)h/)
    if (sleepMatch) {
        context.sleep = parseFloat(sleepMatch[1])
    }

    const readinessMatch = contextString.match(/Readiness: (\w+)/)
    if (readinessMatch) {
        context.readiness = readinessMatch[1]
    }

    // Parse cycling data
    const daysSinceMatch = contextString.match(/Days Since Last Ride: (\d+)/)
    if (daysSinceMatch) {
        context.daysSinceCycling = parseInt(daysSinceMatch[1], 10)
    }

    // Parse patterns
    if (contextString.includes('productivity dip') || contextString.includes('Strained') || contextString.includes('Critical')) {
        context.burnoutRisk = true
    }

    return context
}

// =============================================================================
// BRIEFING GENERATION
// =============================================================================

/**
 * Get time-appropriate greeting
 */
function getGreeting(): string {
    const hour = new Date().getHours()

    if (hour < 5) return 'Late night'
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    if (hour < 21) return 'Good evening'
    return 'Late evening'
}

/**
 * Determine overall urgency level
 */
function determineUrgency(context: BriefingContext): 'calm' | 'busy' | 'critical' {
    // Critical conditions
    if (context.burnoutRisk) return 'critical'
    if (context.readiness === 'Critical') return 'critical'
    if (context.overdueReminders > 3) return 'critical'
    if (context.meetingCount >= 6) return 'critical'

    // Busy conditions
    if (context.meetingCount >= 4) return 'busy'
    if (context.remindersDue >= 5) return 'busy'
    if (context.readiness === 'Strained') return 'busy'
    if (context.daysSinceCycling && context.daysSinceCycling >= 5) return 'busy'

    return 'calm'
}

/**
 * Extract highlights from context
 */
function extractHighlights(context: BriefingContext): BriefingHighlight[] {
    const highlights: BriefingHighlight[] = []

    // Calendar highlight
    if (context.meetingCount > 0) {
        highlights.push({
            type: 'calendar',
            label: 'Meetings',
            value: context.meetingCount.toString(),
            status: context.meetingCount >= 5 ? 'warning' : context.meetingCount >= 7 ? 'critical' : 'good',
        })
    }

    // Health highlight
    if (context.hrv) {
        const hrvStatus = context.hrvBaseline
            ? (context.hrv >= context.hrvBaseline ? 'good' : context.hrv >= context.hrvBaseline * 0.8 ? 'warning' : 'critical')
            : 'good'

        highlights.push({
            type: 'health',
            label: 'HRV',
            value: `${context.hrv}ms`,
            status: hrvStatus,
        })
    }

    if (context.sleep) {
        highlights.push({
            type: 'health',
            label: 'Sleep',
            value: `${context.sleep.toFixed(1)}h`,
            status: context.sleep >= 7 ? 'good' : context.sleep >= 6 ? 'warning' : 'critical',
        })
    }

    // Reminders highlight
    if (context.remindersDue > 0) {
        highlights.push({
            type: 'reminder',
            label: 'Due Today',
            value: context.remindersDue.toString(),
            status: context.remindersDue >= 5 ? 'warning' : 'good',
        })
    }

    // Cycling highlight
    if (context.daysSinceCycling !== undefined) {
        highlights.push({
            type: 'cycling',
            label: 'Days Since Ride',
            value: context.daysSinceCycling.toString(),
            status: context.daysSinceCycling <= 2 ? 'good' : context.daysSinceCycling <= 4 ? 'warning' : 'critical',
        })
    }

    return highlights
}

/**
 * Generate the briefing text (local generation without AI)
 * This creates a human-quality briefing using template synthesis
 */
function generateBriefingText(context: BriefingContext, greeting: string): string {
    const parts: string[] = []
    const userName = 'Matthew' // TODO: Get from user profile

    // Opening with greeting
    parts.push(`${greeting}, ${userName}.`)

    // Calendar summary
    if (context.meetingCount > 0) {
        if (context.meetingCount >= 5) {
            parts.push(`Today looks intense with ${context.meetingCount} meetings${context.nextMeeting ? `, starting with "${context.nextMeeting.title}" at ${context.nextMeeting.time}` : ''}.`)
        } else if (context.meetingCount >= 3) {
            parts.push(`You have ${context.meetingCount} meetings today${context.nextMeeting ? `, your first is at ${context.nextMeeting.time}` : ''}.`)
        } else {
            parts.push(`Light meeting day with just ${context.meetingCount} on the calendar.`)
        }
    } else {
        parts.push('No meetings scheduled—clear focus time ahead.')
    }

    // Health insight
    if (context.hrv && context.hrvBaseline) {
        if (context.hrv < context.hrvBaseline * 0.75) {
            parts.push(`Your HRV is ${context.hrv}ms—notably below your ${context.hrvBaseline}ms baseline, suggesting lower recovery.`)
        } else if (context.hrv < context.hrvBaseline) {
            parts.push(`HRV is ${context.hrv}ms, slightly below your usual ${context.hrvBaseline}ms.`)
        }
    }

    if (context.sleep && context.sleep < 6.5) {
        parts.push(`Only ${context.sleep.toFixed(1)} hours of sleep—consider lighter cognitive work today.`)
    }

    if (context.readiness === 'Critical' || context.readiness === 'Strained') {
        parts.push(`Your readiness is ${context.readiness?.toLowerCase()}—prioritize recovery.`)
    }

    // Cycling pattern
    if (context.daysSinceCycling !== undefined && context.daysSinceCycling >= 4) {
        parts.push(`It's been ${context.daysSinceCycling} days since your last ride. Based on your patterns, a cycle today could boost afternoon productivity.`)
    }

    // Reminders
    if (context.overdueReminders > 0) {
        parts.push(`You have ${context.overdueReminders} overdue reminders that need attention.`)
    } else if (context.remindersDue > 5) {
        parts.push(`${context.remindersDue} reminders due today—batch them if possible.`)
    }

    // Burnout warning
    if (context.burnoutRisk) {
        parts.push('Pattern alert: You may be entering a productivity dip. Consider protecting focus time.')
    }

    return parts.join(' ')
}

/**
 * Generate morning briefing using AI for more natural synthesis
 */
async function generateBriefingWithAI(
    contextString: string,
    briefingContext: BriefingContext
): Promise<string> {
    const systemPrompt = `You are The Cortex, a personal intelligence system. Generate a 3-5 sentence morning briefing based on the user's data. Be concise, warm, and actionable. Speak directly to the user. Focus on:
1. What their day looks like (meetings, reminders)
2. How they're doing physically (health data if available)
3. One actionable insight based on patterns

Do NOT use bullet points or formatting. Write naturally as if speaking to a friend. Start with an appropriate time-of-day greeting.`

    try {
        const messages: Message[] = [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: `Generate my morning briefing based on this data:\n\n${contextString}` },
        ]
        const response = await chatWithAI(messages, contextString)
        return response
    } catch (error) {
        console.warn('AI briefing generation failed, using template:', error)
        // Fallback to template-based generation
        return generateBriefingText(briefingContext, getGreeting())
    }
}

// =============================================================================
// MAIN EXPORT
// =============================================================================

/**
 * Generate a complete morning briefing
 * 
 * @param userId - User ID for context fetching
 * @param useAI - Whether to use AI for text generation (default: true)
 */
export async function generateMorningBriefing(
    userId: string = 'default',
    useAI: boolean = true
): Promise<MorningBriefing> {
    // Fetch the full context
    const contextString = await buildContext(userId)

    // Extract structured data
    const briefingContext = extractBriefingContext(contextString)

    // Get greeting and urgency
    const greeting = getGreeting()
    const urgency = determineUrgency(briefingContext)

    // Extract highlights
    const highlights = extractHighlights(briefingContext)

    // Generate text
    const text = useAI
        ? await generateBriefingWithAI(contextString, briefingContext)
        : generateBriefingText(briefingContext, greeting)

    return {
        text,
        highlights,
        urgency,
        generatedAt: new Date(),
        greeting,
    }
}

/**
 * Quick briefing without AI (faster, for loading states)
 */
export function generateQuickBriefing(contextString: string): MorningBriefing {
    const briefingContext = extractBriefingContext(contextString)
    const greeting = getGreeting()

    return {
        text: generateBriefingText(briefingContext, greeting),
        highlights: extractHighlights(briefingContext),
        urgency: determineUrgency(briefingContext),
        generatedAt: new Date(),
        greeting,
    }
}
