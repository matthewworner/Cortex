/**
 * Health Data Cache
 * 
 * Reads from a pre-parsed JSON cache instead of the 600MB XML file.
 * Run `npm run health:cache` to refresh the cache.
 */

import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'
import { homedir } from 'os'
import { join, dirname } from 'path'
import { healthParser } from './apple-health-parser'

interface HealthCacheData {
    generatedAt: string
    expiresAt: string
    hrv7d: number | null
    sleep7d: number | null
    rhr: number | null
    exportDate: string | null
}

const CACHE_PATH = join(homedir(), '.cortex', 'health-cache.json')
const CACHE_TTL_HOURS = 24

/**
 * Get health stats from cache (instant) or return nulls if no cache
 */
export function getCachedHealthStats(): {
    hrv: number | null
    sleep: number | null
    rhr: number | null
    lastSync: Date | undefined
    fromCache: boolean
} {
    try {
        if (!existsSync(CACHE_PATH)) {
            console.log('Health cache not found. Run `npm run health:cache` to generate.')
            return { hrv: null, sleep: null, rhr: null, lastSync: undefined, fromCache: false }
        }

        const raw = readFileSync(CACHE_PATH, 'utf-8')
        const cache: HealthCacheData = JSON.parse(raw)

        // Check expiry
        const expiresAt = new Date(cache.expiresAt)
        if (new Date() > expiresAt) {
            console.log('Health cache expired. Run `npm run health:cache` to refresh.')
            return { hrv: null, sleep: null, rhr: null, lastSync: undefined, fromCache: false }
        }

        return {
            hrv: cache.hrv7d,
            sleep: cache.sleep7d,
            rhr: cache.rhr,
            lastSync: cache.exportDate ? new Date(cache.exportDate) : undefined,
            fromCache: true
        }
    } catch (error) {
        console.error('Error reading health cache:', error)
        return { hrv: null, sleep: null, rhr: null, lastSync: undefined, fromCache: false }
    }
}

/**
 * Rebuild the health cache from the XML export (slow - run in background)
 */
export async function rebuildHealthCache(): Promise<void> {
    console.log('🏥 Rebuilding health cache from XML export...')
    console.log('   This may take a few minutes for large exports.')

    const startTime = Date.now()

    // Only parse last 7 days for speed
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const [hrv, sleep, exportData] = await Promise.all([
        healthParser.getAverageHRV(7),
        healthParser.getAverageSleep(7),
        healthParser.parseExport({ minDate: sevenDaysAgo })
    ])

    const rhr = exportData?.restingHeartRate?.[0]?.value ?? null
    const exportDate = exportData?.exportDate?.toISOString() ?? null

    const now = new Date()
    const expiresAt = new Date(now.getTime() + CACHE_TTL_HOURS * 60 * 60 * 1000)

    const cacheData: HealthCacheData = {
        generatedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        hrv7d: hrv,
        sleep7d: sleep,
        rhr,
        exportDate
    }

    // Ensure directory exists
    mkdirSync(dirname(CACHE_PATH), { recursive: true })
    writeFileSync(CACHE_PATH, JSON.stringify(cacheData, null, 2))

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1)
    console.log(`✅ Health cache rebuilt in ${elapsed}s`)
    console.log(`   HRV: ${hrv}ms | Sleep: ${sleep}h | RHR: ${rhr}bpm`)
    console.log(`   Cache expires: ${expiresAt.toLocaleString()}`)
}
