#!/usr/bin/env node
/**
 * Rebuild Health Cache Script
 * 
 * Parses the large Apple Health XML export and saves summary to a small JSON cache.
 * Run: npm run health:cache
 */

const { existsSync, readFileSync, writeFileSync, mkdirSync, createReadStream } = require('fs')
const { homedir } = require('os')
const { join, dirname } = require('path')
const { createInterface } = require('readline')

const EXPORT_PATH = join(homedir(), '.cortex', 'apple_health_export', 'export.xml')
const CACHE_PATH = join(homedir(), '.cortex', 'health-cache.json')
const CACHE_TTL_HOURS = 24

async function parseHealthExport(minDate) {
    if (!existsSync(EXPORT_PATH)) {
        console.log('❌ No Health export found at:', EXPORT_PATH)
        return null
    }

    console.log('📖 Parsing:', EXPORT_PATH)

    const result = {
        sleepData: [],
        heartRateVariability: [],
        restingHeartRate: [],
        exportDate: new Date()
    }

    const fileStream = createReadStream(EXPORT_PATH, { encoding: 'utf8' })
    const rl = createInterface({ input: fileStream, crlfDelay: Infinity })

    let lineCount = 0
    for await (const line of rl) {
        lineCount++
        if (lineCount % 500000 === 0) {
            console.log(`   ...processed ${(lineCount / 1000000).toFixed(1)}M lines`)
        }

        const trimmed = line.trim()

        // Export Date
        if (trimmed.startsWith('<ExportDate')) {
            const match = trimmed.match(/value="([^"]+)"/)
            if (match) result.exportDate = new Date(match[1])
            continue
        }

        // Records
        if (trimmed.startsWith('<Record')) {
            const typeMatch = trimmed.match(/type="([^"]+)"/)
            if (!typeMatch) continue
            const type = typeMatch[1]

            const dateMatch = trimmed.match(/startDate="([^"]+)"/)
            if (!dateMatch) continue
            const date = new Date(dateMatch[1])
            if (date < minDate) continue

            const valueMatch = trimmed.match(/value="([^"]+)"/)

            if (type.includes('HeartRateVariabilitySDNN') && valueMatch) {
                result.heartRateVariability.push({ value: parseFloat(valueMatch[1]), date })
            } else if (type.includes('RestingHeartRate') && valueMatch) {
                result.restingHeartRate.push({ value: parseFloat(valueMatch[1]), date })
            } else if (type.includes('SleepAnalysis')) {
                if (valueMatch && (valueMatch[1].includes('Asleep') || valueMatch[1] === 'HKCategoryValueSleepAnalysisAsleep')) {
                    const endMatch = trimmed.match(/endDate="([^"]+)"/)
                    if (endMatch) {
                        const endDate = new Date(endMatch[1])
                        const duration = (endDate.getTime() - date.getTime()) / (1000 * 60 * 60)
                        result.sleepData.push({ duration, date })
                    }
                }
            }
        }
    }

    console.log(`   ✓ Parsed ${lineCount.toLocaleString()} lines`)
    return result
}

async function main() {
    console.log('🏥 Rebuilding health cache...\n')
    const startTime = Date.now()

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const data = await parseHealthExport(sevenDaysAgo)
    if (!data) {
        process.exit(1)
    }

    // Calculate averages
    const hrv = data.heartRateVariability.length > 0
        ? Math.round(data.heartRateVariability.reduce((sum, h) => sum + h.value, 0) / data.heartRateVariability.length)
        : null

    const sleep = data.sleepData.length > 0
        ? parseFloat((data.sleepData.reduce((sum, s) => sum + s.duration, 0) / data.sleepData.length).toFixed(1))
        : null

    const rhr = data.restingHeartRate.length > 0
        ? data.restingHeartRate.sort((a, b) => b.date - a.date)[0].value
        : null

    const now = new Date()
    const expiresAt = new Date(now.getTime() + CACHE_TTL_HOURS * 60 * 60 * 1000)

    const cacheData = {
        generatedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        hrv7d: hrv,
        sleep7d: sleep,
        rhr: rhr,
        exportDate: data.exportDate.toISOString()
    }

    mkdirSync(dirname(CACHE_PATH), { recursive: true })
    writeFileSync(CACHE_PATH, JSON.stringify(cacheData, null, 2))

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1)
    console.log(`\n✅ Health cache rebuilt in ${elapsed}s`)
    console.log(`   HRV (7d): ${hrv ?? '--'}ms`)
    console.log(`   Sleep (7d): ${sleep ?? '--'}h`)
    console.log(`   RHR: ${rhr ?? '--'}bpm`)
    console.log(`   Cache expires: ${expiresAt.toLocaleString()}`)
    console.log(`   Saved to: ${CACHE_PATH}`)
}

main().catch(err => {
    console.error('❌ Failed:', err)
    process.exit(1)
})
