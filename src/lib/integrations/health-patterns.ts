import { HealthExport, HealthMetric, HealthWorkout, HealthSleep } from './apple-health-parser'

export interface HealthTrend {
    metric: string
    direction: 'increasing' | 'decreasing' | 'stable'
    changePercent: number
    period: string
    significance: 'high' | 'medium' | 'low'
}

export interface HealthCorrelation {
    metric1: string
    metric2: string
    correlation: number // -1 to 1
    strength: 'strong' | 'moderate' | 'weak'
    direction: 'positive' | 'negative'
    significance: 'high' | 'medium' | 'low'
}

export interface HealthInsight {
    type: 'trend' | 'correlation' | 'anomaly' | 'recommendation'
    title: string
    description: string
    severity: 'high' | 'medium' | 'low'
    metrics: string[]
    timeframe: string
}

export class HealthPatternsAnalyzer {
    private healthData: HealthExport

    constructor(healthData: HealthExport) {
        this.healthData = healthData
    }

    /**
     * Analyze trends in health metrics over time
     */
    analyzeTrends(days: number = 30): HealthTrend[] {
        const trends: HealthTrend[] = []
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)

        // Analyze each metric type
        const metricsToAnalyze = [
            { data: this.healthData.heartRateVariability, name: 'Heart Rate Variability' },
            { data: this.healthData.vo2Max, name: 'VO2 Max' },
            { data: this.healthData.activeEnergy, name: 'Active Energy' },
            { data: this.healthData.heartRate, name: 'Heart Rate' },
            { data: this.healthData.restingHeartRate, name: 'Resting Heart Rate' },
            { data: this.healthData.steps, name: 'Steps' },
            { data: this.healthData.weight, name: 'Weight' },
            { data: this.healthData.bodyFatPercentage, name: 'Body Fat Percentage' }
        ]

        for (const metric of metricsToAnalyze) {
            const recentData = metric.data.filter(d => d.date >= cutoff)
            if (recentData.length < 7) continue // Need minimum data points

            const trend = this.calculateTrend(recentData, metric.name, days)
            if (trend) trends.push(trend)
        }

