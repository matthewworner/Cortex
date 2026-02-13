/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server'
import { pastPatternsAnalyzer, PastPatterns, ProjectActivity } from '@/lib/integrations/past-patterns'
import { futurePredictionsAnalyzer, FuturePredictions } from '@/lib/integrations/future-predictions'
import { healthParser, HealthExport } from '@/lib/integrations/apple-health-parser'
import { HealthPatternsAnalyzer, HealthInsight } from '@/lib/integrations/health-patterns'

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams
        const days = parseInt(searchParams.get('days') || '90')

        // Analyze past patterns
        const pastPatterns = await pastPatternsAnalyzer.analyzePatterns(days)

        // Analyze health data and patterns
        const healthData = await healthParser.parseExport()
        let healthInsights: HealthInsight[] | null = null
        let healthCorrelations = null

        if (healthData) {
            const healthAnalyzer = new HealthPatternsAnalyzer(healthData)
            healthInsights = healthAnalyzer.generateInsights()
            healthCorrelations = analyzeHealthProductivityCorrelations(healthData, pastPatterns, days)
        }

        // Generate future predictions based on past patterns
        const predictedFuture = futurePredictionsAnalyzer.predictFuture(pastPatterns)

        // Build Present Truth from patterns and health data
        const presentTruth = buildPresentTruth(pastPatterns, healthData)

        // Generate synthesis
        const synthesis = generateSynthesis(pastPatterns, predictedFuture, presentTruth, healthInsights || [])

        return NextResponse.json({
            pastPatterns: {
                projectActivity: pastPatterns.projectActivity,
                timeline: pastPatterns.timeline,
                recurringPatterns: pastPatterns.recurringPatterns,
                insights: pastPatterns.insights
            },
            presentTruth,
            predictedFuture: {
                likelyOutcomes: predictedFuture.likelyOutcomes,
                riskFactors: predictedFuture.riskFactors,
                interventions: predictedFuture.interventions,
                summary: predictedFuture.summary,
                // New ML-enhanced predictions
                outcomePredictions: predictedFuture.outcomePredictions,
                trajectory3Month: predictedFuture.trajectory3Month,
                trajectory6Month: predictedFuture.trajectory6Month
            },
            healthInsights: healthInsights || [],
            healthCorrelations: healthCorrelations || [],
            synthesis
        })
    } catch (error) {
        console.error('Cortex analysis failed:', error)
        return NextResponse.json(
            { error: 'Analysis failed', details: error instanceof Error ? error.message : 'Unknown error' },
            { status: 500 }
        )
    }
}


