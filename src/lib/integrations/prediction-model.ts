// Machine Learning Model for Outcome Prediction
// Uses statistical modeling and pattern recognition to predict project outcomes

import { ProjectActivity, Pattern } from './past-patterns'

export interface PredictionFeatures {
    projectAge: number // days since start
    activityRate: number // files per day
    consistency: number // activity consistency score (0-1)
    cognitiveLoad: number // current cognitive load (0-1)
    similarPastProjects: number // count of similar completed projects
    calendarConflicts: number // calendar events that might interfere
    healthIndicators: number // cycling/productivity correlation
    priority: number // user-defined priority (0-1)
}

export interface OutcomePrediction {
    project: string
    completionProbability: number
    expectedCompletionDate: Date
    riskLevel: 'low' | 'medium' | 'high'
    confidence: number
    factors: string[]
}

export interface TrajectoryPrediction {
    timeframe: '3months' | '6months'
    overallCompletionRate: number
    burnoutProbability: number
    newProjectRate: number
    productivityTrend: 'increasing' | 'stable' | 'decreasing'
    recommendations: string[]
}

export class PredictionModel {
    private static instance: PredictionModel

    private constructor() {}

    public static getInstance(): PredictionModel {
        if (!PredictionModel.instance) {
            PredictionModel.instance = new PredictionModel()
        }
        return PredictionModel.instance
    }

    /**
     * Train model on historical data (simplified for now)
     */
    public train(historicalData: ProjectActivity[]): void {
        // In a real implementation, this would train ML models
        // For now, we'll use statistical correlations
        console.log(`Training prediction model on ${historicalData.length} historical projects`)
    }

    /**
     * Predict outcomes for current projects
     */
    public predictOutcomes(
        currentProjects: ProjectActivity[],
        historicalProjects: ProjectActivity[],
        patterns: Pattern[]
    ): OutcomePrediction[] {
        return currentProjects.map(project => {
            const features = this.extractFeatures(project, historicalProjects, patterns)
            return this.predictSingleOutcome(project, features, historicalProjects)
        })
    }

    /**
     * Predict long-term trajectory (3-6 months)
     */
    public predictTrajectory(
        currentProjects: ProjectActivity[],
        historicalProjects: ProjectActivity[],
        patterns: Pattern[],
        timeframe: '3months' | '6months' = '3months'
    ): TrajectoryPrediction {
        const days = timeframe === '3months' ? 90 : 180

        // Calculate completion rates from historical data
        const completedProjects = historicalProjects.filter(p =>
            p.currentState === 'abandoned' && p.fileCount > 10
        )
        const completionRate = historicalProjects.length > 0 ?
            completedProjects.length / historicalProjects.length : 0.3

        // Estimate burnout probability based on current activity
        const currentActivity = currentProjects.reduce((sum, p) => sum + (p.filesPerDay || 0), 0)
        const burnoutProb = Math.min(0.8, currentActivity / 50) // High activity = higher burnout risk

        // Predict new project starts based on patterns
        const newProjectRate = patterns.some(p => p.name.includes('Serial Focus')) ? 0.2 : 0.4

        // Determine productivity trend
        const recentActivity = currentProjects
            .filter(p => p.daysSinceLastActivity <= 30)
            .reduce((sum, p) => sum + (p.filesPerDay || 0), 0)
        const olderActivity = currentProjects
            .filter(p => p.daysSinceLastActivity > 30 && p.daysSinceLastActivity <= 90)
            .reduce((sum, p) => sum + (p.filesPerDay || 0), 0)

        let productivityTrend: 'increasing' | 'stable' | 'decreasing' = 'stable'
        if (recentActivity > olderActivity * 1.2) productivityTrend = 'increasing'
        else if (recentActivity < olderActivity * 0.8) productivityTrend = 'decreasing'

        // Generate recommendations
        const recommendations = this.generateTrajectoryRecommendations(
            completionRate, burnoutProb, newProjectRate, productivityTrend, currentProjects.length
        )

        return {
            timeframe,
            overallCompletionRate: completionRate,
            burnoutProbability: burnoutProb,
            newProjectRate,
            productivityTrend,
            recommendations
        }
    }

    /**
     * Extract features for prediction
     */
    private extractFeatures(
        project: ProjectActivity,
        historicalProjects: ProjectActivity[],
        patterns: Pattern[]
    ): PredictionFeatures {
        const now = new Date()
        const projectAge = Math.floor((now.getTime() - project.firstActivity.getTime()) / (1000 * 60 * 60 * 24))

        // Activity consistency (coefficient of variation)
        const activityRate = project.filesPerDay || 0
        const consistency = this.calculateConsistency(project, historicalProjects)

        // Cognitive load based on concurrent projects
        const concurrentProjects = historicalProjects.filter(p =>
            Math.abs(p.firstActivity.getTime() - project.firstActivity.getTime()) < (30 * 24 * 60 * 60 * 1000)
        ).length
        const cognitiveLoad = Math.min(1, concurrentProjects / 6)

        // Similar past projects
        const similarProjects = historicalProjects.filter(p =>
            p.project.toLowerCase().includes(project.project.toLowerCase().split(' ')[0]) ||
            p.projectType === project.projectType
        ).length

        return {
            projectAge,
            activityRate,
            consistency,
            cognitiveLoad,
            similarPastProjects: similarProjects,
            calendarConflicts: 0, // Would need calendar integration
            healthIndicators: 0.5, // Would need health data correlation
            priority: 0.5 // Would need user input
        }
    }

