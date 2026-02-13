import { NextRequest, NextResponse } from 'next/server'
import { healthParser } from '@/lib/integrations/apple-health-parser'
import { cyclingParser } from '@/lib/integrations/cycling-parser'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get('action') || 'info'
        const days = parseInt(searchParams.get('days') || '30')

        switch (action) {
            case 'info':
                const available = healthParser.isAvailable()
                return NextResponse.json({
                    success: true,
                    data: {
                        available,
                        message: available
                            ? 'Health data export found and ready'
                            : 'No Health export found',
                        instructions: available
                            ? null
                            : healthParser.getExportInstructions()
                    }
                })

            case 'export-instructions':
                return NextResponse.json({
                    success: true,
                    instructions: healthParser.getExportInstructions()
                })

            case 'cycling':
                const workouts = cyclingParser.getRecentWorkouts(days)
                const stats = cyclingParser.getStats(days)

                return NextResponse.json({
                    success: true,
                    data: {
                        workouts,
                        count: workouts.length,
                        daysSinceLastWorkout: stats.daysSinceLastWorkout,
                        period: `last ${days} days`
                    }
                })

            case 'cycling-stats':
                const cyclingStats = cyclingParser.getStats(days)

                return NextResponse.json({
                    success: true,
                    data: {
                        ...cyclingStats,
                        unit: 'minutes'
                    }
                })

            case 'hrv':
                const avgHRV = await healthParser.getAverageHRV(days)
                return NextResponse.json({
                    success: true,
                    data: {
                        averageHRV: avgHRV,
                        period: `last ${days} days`,
                        unit: 'ms',
                        interpretation: avgHRV
                            ? avgHRV > 60 ? 'Good recovery' : avgHRV > 40 ? 'Moderate' : 'Low - potential stress'
                            : null
                    }
                })

            case 'sleep':
                const avgSleep = await healthParser.getAverageSleep(days)
                return NextResponse.json({
                    success: true,
                    data: {
                        averageSleep: avgSleep,
                        period: `last ${days} days`,
                        unit: 'hours',
                        quality: avgSleep
                            ? avgSleep >= 7 ? 'Good' : avgSleep >= 6 ? 'Fair' : 'Poor'
                            : null
                    }
                })

            case 'summary':
                const summaryStats = cyclingParser.getStats(30)

                return NextResponse.json({
                    success: true,
                    data: {
                        cycling: {
                            workoutsLast30Days: summaryStats.totalWorkouts,
                            daysSinceLastWorkout: summaryStats.daysSinceLastWorkout
                        },
                        hrv: {
                            average7Days: null,
                            status: 'N/A - sleep data disabled'
                        },
                        sleep: {
                            average7Days: null,
                            quality: 'N/A - sleep data disabled'
                        }
                    }
                })

            case 'full':
                // Use a smaller date range for full export to avoid timeout
                const oneYearAgo = new Date()
                oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1)
                const exportData = await healthParser.parseExport({ minDate: oneYearAgo })
                if (!exportData) {
                    return NextResponse.json({
                        success: false,
                        error: 'No Health export found'
                    }, { status: 404 })
                }

                return NextResponse.json({
                    success: true,
                    data: exportData
                })

            default:
                return NextResponse.json({
                    success: false,
                    error: `Unknown action: ${action}`,
                    availableActions: ['info', 'export-instructions', 'cycling', 'cycling-stats', 'hrv', 'sleep', 'summary', 'full']
                }, { status: 400 })
        }
    } catch (error: any) {
        console.error('Error in health API:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}
