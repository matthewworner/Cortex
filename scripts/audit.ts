/**
 * Quick Integration Test - Run with: npx ts-node scripts/test-integrations.ts
 */

async function testIntegrations() {
    console.log('\n🔍 CORTEX INTEGRATION AUDIT\n')
    console.log('='.repeat(50))

    const results: { name: string; status: string; detail: string }[] = []

    // Test 1: Supabase
    console.log('\n1️⃣ Testing Supabase...')
    try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL
        if (url) {
            results.push({ name: 'Supabase', status: '✅ CONFIGURED', detail: url.substring(0, 30) + '...' })
        } else {
            results.push({ name: 'Supabase', status: '❌ MISSING', detail: 'No URL configured' })
        }
    } catch (e: any) {
        results.push({ name: 'Supabase', status: '❌ ERROR', detail: e.message })
    }

    // Test 2: OpenRouter AI
    console.log('2️⃣ Testing OpenRouter AI...')
    try {
        const key = process.env.OPENROUTER_API_KEY
        if (key && key.length > 10) {
            results.push({ name: 'OpenRouter AI', status: '✅ CONFIGURED', detail: 'API key present' })
        } else {
            results.push({ name: 'OpenRouter AI', status: '❌ MISSING', detail: 'No API key' })
        }
    } catch (e: any) {
        results.push({ name: 'OpenRouter AI', status: '❌ ERROR', detail: e.message })
    }

    // Test 3: iCloud Credentials
    console.log('3️⃣ Testing iCloud credentials...')
    try {
        const email = process.env.ICLOUD_EMAIL
        const password = process.env.ICLOUD_APP_PASSWORD
        if (email && password) {
            results.push({ name: 'iCloud Creds', status: '✅ CONFIGURED', detail: email })
        } else {
            results.push({ name: 'iCloud Creds', status: '❌ MISSING', detail: 'Email or password missing' })
        }
    } catch (e: any) {
        results.push({ name: 'iCloud Creds', status: '❌ ERROR', detail: e.message })
    }

    // Test 4: Check if integration files exist
    console.log('4️⃣ Checking integration files...')
    const fs = require('fs')
    const files = [
        'src/lib/integrations/icloud-mail.ts',
        'src/lib/integrations/icloud-calendar.ts',
        'src/lib/integrations/bear.ts',
        'src/lib/integrations/apple-health-parser.ts',
        'src/lib/ai/openrouter.ts',
        'src/lib/ai/context-builder.ts'
    ]

    for (const file of files) {
        const name = file.split('/').pop()?.replace('.ts', '') || file
        if (fs.existsSync(file)) {
            const stats = fs.statSync(file)
            results.push({ name: name, status: '✅ EXISTS', detail: `${Math.round(stats.size / 1024)}KB` })
        } else {
            results.push({ name: name, status: '❌ MISSING', detail: 'File not found' })
        }
    }

    // Test 5: Health Export
    console.log('5️⃣ Checking Health export...')
    const healthPath = require('os').homedir() + '/.cortex/apple_health_export/export.xml'
    if (fs.existsSync(healthPath)) {
        const stats = fs.statSync(healthPath)
        const sizeMB = Math.round(stats.size / 1024 / 1024)
        results.push({ name: 'Health Export', status: '⚠️ EXISTS', detail: `${sizeMB}MB (too large for real-time)` })
    } else {
        results.push({ name: 'Health Export', status: '❌ MISSING', detail: healthPath })
    }

    // Print Results
    console.log('\n' + '='.repeat(50))
    console.log('📊 AUDIT RESULTS\n')

    for (const r of results) {
        console.log(`${r.status.padEnd(15)} ${r.name.padEnd(20)} ${r.detail}`)
    }

    // Summary
    const working = results.filter(r => r.status.includes('✅')).length
    const broken = results.filter(r => r.status.includes('❌')).length
    const warning = results.filter(r => r.status.includes('⚠️')).length

    console.log('\n' + '='.repeat(50))
    console.log(`\n✅ Working: ${working}  ⚠️ Warning: ${warning}  ❌ Broken: ${broken}`)
    console.log('')
}

// Load env and run
require('dotenv').config({ path: '.env.local' })
testIntegrations().catch(console.error)
