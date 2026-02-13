import { predictionModel, PredictionModel } from '../src/lib/integrations/prediction-model'
import { ProjectActivity } from '../src/lib/integrations/past-patterns'

console.log('🧠 Testing Prediction Model...\n')

async function testPredictionModel() {
    try {
        // Create test project data
        const testProjects: ProjectActivity[] = [
            {
                project: 'Cortex Development',
                fileCount: 150,
                firstActivity: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
                lastActivity: new Date(),
                peakActivity: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
                currentState: 'active',
                daysSinceLastActivity: 0,
                projectType: 'focus',
                cognitiveLoad: 'high',
                filesPerDay: 5
            },
            {
                project: 'Side Project',
                fileCount: 20,
                firstActivity: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
                lastActivity: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
                peakActivity: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
                currentState: 'dormant',
                daysSinceLastActivity: 45,
                projectType: 'creative-rest',
                cognitiveLoad: 'low',
                filesPerDay: 0.3
            }
        ]

        const historicalProjects = testProjects // Use same data as historical

        console.log('1️⃣ Testing outcome predictions...\n')

        const outcomePredictions = predictionModel.predictOutcomes(testProjects, historicalProjects, [])

        console.log(`✅ Generated ${outcomePredictions.length} outcome predictions`)

        outcomePredictions.forEach(prediction => {
            console.log(`📊 ${prediction.project}:`)
            console.log(`   Completion Probability: ${(prediction.completionProbability * 100).toFixed(1)}%`)
            console.log(`   Expected Completion: ${prediction.expectedCompletionDate.toLocaleDateString()}`)
            console.log(`   Risk Level: ${prediction.riskLevel}`)
            console.log(`   Confidence: ${(prediction.confidence * 100).toFixed(1)}%`)
            console.log(`   Key Factors: ${prediction.factors.join(', ')}\n`)
        })

        console.log('2️⃣ Testing trajectory predictions...\n')

        const trajectory3Month = predictionModel.predictTrajectory(
            testProjects, historicalProjects, [], '3months'
        )

        const trajectory6Month = predictionModel.predictTrajectory(
            testProjects, historicalProjects, [], '6months'
        )

        console.log('📈 3-Month Trajectory:')
        console.log(`   Completion Rate: ${(trajectory3Month.overallCompletionRate * 100).toFixed(1)}%`)
        console.log(`   Burnout Probability: ${(trajectory3Month.burnoutProbability * 100).toFixed(1)}%`)
        console.log(`   Productivity Trend: ${trajectory3Month.productivityTrend}`)
        console.log(`   Recommendations: ${trajectory3Month.recommendations.join(', ')}\n`)

        console.log('📈 6-Month Trajectory:')
        console.log(`   Completion Rate: ${(trajectory6Month.overallCompletionRate * 100).toFixed(1)}%`)
        console.log(`   Burnout Probability: ${(trajectory6Month.burnoutProbability * 100).toFixed(1)}%`)
        console.log(`   Productivity Trend: ${trajectory6Month.productivityTrend}`)
        console.log(`   Recommendations: ${trajectory6Month.recommendations.join(', ')}\n`)

        console.log('3️⃣ Testing model training...\n')

        predictionModel.train(historicalProjects)
        console.log('✅ Model training completed\n')

        console.log('4️⃣ Performance validation...\n')

        const startTime = Date.now()
        const predictions = predictionModel.predictOutcomes(testProjects, historicalProjects, [])
        const endTime = Date.now()

        console.log(`⚡ Prediction time: ${endTime - startTime}ms`)
        console.log(`📏 Under 5 second limit: ${endTime - startTime < 5000 ? '✅' : '❌'}\n`)

        console.log('🎉 Prediction Model Test Complete!\n')

        // Summary
        const avgCompletionProb = outcomePredictions.reduce((sum, p) => sum + p.completionProbability, 0) / outcomePredictions.length
        console.log(`📊 Summary: Average completion probability ${(avgCompletionProb * 100).toFixed(1)}%`)
        console.log(`⚡ Performance: ${endTime - startTime}ms`)
        console.log(`🔮 Trajectory predictions: Working`)

    } catch (error) {
        console.error('❌ Prediction model test failed:', error)
        process.exit(1)
    }
}

testPredictionModel()