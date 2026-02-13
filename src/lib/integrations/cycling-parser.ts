import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'

export interface CyclingWorkout {
    startDate: Date
    endDate: Date
    duration: number // minutes
    distance?: number // km
    type: string
}

export interface CyclingData {
    exportDate: string
    workouts: CyclingWorkout[]
    count: number
}

export class CyclingParser {
    private dataPath: string

    constructor() {
        this.dataPath = join(homedir(), '.cortex', 'cycling-workouts.json')
    }

    /**
     * Check if cycling data is available
     */
    isAvailable(): boolean {
        return existsSync(this.dataPath)
    }

    /**
     * Get all cycling workouts
     */
    getWorkouts(): CyclingWorkout[] {
        try {
            if (!this.isAvailable()) {
                return []
            }

            const data = readFileSync(this.dataPath, 'utf-8')
            const parsed: CyclingData = JSON.parse(data)

            // Convert date strings to Date objects
            return parsed.workouts.map(w => ({
                ...w,
                startDate: new Date(w.startDate),
                endDate: new Date(w.endDate)
            }))
        } catch (error) {
            console.error('Error reading cycling data:', error)
            return []
        }
    }

    /**
     * Get workouts within date range
     */
    getWorkoutsInRange(startDate: Date, endDate: Date): CyclingWorkout[] {
        const workouts = this.getWorkouts()
        return workouts.filter(w =>
            w.startDate >= startDate && w.startDate <= endDate
        )
    }

    /**
     * Get recent workouts
     */
    getRecentWorkouts(days: number = 30): CyclingWorkout[] {
        const now = new Date()
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
        return this.getWorkoutsInRange(startDate, now)
    }

    /**
     * Get cycling statistics
     */
    getStats(days: number = 30) {
        const workouts = this.getRecentWorkouts(days)

        if (workouts.length === 0) {
            return {
                totalWorkouts: 0,
                totalDuration: 0,
                averageDuration: 0,
                daysSinceLastWorkout: null,
                period: `last ${days} days`
            }
        }

        const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0)
        const lastWorkout = workouts[0] // Already sorted newest first
        const daysSince = Math.floor((Date.now() - lastWorkout.startDate.getTime()) / (1000 * 60 * 60 * 24))

        return {
            totalWorkouts: workouts.length,
            totalDuration: Math.round(totalDuration),
            averageDuration: Math.round(totalDuration / workouts.length),
            daysSinceLastWorkout: daysSince,
            lastWorkoutDate: lastWorkout.startDate.toISOString(),
            period: `last ${days} days`
        }
    }
}

// Export singleton
export const cyclingParser = new CyclingParser()