    /**
     * Predict outcome for single project
     */
    private predictSingleOutcome(
        project: ProjectActivity,
        features: PredictionFeatures,
        historicalProjects: ProjectActivity[]
    ): OutcomePrediction {
        // Simple logistic regression-like prediction
        let completionProbability = this.calculateCompletionProbability(features, historicalProjects)

        // Adjust for project state
        if (project.currentState === 'dormant') completionProbability *= 0.3
        else if (project.currentState === 'abandoned') completionProbability *= 0.1

        // Expected completion date
        const remainingWork = Math.max(1, (100 - completionProbability * 100))
        const dailyProgress = features.activityRate * completionProbability
        const daysToComplete = dailyProgress > 0 ? remainingWork / dailyProgress : 365
        const expectedCompletionDate = new Date(Date.now() + daysToComplete * 24 * 60 * 60 * 1000)

        // Risk level
        let riskLevel: 'low' | 'medium' | 'high' = 'medium'
        if (completionProbability > 0.7) riskLevel = 'low'
        else if (completionProbability < 0.3) riskLevel = 'high'

        // Confidence based on data quality
        const confidence = Math.min(0.9, features.similarPastProjects / 5 + features.consistency)

        // Contributing factors
        const factors = this.identifyFactors(features, completionProbability)

        return {
            project: project.project,
            completionProbability,
            expectedCompletionDate,
            riskLevel,
            confidence,
            factors
        }
    }

    /**
     * Calculate completion probability using statistical model
     */
    private calculateCompletionProbability(
        features: PredictionFeatures,
        historicalProjects: ProjectActivity[]
    ): number {
        // Weights based on feature importance (would be learned in real ML)
        const weights = {
            activityRate: 0.3,
            consistency: 0.25,
            similarPastProjects: 0.2,
            cognitiveLoad: -0.15, // Negative because higher load reduces completion
            projectAge: -0.1 // Older projects less likely to complete
        }

        // Normalize features to 0-1 scale
        const normalizedFeatures = {
            activityRate: Math.min(1, features.activityRate / 20), // 20 files/day = high activity
            consistency: features.consistency,
            similarPastProjects: Math.min(1, features.similarPastProjects / 10),
            cognitiveLoad: features.cognitiveLoad,
            projectAge: Math.min(1, features.projectAge / 365) // 1 year max
        }

        // Calculate weighted sum
        let score = 0
        for (const [feature, weight] of Object.entries(weights)) {
            score += normalizedFeatures[feature as keyof typeof normalizedFeatures] * weight
        }

        // Sigmoid function to convert to probability
        return 1 / (1 + Math.exp(-score))
    }

    /**
     * Calculate activity consistency
     */
    private calculateConsistency(
        project: ProjectActivity,
        historicalProjects: ProjectActivity[]
    ): number {
        // Simplified: consistency based on how steady the activity rate is
        // In real ML, this would use time series analysis
        const avgActivity = project.filesPerDay || 0
        const projectAge = Math.floor((Date.now() - project.firstActivity.getTime()) / (1000 * 60 * 60 * 24))
        const variance = Math.abs(avgActivity - project.fileCount / Math.max(1, projectAge))
        return Math.max(0, 1 - variance / avgActivity)
    }

    /**
     * Identify key factors affecting prediction
     */
    private identifyFactors(features: PredictionFeatures, probability: number): string[] {
        const factors: string[] = []

        if (features.activityRate > 10) {
            factors.push('High activity rate increases completion likelihood')
        } else if (features.activityRate < 2) {
            factors.push('Low activity rate suggests stalled progress')
        }

        if (features.consistency > 0.7) {
            factors.push('Consistent activity pattern is positive indicator')
        } else {
            factors.push('Inconsistent activity reduces completion probability')
        }

        if (features.cognitiveLoad > 0.7) {
            factors.push('High cognitive load from concurrent projects')
        }

        if (features.similarPastProjects > 3) {
            factors.push('Similar past projects completed successfully')
        }

        return factors.slice(0, 3) // Top 3 factors
    }

    /**
     * Generate trajectory recommendations
     */
    private generateTrajectoryRecommendations(
        completionRate: number,
        burnoutProb: number,
        newProjectRate: number,
        productivityTrend: string,
        currentProjects: number
    ): string[] {
        const recommendations: string[] = []

        if (burnoutProb > 0.6) {
            recommendations.push('Schedule mandatory rest periods to prevent burnout')
        }

        if (completionRate < 0.4) {
            recommendations.push('Focus on completing existing projects before starting new ones')
        }

        if (newProjectRate > 0.5) {
            recommendations.push('Implement project intake limits to maintain focus')
        }

        if (productivityTrend === 'decreasing') {
            recommendations.push('Investigate factors causing productivity decline')
        }

        if (currentProjects > 5) {
            recommendations.push('Reduce concurrent projects to improve completion rates')
        }

        return recommendations
    }
}

export const predictionModel = PredictionModel.getInstance()