function findConnections(projects: ProjectActivity[]) {
    const connections = []

    // Look for thematic connections
    const categories = projects.reduce((acc: Record<string, string[]>, p) => {
        const type = (p.projectType as any) || 'unknown'
        if (!acc[type]) acc[type] = []
        acc[type].push(p.project)
        return acc
    }, {})

    for (const [type, projectList] of Object.entries(categories)) {
        if (projectList.length >= 2) {
            connections.push({
                type: `${type.charAt(0).toUpperCase() + type.slice(1)} cluster`,
                strength: projectList.length >= 3 ? 'strong' : 'moderate',
                description: `${projectList.length} projects in ${type} mode: ${projectList.slice(0, 3).join(', ')}`
            })
        }
    }

    // Look for temporal connections (projects started around same time)
    const recentStarts = projects.filter(p => new Date(p.firstActivity) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
    if (recentStarts.length >= 2) {
        connections.push({
            type: 'Simultaneous activation',
            strength: 'moderate',
            description: `${recentStarts.length} projects started in last 7 days - possible trigger event or energy spike`
        })
    }

    return connections.slice(0, 4) // Limit to top 4
}

function generateRealityChecks(patterns: PastPatterns, activeProjects: number, avgFilesPerDay: number) {
    const checks = []

    // Check: Number of projects perception
    if (activeProjects >= 8) {
        checks.push({
            perception: "I'm managing multiple projects effectively",
            reality: `You have ${activeProjects} active projects. Research shows 2-3 is optimal for parallel work.`,
            gap: 'major'
        })
    } else if (activeProjects >= 5) {
        checks.push({
            perception: "I can handle this workload",
            reality: `${activeProjects} projects is above sustainable threshold. Context switching costs are accumulating.`,
            gap: 'minor'
        })
    }

    // Check: Pace perception
    if (avgFilesPerDay > 50) {
        checks.push({
            perception: "This is productive intensity",
            reality: `${avgFilesPerDay.toFixed(0)} files/day is sprint pace, not sustainable long-term`,
            gap: 'major'
        })
    }

    // Check: Completion perception
    const dormantCount = patterns.projectActivity.filter((p: ProjectActivity) => p.currentState === 'dormant').length
    if (dormantCount >= 3) {
        checks.push({
            perception: "I'm making progress on all fronts",
            reality: `${dormantCount} projects have gone dormant - starting exceeds finishing rate`,
            gap: 'minor'
        })
    }

    // If everything is aligned
    if (checks.length === 0 && activeProjects <= 3 && avgFilesPerDay <= 30) {
        checks.push({
            perception: "Things feel sustainable",
            reality: "Data confirms: you're in a sustainable rhythm",
            gap: 'aligned'
        })
    }

    return checks.slice(0, 3) // Limit to top 3
}

function analyzeHealthProductivityCorrelations(healthData: HealthExport, pastPatterns: PastPatterns, days: number) {
    const correlations = []
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - days)

    // Sleep vs Productivity correlation
    if (healthData.sleepData && healthData.sleepData.length > 0) {
        const sleepData = healthData.sleepData.filter((s: any) => s.date >= cutoff)
        const avgSleep = sleepData.reduce((sum: number, s: any) => sum + s.duration, 0) / sleepData.length

        // Get productivity metrics for same period
        const productivityDays = pastPatterns.timeline.filter((t: any) => t.date >= cutoff)
        const avgProductivity = productivityDays.length > 0
            ? productivityDays.reduce((sum: number, t: any) => sum + ((t as any).filesChanged || 0), 0) / productivityDays.length
            : 0

        if (avgSleep > 0 && avgProductivity > 0) {
            correlations.push({
                type: 'sleep_productivity',
                correlation: avgSleep >= 7 ? 'positive' : 'negative',
                description: `Average sleep: ${avgSleep.toFixed(1)}h correlates with ${avgProductivity.toFixed(1)} files/day productivity`,
                strength: Math.abs(avgSleep - 7) < 1 ? 'strong' : 'moderate'
            })
        }
    }

    // Activity vs Energy correlation
    if (healthData.activeEnergy && healthData.activeEnergy.length > 0) {
        const recentEnergy = healthData.activeEnergy.filter((e: any) => e.date >= cutoff)
        const avgEnergy = recentEnergy.reduce((sum: number, e: any) => sum + e.value, 0) / recentEnergy.length

        correlations.push({
            type: 'activity_energy',
            correlation: avgEnergy > 300 ? 'positive' : 'neutral',
            description: `Average daily active energy: ${Math.round(avgEnergy)}kcal`,
            strength: avgEnergy > 400 ? 'strong' : 'moderate'
        })
    }

    // HRV vs Stress correlation
    if (healthData.heartRateVariability && healthData.heartRateVariability.length > 0) {
        const recentHRV = healthData.heartRateVariability.filter((h: any) => h.date >= cutoff)
        const avgHRV = recentHRV.reduce((sum: number, h: any) => sum + h.value, 0) / recentHRV.length

        const activeProjects = pastPatterns.projectActivity.filter((p: ProjectActivity) => p.currentState === 'active').length

        correlations.push({
            type: 'hrv_stress',
            correlation: avgHRV > 40 ? 'positive' : 'negative',
            description: `HRV: ${Math.round(avgHRV)}ms with ${activeProjects} active projects`,
            strength: Math.abs(avgHRV - 50) < 20 ? 'strong' : 'moderate'
        })
    }

    return correlations
}

