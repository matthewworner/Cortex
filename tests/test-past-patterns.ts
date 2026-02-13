import { pastPatternsAnalyzer } from '../src/lib/integrations/past-patterns'

console.log('🔮 Analyzing your past patterns (last 90 days)...\n')

async function analyze() {
    try {
        const patterns = await pastPatternsAnalyzer.analyzePatterns(90)

        console.log('═══════════════════════════════════════')
        console.log('  PANEL 1: PAST PATTERNS')
        console.log('═══════════════════════════════════════\n')

        // Project Activity
        console.log('📊 PROJECT ACTIVITY:\n')
        patterns.projectActivity.forEach(p => {
            const stateEmoji = {
                'active': '🟢',
                'declining': '🟡',
                'dormant': '🟠',
                'abandoned': '🔴'
            }[p.currentState]

            console.log(`${stateEmoji} ${p.project}`)
            console.log(`   Type: ${p.projectType || 'unknown'} | Cognitive: ${p.cognitiveLoad || 'unknown'}`)
            console.log(`   Files: ${p.fileCount} (${p.filesPerDay?.toFixed(1) || '?'}/day)`)
            console.log(`   Started: ${p.firstActivity.toLocaleDateString()}`)
            console.log(`   Last activity: ${p.lastActivity.toLocaleDateString()} (${p.daysSinceLastActivity} days ago)`)
            console.log(`   Status: ${p.currentState.toUpperCase()}`)
            console.log()
        })

        // Timeline
        console.log('\n📅 TIMELINE OF KEY EVENTS:\n')
        patterns.timeline.slice(-10).forEach(event => {
            const emoji = event.significance === 'high' ? '⚡' : event.significance === 'medium' ? '📍' : '·'
            console.log(`${emoji} ${event.date.toLocaleDateString()}: ${event.description}`)
        })

        // Patterns
        console.log('\n\n🔄 RECURRING PATTERNS DETECTED:\n')
        patterns.recurringPatterns.forEach(pattern => {
            console.log(`• ${pattern.name} (${Math.round(pattern.confidence * 100)}% confidence)`)
            console.log(`  ${pattern.description}`)
            console.log(`  Occurrences: ${pattern.occurrences}`)
            console.log()
        })

        // Insights
        console.log('\n💡 KEY INSIGHTS:\n')
        patterns.insights.forEach((insight, i) => {
            console.log(`${i + 1}. ${insight}`)
            console.log()
        })

        console.log('═══════════════════════════════════════\n')

        // PANEL 3: PREDICTED FUTURE
        const { futurePredictionsAnalyzer } = await import('../src/lib/integrations/future-predictions')
        const future = futurePredictionsAnalyzer.predictFuture(patterns)

        console.log('═══════════════════════════════════════')
        console.log('  PANEL 3: PREDICTED FUTURE')
        console.log('═══════════════════════════════════════\n')

        console.log('🔮 LIKELY OUTCOMES:\n')
        future.likelyOutcomes.forEach(prediction => {
            console.log(`📊 ${Math.round(prediction.probability * 100)}% - ${prediction.outcome}`)
            console.log(`   Timeframe: ${prediction.timeframe}`)
            console.log(`   Why: ${prediction.reasoning}`)
            console.log()
        })

        console.log('\n⚠️  RISK FACTORS:\n')
        future.riskFactors.forEach((risk, i) => {
            console.log(`${i + 1}. ${risk}`)
            console.log()
        })

        console.log('\n🎯 RECOMMENDED INTERVENTIONS:\n')
        future.interventions.forEach(intervention => {
            const priorityEmoji = intervention.priority === 'high' ? '🔴' : intervention.priority === 'medium' ? '🟡' : '🟢'
            console.log(`${priorityEmoji} ${intervention.suggestion}`)
            console.log(`   Rationale: ${intervention.rationale}`)
            console.log()
        })

        console.log('\n📝 SUMMARY:')
        console.log(`   ${future.summary}`)
        console.log('\n═══════════════════════════════════════\n')

    } catch (error) {
        console.error('❌ Analysis failed:', error)
    }
}

analyze()
