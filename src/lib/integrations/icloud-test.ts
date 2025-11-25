/**
 * iCloud Integration Test
 * 
 * Quick test to verify your iCloud Mail and Calendar are working
 * Run with: npm run dev, then visit /api/test-icloud
 */

import { getICloudMail } from '@/lib/integrations/icloud-mail'
import { getICloudCalendar } from '@/lib/integrations/icloud-calendar'

/**
 * Test iCloud Mail integration
 */
export async function testICloudMail() {
    console.log('🧪 Testing iCloud Mail...')

    try {
        const mail = getICloudMail()

        // Test 1: Get mailbox stats
        console.log('  → Getting mailbox stats...')
        const stats = await mail.getStats()
        console.log(`  ✅ Total emails: ${stats.total}`)
        console.log(`  ✅ Unread: ${stats.unread}`)

        // Test 2: Get recent messages
        console.log('  → Fetching recent messages...')
        const messages = await mail.listMessages(5)
        console.log(`  ✅ Found ${messages.length} recent messages`)

        if (messages.length > 0) {
            const latest = messages[0]
            console.log(`  📧 Latest: "${latest.subject}" from ${latest.from.address}`)
        }

        return {
            success: true,
            stats,
            recentCount: messages.length
        }
    } catch (error) {
        console.error('  ❌ Error:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        }
    }
}

/**
 * Test iCloud Calendar integration
 */
export async function testICloudCalendar() {
    console.log('🧪 Testing iCloud Calendar...')

    try {
        const calendar = getICloudCalendar()

        // Test 1: List calendars
        console.log('  → Listing calendars...')
        const calendars = await calendar.listCalendars()
        console.log(`  ✅ Found ${calendars.length} calendars`)
        calendars.forEach(cal => {
            console.log(`     - ${cal.name}`)
        })

        // Test 2: Get today's events
        console.log('  → Fetching today\'s events...')
        const today = await calendar.getTodayEvents()
        console.log(`  ✅ Found ${today.length} events today`)

        if (today.length > 0) {
            const next = today[0]
            console.log(`  📅 Next: "${next.title}" at ${next.start.toLocaleTimeString()}`)
        }

        // Test 3: Get upcoming events
        console.log('  → Fetching upcoming events (7 days)...')
        const upcoming = await calendar.listEvents(7)
        console.log(`  ✅ Found ${upcoming.length} upcoming events`)

        return {
            success: true,
            calendars: calendars.length,
            todayEvents: today.length,
            upcomingEvents: upcoming.length
        }
    } catch (error) {
        console.error('  ❌ Error:', error)
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        }
    }
}

/**
 * Run all tests
 */
export async function runAllTests() {
    console.log('\n🚀 Testing iCloud Integration for matthew.worner@me.com\n')
    console.log('='.repeat(60))

    const mailResult = await testICloudMail()
    console.log('')
    const calendarResult = await testICloudCalendar()

    console.log('\n' + '='.repeat(60))
    console.log('\n📊 Test Summary:')
    console.log(`  Mail: ${mailResult.success ? '✅ PASSED' : '❌ FAILED'}`)
    console.log(`  Calendar: ${calendarResult.success ? '✅ PASSED' : '❌ FAILED'}`)

    if (mailResult.success && calendarResult.success) {
        console.log('\n🎉 All tests passed! iCloud integration is working perfectly!')
    } else {
        console.log('\n⚠️  Some tests failed. Check the errors above.')
    }

    return {
        mail: mailResult,
        calendar: calendarResult
    }
}

// Example usage:
// import { runAllTests } from '@/lib/integrations/icloud-test'
// await runAllTests()
