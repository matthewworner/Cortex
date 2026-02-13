import { NextRequest, NextResponse } from 'next/server'
import { unifiedTimeline } from '@/lib/integrations/unified-timeline'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get('action') || 'timeline'
        const sources = searchParams.get('sources')?.split(',')
        const limit = parseInt(searchParams.get('limit') || '100')
        const offset = parseInt(searchParams.get('offset') || '0')
        const days = parseInt(searchParams.get('days') || '7')

        switch (action) {
            case 'timeline':
                // Use unified timeline's default date range (current year)
                const timeline = await unifiedTimeline.getTimeline({
                    sources,
                    limit,
                    offset
                })

                return NextResponse.json({
                    success: true,
                    data: timeline,
                    count: timeline.length,
                    query: {
                        sources: sources || ['all'],
                        limit,
                        offset
                    }
                })

            case 'today':
                const todayTimeline = await unifiedTimeline.getToday()
                return NextResponse.json({
                    success: true,
                    data: todayTimeline,
                    count: todayTimeline.length
                })

            case 'week':
                const weekTimeline = await unifiedTimeline.getThisWeek()
                return NextResponse.json({
                    success: true,
                    data: weekTimeline,
                    count: weekTimeline.length
                })

            case 'stats':
                const startDateStats = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
                const endDateStats = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

                const stats = await unifiedTimeline.getStatistics({
                    startDate: startDateStats,
                    endDate: endDateStats,
                    sources
                })

                return NextResponse.json({
                    success: true,
                    data: stats
                })

            case 'range':
                const start = searchParams.get('start')
                const end = searchParams.get('end')

                if (!start || !end) {
                    return NextResponse.json({
                        success: false,
                        error: 'start and end dates required for range query'
                    }, { status: 400 })
                }

                const rangeTimeline = await unifiedTimeline.getTimeline({
                    startDate: new Date(start),
                    endDate: new Date(end),
                    sources,
                    limit,
                    offset
                })

                return NextResponse.json({
                    success: true,
                    data: rangeTimeline,
                    count: rangeTimeline.length,
                    query: {
                        startDate: start,
                        endDate: end,
                        sources: sources || ['all']
                    }
                })

            default:
                return NextResponse.json({
                    success: false,
                    error: `Unknown action: ${action}`,
                    availableActions: ['timeline', 'today', 'week', 'stats', 'range']
                }, { status: 400 })
        }
    } catch (error: any) {
        console.error('Error in unified timeline API:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}

