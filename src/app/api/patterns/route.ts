import { NextRequest, NextResponse } from 'next/server'
import { patternAnalyzer } from '@/lib/patterns/pattern-analyzer'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get('action') || 'insights'
        const days = parseInt(searchParams.get('days') || '90')

        switch (action) {
            case 'insights':
                // Get all pattern insights
                const insights = patternAnalyzer.getInsights()
                return NextResponse.json({
                    success: true,
                    data: insights,
                    count: insights.length
                })

            case 'cycling-productivity':
                // Detailed cycling productivity analysis
                const correlation = patternAnalyzer.analyzeCyclingProductivity(days)
                return NextResponse.json({
                    success: true,
                    data: correlation
                })

            case 'optimal-days':
                // Get recommended cycling days
                const lookAhead = parseInt(searchParams.get('lookAhead') || '7')
                const recommendations = patternAnalyzer.getOptimalCyclingDays(lookAhead)
                return NextResponse.json({
                    success: true,
                    data: recommendations
                })

            default:
                return NextResponse.json({
                    success: false,
                    error: `Unknown action: ${action}`,
                    availableActions: ['insights', 'cycling-productivity', 'optimal-days']
                }, { status: 400 })
        }
    } catch (error: any) {
        console.error('Error in patterns API:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}
