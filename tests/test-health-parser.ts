import { healthParser } from '../src/lib/integrations/apple-health-parser'

console.log('🩺 Testing Apple Health Parser...\n')

async function test() {
    try {
        const isAvailable = healthParser.isAvailable()
        console.log(`Available: ${isAvailable ? '✅ Yes' : '❌ No'}`)

        if (!isAvailable) {
            console.log('\n📝 Export Instructions:')
            console.log(healthParser.getExportInstructions())
            return
        }

        console.log('\n📊 Parsing Export (Stream Mode)...')
        const startTime = Date.now()
        // Provide minDate to avoid scanning 10 years of data
        const minDate = new Date()
        minDate.setFullYear(minDate.getFullYear() - 1)

        const data = await healthParser.parseExport({ minDate })
        const endTime = Date.now()

        if (!data) {
            console.error('❌ Failed to parse export')
            return
        }

        console.log(`✅ Parsed in ${endTime - startTime}ms`)
        console.log(`📅 Export Date: ${data.exportDate.toISOString()}`)

        console.log('\n🚴 Workouts (Cycling):')
        console.log(`   Count: ${data.workouts.filter(w => w.type.includes('Cycling')).length}`)
        const recentWorkouts = await healthParser.getCyclingWorkouts(30)
        console.log(`   Recent (30 days): ${recentWorkouts.length}`)
        if (recentWorkouts.length > 0) {
            const last = recentWorkouts[0]
            console.log(`   Last Ride: ${last.date.toLocaleDateString()} (${Math.round(last.distance || 0)}km)`)
        }

        console.log('\n❤️ Heart Rate Variability:')
        const avgHRV = await healthParser.getAverageHRV(7)
        console.log(`   7-day Average: ${avgHRV ? avgHRV + 'ms' : 'No data'}`)
        console.log(`   Total Records: ${data.heartRateVariability.length}`)

        console.log('\n😴 Sleep:')
        const avgSleep = await healthParser.getAverageSleep(7)
        console.log(`   7-day Average: ${avgSleep ? avgSleep.toFixed(1) + 'h' : 'No data'}`)
        console.log(`   Total Records: ${data.sleepData.length}`)

        // Test Biometric HUD metrics
        if (data.restingHeartRate.length > 0) {
            console.log(`\n💓 Resting Heart Rate: ${data.restingHeartRate[0].value} bpm (Latest)`)
        }

        console.log('\n✅ Health Parser Logic Verified')

    } catch (error) {
        console.error('❌ Test Failed:', error)
    }
}

test()
