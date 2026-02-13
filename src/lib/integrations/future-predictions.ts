
/**
 * Future Predictions Analyzer
 *
 * Uses machine learning models and historical patterns to predict likely outcomes and suggest interventions
 */

import { PastPatterns, ProjectActivity, Pattern } from './past-patterns'
import { predictionModel, OutcomePrediction, TrajectoryPrediction } from './prediction-model'

export interface Prediction {
    outcome: string
    probability: number
    reasoning: string
    timeframe: string
}

export interface Intervention {
    suggestion: string
    rationale: string
    priority: 'high' | 'medium' | 'low'
}

export interface FuturePredictions {
    likelyOutcomes: Prediction[]
    riskFactors: string[]
    interventions: Intervention[]
    summary: string
    // New ML-based predictions
    outcomePredictions: OutcomePrediction[]
    trajectory3Month: TrajectoryPrediction
    trajectory6Month: TrajectoryPrediction
}

export class FuturePredictionsAnalyzer {
    private static instance: FuturePredictionsAnalyzer

    private constructor() { }

    public static getInstance(): FuturePredictionsAnalyzer {
        if (!FuturePredictionsAnalyzer.instance) {
            FuturePredictionsAnalyzer.instance = new FuturePredictionsAnalyzer()
        }
        return FuturePredictionsAnalyzer.instance
    }

    /**
     * Predict future outcomes based on past patterns and ML models
     */
    public predictFuture(pastPatterns: PastPatterns): FuturePredictions {
        const { projectActivity, recurringPatterns, insights } = pastPatterns

        // Original rule-based predictions
        const likelyOutcomes = this.generatePredictions(projectActivity, recurringPatterns)
        const riskFactors = this.identifyRisks(projectActivity, recurringPatterns)
        const interventions = this.suggestInterventions(projectActivity, riskFactors)
        const summary = this.generateSummary(likelyOutcomes, riskFactors)

        // New ML-based predictions
        const outcomePredictions = predictionModel.predictOutcomes(
            projectActivity.filter(p => p.currentState === 'active'),
            projectActivity,
            recurringPatterns
        )

        const trajectory3Month = predictionModel.predictTrajectory(
            projectActivity,
            projectActivity, // Use all projects as historical
            recurringPatterns,
            '3months'
        )

        const trajectory6Month = predictionModel.predictTrajectory(
            projectActivity,
            projectActivity,
            recurringPatterns,
            '6months'
        )

        return {
            likelyOutcomes,
            riskFactors,
            interventions,
            summary,
            outcomePredictions,
            trajectory3Month,
            trajectory6Month
        }
    }

    /**
     * Generate specific predictions
     */
    private generatePredictions(
        projects: ProjectActivity[],
        patterns: Pattern[]
    ): Prediction[] {
        const predictions: Prediction[] = []
        const activeProjects = projects.filter(p => p.currentState === 'active')

        // Prediction 1: Unsustainable pace
        const totalFiles = projects.reduce((sum, p) => sum + p.fileCount, 0)
        const recentFiles = projects
            .filter(p => p.daysSinceLastActivity <= 7)
            .reduce((sum, p) => sum + p.fileCount, 0)

        if (recentFiles > 400) { // More than ~57 files/day
            predictions.push({
                outcome: 'Current pace is unsustainable. Expect activity collapse or health impact.',
                probability: 0.85,
                reasoning: `${recentFiles} files in 7 days = ${Math.round(recentFiles / 7)} files/day average. This level of output cannot be maintained for more than 2-3 weeks without burnout.`,
                timeframe: '14-21 days'
            })
        }

        // Prediction 2: Project consolidation
        if (activeProjects.length >= 6) {
            predictions.push({
                outcome: 'Project count will reduce. 2-3 projects will emerge as survivors.',
                probability: 0.75,
                reasoning: `${activeProjects.length} simultaneous active projects exceeds cognitive capacity for sustained parallel work. Natural selection will occur.`,
                timeframe: '7-14 days'
            })
        }

        // Prediction 3: Pattern-based prediction
        const hasActivitySpike = patterns.some(p => p.name === 'Activity Spike')
        if (hasActivitySpike) {
            predictions.push({
                outcome: 'Activity spike will be followed by crash or pivot.',
                probability: 0.70,
                reasoning: 'Historical pattern: Intense bursts of energy are followed by exhaustion or major context shift (new obsession, life event, decision made).',
                timeframe: '7-10 days'
            })
        }

        // Prediction 4: Newest projects at risk
        const veryNewProjects = projects.filter(p => {
            const age = Date.now() - p.firstActivity.getTime()
            const dayAge = age / (1000 * 60 * 60 * 24)
            return dayAge <= 1 && p.fileCount < 5
        })

        if (veryNewProjects.length >= 2) {
            predictions.push({
                outcome: `${veryNewProjects.length} newly started projects likely to stall.`,
                probability: 0.65,
                reasoning: 'Projects started during peak activity (distraction) rarely get followed through. They compete with established priorities.',
                timeframe: '3-7 days'
            })
        }

        return predictions
    }

