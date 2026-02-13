#!/usr/bin/env npx ts-node
/**
 * Rebuild Health Cache Script
 * 
 * Parses the large Apple Health XML export and saves summary to a small JSON cache.
 * Run this manually or via cron to keep health data fresh without blocking the dashboard.
 * 
 * Usage: npm run health:cache
 */

import { rebuildHealthCache } from '../src/lib/integrations/health-cache'

async function main() {
    try {
        await rebuildHealthCache()
        process.exit(0)
    } catch (error) {
        console.error('❌ Failed to rebuild health cache:', error)
        process.exit(1)
    }
}

main()
