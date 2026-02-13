import { NextRequest, NextResponse } from 'next/server'
import { nudgeGenerator } from '@/lib/nudges/nudge-generator'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get('action') || 'top'
        const limit = parseInt(searchParams.get('limit') || '3')

        switch (action) {
            case 'all':
                // Get all nudges
                const allNudges = await nudgeGenerator.generateNudges()
                return NextResponse.json({
                    success: true,
                    data: allNudges,
                    count: allNudges.length
                })

            case 'top':
                // Get top priority nudges
                const topNudges = await nudgeGenerator.getTopNudges(limit)
                return NextResponse.json({
                    success: true,
                    data: topNudges,
                    count: topNudges.length
                })

            case 'by-type':
                // Get nudges by type
                const type = searchParams.get('type') as any
                if (!type) {
                    return NextResponse.json({
                        success: false,
                        error: 'type parameter required'
                    }, { status: 400 })
                }

                const typeNudges = await nudgeGenerator.getNudgesByType(type)
                return NextResponse.json({
                    success: true,
                    data: typeNudges,
                    count: typeNudges.length
                })

            default:
                return NextResponse.json({
                    success: false,
                    error: `Unknown action: ${action}`,
                    availableActions: ['all', 'top', 'by-type']
                }, { status: 400 })
        }
    } catch (error: any) {
        console.error('Error in nudges API:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}