    /**
     * Identify risk factors
     */
    private identifyRisks(
        projects: ProjectActivity[],
        patterns: Pattern[]
    ): string[] {
        const risks: string[] = []
        const activeProjects = projects.filter(p => p.currentState === 'active')

        // Risk 1: Too many projects
        if (activeProjects.length >= 6) {
            risks.push(
                `Cognitive overload: ${activeProjects.length} active projects exceeds ` +
                `sustainable parallel focus (optimal: 2-3 projects)`
            )
        }

        // Risk 2: High-volume output
        const recentActivity = projects
            .filter(p => p.daysSinceLastActivity <= 7)
            .reduce((sum, p) => sum + p.fileCount, 0)

        if (recentActivity > 300) {
            risks.push(
                `Burnout risk: ${recentActivity} files in 7 days is ${Math.round((recentActivity / 300 - 1) * 100)}% ` +
                `above sustainable output levels`
            )
        }

        // Risk 3: New project proliferation
        const recentStarts = projects.filter(p => {
            const age = Date.now() - p.firstActivity.getTime()
            return age < (7 * 24 * 60 * 60 * 1000) // Last 7 days
        })

        if (recentStarts.length >= 3) {
            risks.push(
                `Context switching: ${recentStarts.length} new projects started in 7 days. ` +
                `This fragments attention and reduces completion rates.`
            )
        }

        // Risk 4: No clear prioritization
        const topProject = projects[0]
        const secondProject = projects[1]

        if (topProject && secondProject && topProject.fileCount < secondProject.fileCount * 2) {
            risks.push(
                'No dominant priority: Top projects have similar activity levels. ' +
                'This suggests reactive mode, not strategic focus.'
            )
        }

        return risks
    }

    /**
     * Suggest interventions
     */
    private suggestInterventions(
        projects: ProjectActivity[],
        risks: string[]
    ): Intervention[] {
        const interventions: Intervention[] = []
        const activeProjects = projects.filter(p => p.currentState === 'active')

        // Intervention 1: Consolidation
        if (activeProjects.length >= 6) {
            interventions.push({
                suggestion: 'Identify your top 3 critical projects. Pause the rest.',
                rationale: `${activeProjects.length} active projects is unsustainable. Force-rank by: ` +
                    'urgency, strategic value, and cost of delay. Protect the top 3.',
                priority: 'high'
            })
        }

        // Intervention 2: Rest
        if (risks.some(r => r.includes('Burnout'))) {
            interventions.push({
                suggestion: 'Schedule mandatory rest day in next 7 days. No file creation.',
                rationale: 'Current pace will lead to physical/mental collapse. One full day of zero output ' +
                    'prevents multi-week recovery period.',
                priority: 'high'
            })
        }

        // Intervention 3: Stop new projects
        const recentStarts = projects.filter(p => {
            const age = Date.now() - p.firstActivity.getTime()
            return age < (7 * 24 * 60 * 60 * 1000)
        })

        if (recentStarts.length >= 2) {
            interventions.push({
                suggestion: 'Freeze: No new projects for 14 days.',
                rationale: `${recentStarts.length} projects started this week. New ideas should go into ` +
                    'a "Later" list, not immediate execution. Protect existing momentum.',
                priority: 'high'
            })
        }

        // Intervention 4: Define completion
        interventions.push({
            suggestion: 'Define "done" criteria for top 3 projects.',
            rationale: 'Without clear completion markers, projects drift indefinitely. ' +
                'Set milestones: What does "finished enough" look like for each?',
            priority: 'medium'
        })

        return interventions
    }

    /**
     * Generate summary
     */
    private generateSummary(
        predictions: Prediction[],
        risks: string[]
    ): string {
        const highProbPredictions = predictions.filter(p => p.probability >= 0.75)

        if (highProbPredictions.length === 0) {
            return 'Current trajectory appears sustainable. Continue monitoring.'
        }

        const topPrediction = predictions.sort((a, b) => b.probability - a.probability)[0]

        return `Most likely outcome (${Math.round(topPrediction.probability * 100)}% probability): ` +
            `${topPrediction.outcome} ${topPrediction.timeframe}.`
    }
}

export const futurePredictionsAnalyzer = FuturePredictionsAnalyzer.getInstance()
