import { NextRequest, NextResponse } from 'next/server'
import { buildTimelineContext } from '@/lib/ai/context-builder'

export async function GET(_request: NextRequest) {
    try {
        const context = await buildTimelineContext()

        return NextResponse.json({
            success: true,
            context,
            // Also return as plain text for easy copying
            text: context
        })
    } catch (error) {
        console.error('Error building AI context:', error)
        return NextResponse.json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to build context'
        }, { status: 500 })
    }
}
