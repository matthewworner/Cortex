import { NextRequest, NextResponse } from 'next/server'
import { calendarAdapter } from '@/lib/integrations/apple-calendar-adapter'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get('action') || 'today'
        const days = parseInt(searchParams.get('days') || '7')
        const calendar = searchParams.get('calendar')
        const query = searchParams.get('q')

        switch (action) {
            case 'all':
                const allEvents = calendarAdapter.getAllEvents()
                return NextResponse.json({
                    success: true,
                    data: allEvents,
                    count: allEvents.length
                })

            case 'today':
                const todayEvents = calendarAdapter.getTodaysEvents()
                return NextResponse.json({
                    success: true,
                    data: todayEvents,
                    count: todayEvents.length
                })

            case 'week':
                const weekEvents = calendarAdapter.getThisWeeksEvents()
                return NextResponse.json({
                    success: true,
                    data: weekEvents,
                    count: weekEvents.length
                })

            case 'upcoming':
                const upcoming = calendarAdapter.getUpcomingEvents(days)
                return NextResponse.json({
                    success: true,
                    data: upcoming,
                    count: upcoming.length,
                    days
                })

            case 'calendars':
                const calendars = calendarAdapter.getAllCalendars()
                return NextResponse.json({
                    success: true,
                    data: calendars,
                    count: calendars.length
                })

            case 'by-calendar':
                if (!calendar) {
                    return NextResponse.json({
                        success: false,
                        error: 'Calendar name required'
                    }, { status: 400 })
                }
                const calEvents = calendarAdapter.getEventsByCalendar(calendar)
                return NextResponse.json({
                    success: true,
                    data: calEvents,
                    count: calEvents.length,
                    calendar
                })

            case 'search':
                if (!query) {
                    return NextResponse.json({
                        success: false,
                        error: 'Query parameter "q" is required for search'
                    }, { status: 400 })
                }
                const results = calendarAdapter.searchEvents(query)
                return NextResponse.json({
                    success: true,
                    data: results,
                    count: results.length,
                    query
                })

            case 'stats':
                const stats = calendarAdapter.getStatistics()
                return NextResponse.json({
                    success: true,
                    data: stats
                })

            case 'info':
                const info = calendarAdapter.getInfo()
                return NextResponse.json({
                    success: true,
                    data: info
                })

            default:
                return NextResponse.json({
                    success: false,
                    error: `Unknown action: ${action}`,
                    availableActions: ['all', 'today', 'week', 'upcoming', 'calendars', 'by-calendar', 'search', 'stats', 'info']
                }, { status: 400 })
        }
    } catch (error: any) {
        console.error('Error in calendar API:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}
