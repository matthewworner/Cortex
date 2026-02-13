/**
 * Morning Briefing API Route
 * 
 * Generates personalized daily briefings for the user.
 * 
 * GET /api/briefing - Generate a new briefing
 * POST /api/briefing - Generate with options (useAI, refresh)
 */

import { NextRequest, NextResponse } from 'next/server'
import { generateMorningBriefing, generateQuickBriefing } from '@/lib/ai/morning-briefing'
import { buildContext } from '@/lib/ai/context-builder'

// Cache briefing for 10 minutes to avoid regenerating on every load
let cachedBriefing: {
    data: Awaited<ReturnType<typeof generateMorningBriefing>>
    timestamp: number
} | null = null

const CACHE_DURATION = 10 * 60 * 1000 // 10 minutes

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const refresh = searchParams.get('refresh') === 'true'
        const quick = searchParams.get('quick') === 'true'

        // Check cache unless refresh requested
        if (!refresh && cachedBriefing && Date.now() - cachedBriefing.timestamp < CACHE_DURATION) {
            return NextResponse.json({
                success: true,
                data: cachedBriefing.data,
                cached: true,
            })
        }

        // Quick mode - faster template-based generation
        if (quick) {
            const context = await buildContext('default')
            const briefing = generateQuickBriefing(context)

            return NextResponse.json({
                success: true,
                data: briefing,
                cached: false,
            })
        }

        // Full AI-powered briefing
        const briefing = await generateMorningBriefing('default', true)

        // Update cache
        cachedBriefing = {
            data: briefing,
            timestamp: Date.now(),
        }

        return NextResponse.json({
            success: true,
            data: briefing,
            cached: false,
        })
    } catch (error) {
        console.error('Briefing generation error:', error)

        // Try quick fallback
        try {
            const context = await buildContext('default')
            const briefing = generateQuickBriefing(context)

            return NextResponse.json({
                success: true,
                data: briefing,
                fallback: true,
            })
        } catch (fallbackError) {
            return NextResponse.json({
                success: false,
                error: 'Failed to generate briefing',
                details: error instanceof Error ? error.message : 'Unknown error',
            }, { status: 500 })
        }
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { useAI = true, refresh = false } = body

        // Check cache unless refresh requested
        if (!refresh && !useAI && cachedBriefing && Date.now() - cachedBriefing.timestamp < CACHE_DURATION) {
            return NextResponse.json({
                success: true,
                data: cachedBriefing.data,
                cached: true,
            })
        }

        const briefing = await generateMorningBriefing('default', useAI)

        // Update cache
        cachedBriefing = {
            data: briefing,
            timestamp: Date.now(),
        }

        return NextResponse.json({
            success: true,
            data: briefing,
            cached: false,
        })
    } catch (error) {
        console.error('Briefing generation error:', error)

        return NextResponse.json({
            success: false,
            error: 'Failed to generate briefing',
            details: error instanceof Error ? error.message : 'Unknown error',
        }, { status: 500 })
    }
}
