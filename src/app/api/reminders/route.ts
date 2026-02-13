import { NextRequest, NextResponse } from 'next/server'
import { remindersShortcutAdapter } from '@/lib/integrations/apple-reminders-shortcut-adapter'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const action = searchParams.get('action') || 'all'
        const query = searchParams.get('q')
        const includeCompleted = searchParams.get('includeCompleted') === 'true'
        const days = parseInt(searchParams.get('days') || '7')

        switch (action) {
            case 'all':
                const reminders = remindersShortcutAdapter.getAllReminders({ includeCompleted })
                return NextResponse.json({
                    success: true,
                    data: reminders,
                    count: reminders.length
                })

            case 'lists':
                const lists = remindersShortcutAdapter.getAllLists()
                return NextResponse.json({
                    success: true,
                    data: lists,
                    count: lists.length
                })

            case 'today':
                const dueToday = remindersShortcutAdapter.getRemindersDueToday()
                return NextResponse.json({
                    success: true,
                    data: dueToday,
                    count: dueToday.length
                })

            case 'overdue':
                const overdue = remindersShortcutAdapter.getOverdueReminders()
                return NextResponse.json({
                    success: true,
                    data: overdue,
                    count: overdue.length
                })

            case 'completed':
                const completed = remindersShortcutAdapter.getRecentlyCompleted(days)
                return NextResponse.json({
                    success: true,
                    data: completed,
                    count: completed.length,
                    days
                })

            case 'search':
                if (!query) {
                    return NextResponse.json({
                        success: false,
                        error: 'Query parameter "q" is required for search'
                    }, { status: 400 })
                }
                const results = remindersShortcutAdapter.searchReminders(query)
                return NextResponse.json({
                    success: true,
                    data: results,
                    count: results.length,
                    query
                })

            case 'stats':
                const stats = remindersShortcutAdapter.getStatistics()
                return NextResponse.json({
                    success: true,
                    data: stats
                })

            case 'info':
                const info = remindersShortcutAdapter.getInfo()
                return NextResponse.json({
                    success: true,
                    data: info
                })

            case 'setup':
                const instructionsPath = remindersShortcutAdapter.createShortcutInstructions()
                return NextResponse.json({
                    success: true,
                    message: 'Setup instructions created',
                    path: instructionsPath,
                    instructions: 'Check ~/.cortex/REMINDERS_SETUP.md for detailed setup guide'
                })

            default:
                return NextResponse.json({
                    success: false,
                    error: `Unknown action: ${action}`,
                    availableActions: ['all', 'lists', 'today', 'overdue', 'completed', 'search', 'stats', 'info', 'setup']
                }, { status: 400 })
        }
    } catch (error: any) {
        console.error('Error in reminders API:', error)
        return NextResponse.json({
            success: false,
            error: error.message || 'Internal server error',
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        }, { status: 500 })
    }
}