function buildPresentTruth(patterns: PastPatterns, healthData?: HealthExport | null) {
    // Derive current state from patterns
    const activeProjects = patterns.projectActivity.filter((p: ProjectActivity) => p.currentState === 'active').length

    // Calculate cognitive load based on simultaneous active projects
    let cognitiveLoad: 'high' | 'medium' | 'low' = 'low'
    if (activeProjects >= 6) cognitiveLoad = 'high'
    else if (activeProjects >= 3) cognitiveLoad = 'medium'

    // Calculate balance score (0-100)
    const focusProjects = patterns.projectActivity.filter((p: ProjectActivity) => p.projectType === 'focus' as any).length
    const restProjects = patterns.projectActivity.filter((p: ProjectActivity) => p.projectType === 'creative-rest' as any).length
    const idealRatio = 0.4 // 40% rest, 60% focus
    const activeProjectsCount = activeProjects > 0 ? activeProjects : 1 // prevent div by zero
    const actualRatio = activeProjects > 0 ? restProjects / activeProjectsCount : 0
    const ratioScore = 100 - Math.abs(idealRatio - actualRatio) * 200

    // Activity level score
    const avgFilesPerDay = patterns.projectActivity.reduce((sum: number, p: ProjectActivity) => sum + (p.filesPerDay || 0), 0) / patterns.projectActivity.length
    const sustainableRate = 30 // files per day
    const activityScore = avgFilesPerDay <= sustainableRate ? 100 : Math.max(0, 100 - (avgFilesPerDay - sustainableRate) * 2)

    const balanceScore = Math.round((ratioScore + activityScore) / 2)

    // Focus quality assessment
    let focusQuality = 'Scattered across many projects'
    if (activeProjects <= 3) focusQuality = 'Concentrated and sustainable'
    else if (activeProjects <= 5) focusQuality = 'Manageable but approaching limit'

    // Find connections between projects
    const connections = findConnections(patterns.projectActivity)

    // Reality checks - perception vs reality
    const realityChecks = generateRealityChecks(patterns, activeProjects, avgFilesPerDay)

    // Current momentum
    const recentActivity = patterns.timeline.slice(-5)
    const momentum = recentActivity.length >= 3
        ? 'High momentum with multiple active fronts'
        : 'Building momentum gradually'

    // Health integration
    let healthState = null
    if (healthData) {
        const avgSleep = healthData.sleepData && healthData.sleepData.length > 0
            ? healthData.sleepData.reduce((sum: number, s: any) => sum + s.duration, 0) / healthData.sleepData.length
            : null

        const avgHRV = healthData.heartRateVariability && healthData.heartRateVariability.length > 0
            ? healthData.heartRateVariability.reduce((sum: number, h: any) => sum + h.value, 0) / healthData.heartRateVariability.length
            : null

        healthState = {
            sleepQuality: avgSleep ? (avgSleep >= 7 ? 'good' : avgSleep >= 6 ? 'fair' : 'poor') : 'unknown',
            avgSleepHours: avgSleep ? Math.round(avgSleep * 10) / 10 : null,
            hrvScore: avgHRV ? Math.round(avgHRV) : null,
            hrvQuality: avgHRV ? (avgHRV >= 50 ? 'good' : avgHRV >= 30 ? 'fair' : 'poor') : 'unknown'
        }
    }

    return {
        currentState: {
            activeProjects,
            cognitiveLoad,
            balanceScore,
            focusQuality
        },
        connections,
        realityChecks,
        currentMomentum: momentum,
        healthState
    }
}

function generateSynthesis(past: PastPatterns, future: FuturePredictions, present: any, healthInsights?: HealthInsight[]) {
    const activeCount = present.currentState.activeProjects
    const load = present.currentState.cognitiveLoad
    const topPrediction = future.likelyOutcomes && future.likelyOutcomes.length > 0 ? future.likelyOutcomes[0] : null
    const topRisk = future.riskFactors && future.riskFactors.length > 0 ? future.riskFactors[0] : null

    let synthesis = `You're currently managing ${activeCount} active projects with ${load} cognitive load. ` +
        `${topPrediction ? `Most likely outcome (${Math.round(topPrediction.probability * 100)}%): ${topPrediction.outcome}. ` : ''}` +
        `${topRisk ? `Primary risk: ${topRisk}. ` : ''}` +
        `The data suggests ${present.currentState.balanceScore >= 70 ? 'a sustainable path' : 'course correction needed'}.`

    // Add health insights to synthesis
    if (present.healthState) {
        const health = present.healthState
        if (health.sleepQuality !== 'unknown') {
            synthesis += ` Sleep quality is ${health.sleepQuality} (${health.avgSleepHours}h average).`
        }
        if (health.hrvQuality !== 'unknown') {
            synthesis += ` Heart rate variability indicates ${health.hrvQuality} recovery.`
        }
    }

    if (healthInsights && healthInsights.length > 0) {
        const highPriority = healthInsights.filter((h: HealthInsight) => h.severity === 'high')
        if (highPriority.length > 0) {
            synthesis += ` ${highPriority[0].title}: ${highPriority[0].description}.`
        }
    }

    return synthesis
}
