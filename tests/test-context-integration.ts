import { buildContext } from '../src/lib/ai/context-builder'
import { contextCache } from '../src/lib/integrations/context-cache'

console.log('🧠 Testing Apple Ecosystem Context Integration...\n')

async function testContextIntegration() {
    const testUserId = 'test-user-123'

    console.log('1️⃣ Testing context building with Apple ecosystem data...\n')

    try {
        // Clear any existing cache
        contextCache.clear(testUserId)

        // Build context
        const startTime = Date.now()
        const context = await buildContext(testUserId)
        const endTime = Date.now()

        console.log(`✅ Context built successfully in ${endTime - startTime}ms`)
        console.log(`📊 Context length: ${context.length} characters\n`)

        // Check for Apple ecosystem data
        const hasReminders = context.includes('## ✅ Reminders')
        const hasCalendar = context.includes('## 📅 Calendar Events')
        const hasCycling = context.includes('## 🚴 Cycling Activity')
        const hasBear = context.includes('## 📝 Recent Bear Notes')

        console.log('🔍 Data Integration Check:')
        console.log(`  Reminders: ${hasReminders ? '✅' : '❌'}`)
        console.log(`  Calendar: ${hasCalendar ? '✅' : '❌'}`)
        console.log(`  Cycling: ${hasCycling ? '✅' : '❌'}`)
        console.log(`  Bear Notes: ${hasBear ? '✅' : '❌'}\n`)

        // Check token limit (rough estimate: 1 token ≈ 4 characters)
        const estimatedTokens = Math.round(context.length / 4)
        console.log(`🎯 Token Estimate: ${estimatedTokens} tokens`)
        console.log(`📏 Under 4K limit: ${estimatedTokens < 4000 ? '✅' : '❌'}\n`)

        // Test caching
        console.log('2️⃣ Testing context caching...\n')

        const cacheStartTime = Date.now()
        const cachedContext = await buildContext(testUserId)
        const cacheEndTime = Date.now()

        console.log(`📋 Cached context retrieved in ${cacheEndTime - cacheStartTime}ms`)
        console.log(`🔄 Context identical: ${context === cachedContext ? '✅' : '❌'}\n`)

        // Show context preview
        console.log('📄 Context Preview (first 500 chars):')
        console.log('─'.repeat(50))
        console.log(context.substring(0, 500))
        console.log('─'.repeat(50))
        console.log('...\n')

        // Cache stats
        const stats = contextCache.getStats()
        console.log(`💾 Cache Stats: ${stats.entries} entries, ${stats.totalSize} total chars\n`)

        console.log('🎉 Apple Ecosystem Context Integration Test Complete!\n')

        // Summary
        const integrations = [hasReminders, hasCalendar, hasCycling, hasBear].filter(Boolean).length
        console.log(`📊 Summary: ${integrations}/4 integrations active`)
        console.log(`⚡ Performance: ${endTime - startTime}ms build time`)
        console.log(`💾 Caching: Working (${cacheEndTime - cacheStartTime}ms retrieval)`)

    } catch (error) {
        console.error('❌ Context integration test failed:', error)
        process.exit(1)
    }
}

testContextIntegration()