        return trends
    }

    /**
     * Find correlations between health metrics
     */
    analyzeCorrelations(days: number = 30): HealthCorrelation[] {
        const correlations: HealthCorrelation[] = []
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)

        // Define metric pairs to analyze
        const pairs = [
            ['Active Energy', 'Steps'],
            ['Heart Rate Variability', 'Sleep Duration'],
            ['Resting Heart Rate', 'Active Energy'],
            ['Weight', 'Body Fat Percentage'],
            ['VO2 Max', 'Active Energy'],
            ['Steps', 'Walking/Running Distance']
        ]

        for (const [metric1, metric2] of pairs) {
            const data1 = this.getMetricData(metric1).filter(d => d.date >= cutoff)
            const data2 = this.getMetricData(metric2).filter(d => d.date >= cutoff)

            if (data1.length >= 7 && data2.length >= 7) {
                const correlation = this.calculateCorrelation(data1, data2, metric1, metric2)
                if (correlation) correlations.push(correlation)
            }
        }

        return correlations
    }

    /**
     * Generate actionable health insights
     */
    generateInsights(): HealthInsight[] {
        const insights: HealthInsight[] = []

        // Trend-based insights
        const trends = this.analyzeTrends(30)
        for (const trend of trends) {
            if (trend.significance === 'high') {
                insights.push({
                    type: 'trend',
                    title: `${trend.metric} ${trend.direction}`,
                    description: `${trend.metric} has ${trend.direction === 'increasing' ? 'increased' : 'decreased'} by ${Math.abs(trend.changePercent)}% over the last ${trend.period}`,
                    severity: trend.direction === 'decreasing' && ['Heart Rate Variability', 'VO2 Max'].includes(trend.metric) ? 'high' : 'medium',
                    metrics: [trend.metric],
                    timeframe: trend.period
                })
            }
        }

        // Correlation-based insights
        const correlations = this.analyzeCorrelations(30)
        for (const corr of correlations) {
            if (corr.significance === 'high' && Math.abs(corr.correlation) > 0.7) {
                insights.push({
                    type: 'correlation',
                    title: `Strong ${corr.direction} correlation between ${corr.metric1} and ${corr.metric2}`,
                    description: `${corr.metric1} and ${corr.metric2} show a ${corr.strength} ${corr.direction} relationship`,
                    severity: 'medium',
                    metrics: [corr.metric1, corr.metric2],
                    timeframe: '30 days'
                })
            }
        }

        // Workout and sleep insights
        const workoutInsights = this.analyzeWorkoutPatterns()
        insights.push(...workoutInsights)

        const sleepInsights = this.analyzeSleepPatterns()
        insights.push(...sleepInsights)

        return insights.sort((a, b) => {
            const severityOrder = { high: 3, medium: 2, low: 1 }
            return severityOrder[b.severity] - severityOrder[a.severity]
        })
    }

    /**
     * Calculate trend for a metric
     */
    private calculateTrend(data: HealthMetric[], metricName: string, days: number): HealthTrend | null {
        if (data.length < 2) return null

        const sorted = data.sort((a, b) => a.date.getTime() - b.date.getTime())
        const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2))
        const secondHalf = sorted.slice(Math.floor(sorted.length / 2))

        const firstAvg = firstHalf.reduce((sum, d) => sum + d.value, 0) / firstHalf.length
        const secondAvg = secondHalf.reduce((sum, d) => sum + d.value, 0) / secondHalf.length

        const changePercent = ((secondAvg - firstAvg) / firstAvg) * 100
        const direction = Math.abs(changePercent) < 5 ? 'stable' : (changePercent > 0 ? 'increasing' : 'decreasing')
        const significance = Math.abs(changePercent) > 20 ? 'high' : Math.abs(changePercent) > 10 ? 'medium' : 'low'

        return {
            metric: metricName,
            direction: direction as any,
            changePercent: Math.round(changePercent * 10) / 10,
            period: `${days} days`,
            significance: significance as any
        }
    }

    /**
     * Calculate correlation between two metrics
     */
    private calculateCorrelation(data1: HealthMetric[], data2: HealthMetric[], name1: string, name2: string): HealthCorrelation | null {
        if (data1.length !== data2.length || data1.length < 2) return null

        // Simple Pearson correlation coefficient
        const n = data1.length
        const sum1 = data1.reduce((sum, d) => sum + d.value, 0)
        const sum2 = data2.reduce((sum, d) => sum + d.value, 0)
        const sum1Sq = data1.reduce((sum, d) => sum + d.value * d.value, 0)
        const sum2Sq = data2.reduce((sum, d) => sum + d.value * d.value, 0)
        const sumProd = data1.reduce((sum, d, i) => sum + d.value * data2[i].value, 0)

        const numerator = n * sumProd - sum1 * sum2
        const denominator = Math.sqrt((n * sum1Sq - sum1 * sum1) * (n * sum2Sq - sum2 * sum2))

        if (denominator === 0) return null

        const correlation = numerator / denominator
        const absCorr = Math.abs(correlation)
        const strength = absCorr > 0.7 ? 'strong' : absCorr > 0.5 ? 'moderate' : 'weak'
        const direction = correlation > 0 ? 'positive' : 'negative'
        const significance = absCorr > 0.8 ? 'high' : absCorr > 0.6 ? 'medium' : 'low'

        return {
            metric1: name1,
            metric2: name2,
            correlation: Math.round(correlation * 100) / 100,
            strength: strength as any,
            direction: direction as any,
            significance: significance as any
        }
    }

    /**
     * Get metric data by name
     */
    private getMetricData(metricName: string): HealthMetric[] {
        switch (metricName) {
            case 'Heart Rate Variability': return this.healthData.heartRateVariability
            case 'VO2 Max': return this.healthData.vo2Max
            case 'Active Energy': return this.healthData.activeEnergy
            case 'Heart Rate': return this.healthData.heartRate
            case 'Resting Heart Rate': return this.healthData.restingHeartRate
            case 'Steps': return this.healthData.steps
            case 'Weight': return this.healthData.weight
            case 'Body Fat Percentage': return this.healthData.bodyFatPercentage
            case 'Sleep Duration': return this.healthData.sleepData.map(s => ({ type: 'Sleep', value: s.duration, unit: 'hours', date: s.date }))
            case 'Walking/Running Distance': return this.healthData.walkingRunningDistance
            default: return []
        }
    }

    /**
     * Analyze workout patterns
     */
    private analyzeWorkoutPatterns(): HealthInsight[] {
        const insights: HealthInsight[] = []
        const workouts = this.healthData.workouts

        if (workouts.length === 0) return insights

        // Check workout frequency
        const last30Days = workouts.filter(w => {
            const daysSince = (new Date().getTime() - w.date.getTime()) / (1000 * 60 * 60 * 24)
            return daysSince <= 30
        })

        if (last30Days.length < 3) {
            insights.push({
                type: 'recommendation',
                title: 'Low workout frequency',
                description: `Only ${last30Days.length} workouts in the last 30 days. Consider increasing activity for better health.`,
                severity: 'medium',
                metrics: ['Workouts'],
                timeframe: '30 days'
            })
        }

        // Check for workout streaks or patterns
        const sortedWorkouts = workouts.sort((a, b) => b.date.getTime() - a.date.getTime())
        if (sortedWorkouts.length > 1) {
            const daysBetween = (sortedWorkouts[0].date.getTime() - sortedWorkouts[1].date.getTime()) / (1000 * 60 * 60 * 24)
            if (daysBetween > 7) {
                insights.push({
                    type: 'recommendation',
                    title: 'Workout consistency',
                    description: `It's been ${Math.round(daysBetween)} days since your last workout. Try to maintain regular activity.`,
                    severity: 'low',
                    metrics: ['Workouts'],
                    timeframe: 'current'
                })
            }
        }

        return insights
    }

    /**
     * Analyze sleep patterns
     */
    private analyzeSleepPatterns(): HealthInsight[] {
        const insights: HealthInsight[] = []
        const sleepData = this.healthData.sleepData

        if (sleepData.length === 0) return insights

        // Calculate average sleep
        const totalSleep = sleepData.reduce((sum, s) => sum + s.duration, 0)
        const avgSleep = totalSleep / sleepData.length

        if (avgSleep < 7) {
            insights.push({
                type: 'recommendation',
                title: 'Insufficient sleep',
                description: `Average sleep duration is ${avgSleep.toFixed(1)} hours. Aim for 7-9 hours per night.`,
                severity: 'high',
                metrics: ['Sleep'],
                timeframe: 'overall'
            })
        } else if (avgSleep > 9) {
            insights.push({
                type: 'recommendation',
                title: 'Excessive sleep',
                description: `Average sleep duration is ${avgSleep.toFixed(1)} hours. This may indicate health concerns.`,
                severity: 'medium',
                metrics: ['Sleep'],
                timeframe: 'overall'
            })
        }

        // Check sleep consistency
        const last7Days = sleepData.slice(0, 7)
        if (last7Days.length >= 7) {
            const durations = last7Days.map(s => s.duration)
            const variance = this.calculateVariance(durations)
            if (variance > 2) {
                insights.push({
                    type: 'recommendation',
                    title: 'Inconsistent sleep',
                    description: 'Sleep duration varies significantly. Try to maintain consistent sleep schedule.',
                    severity: 'medium',
                    metrics: ['Sleep'],
                    timeframe: '7 days'
                })
            }
        }

        return insights
    }

    /**
     * Calculate variance of an array
     */
    private calculateVariance(values: number[]): number {
        const mean = values.reduce((sum, v) => sum + v, 0) / values.length
        const squaredDiffs = values.map(v => Math.pow(v - mean, 2))
        return squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length
    }
}