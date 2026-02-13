import { createReadStream, existsSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import { createInterface } from 'readline'

export interface HealthWorkout {
    type: string
    date: Date
    duration: number // minutes
    distance?: number // km
    calories?: number
    startDate: Date
    endDate: Date
}

export interface HealthMedication {
    name: string
    date: Date
    dosage?: string
}

export interface HealthSleep {
    date: Date
    duration: number // hours
    startDate: Date
    endDate: Date
    quality?: string
}

export interface HealthMetric {
    type: string
    value: number
    unit: string
    date: Date
}

export interface HealthExport {
    exportDate: Date
    workouts: HealthWorkout[]
    medications: HealthMedication[]
    sleepData: HealthSleep[]
    heartRateVariability: HealthMetric[]
    vo2Max: HealthMetric[]
    activeEnergy: HealthMetric[]
    heartRate: HealthMetric[]
    bloodPressure: { systolic: HealthMetric[], diastolic: HealthMetric[] }
    steps: HealthMetric[]
    restingHeartRate: HealthMetric[]
    bodyTemperature: HealthMetric[]
    bloodGlucose: HealthMetric[]
    weight: HealthMetric[]
    bodyFatPercentage: HealthMetric[]
    respiratoryRate: HealthMetric[]
    oxygenSaturation: HealthMetric[]
    walkingRunningDistance: HealthMetric[]
    flightsClimbed: HealthMetric[]
    standHours: HealthMetric[]
}

export class AppleHealthParser {
    private exportPath: string

    constructor() {
        this.exportPath = join(homedir(), '.cortex', 'apple_health_export', 'export.xml')
    }

    /**
     * Parse Apple Health export XML using streams
     * @param options.minDate Only parse records after this date
     */
    async parseExport(options: { minDate?: Date } = {}): Promise<HealthExport | null> {
        if (!existsSync(this.exportPath)) {
            console.log('No Health export found. Export from Health.app first.')
            return null
        }

        const minDate = options.minDate || new Date('2000-01-01')
        const result: HealthExport = {
            exportDate: new Date(),
            workouts: [],
            medications: [],
            sleepData: [],
            heartRateVariability: [],
            vo2Max: [],
            activeEnergy: [],
            heartRate: [],
            bloodPressure: { systolic: [], diastolic: [] },
            steps: [],
            restingHeartRate: [],
            bodyTemperature: [],
            bloodGlucose: [],
            weight: [],
            bodyFatPercentage: [],
            respiratoryRate: [],
            oxygenSaturation: [],
            walkingRunningDistance: [],
            flightsClimbed: [],
            standHours: []
        }

        try {
            const fileStream = createReadStream(this.exportPath, { encoding: 'utf8' })
            const rl = createInterface({
                input: fileStream,
                crlfDelay: Infinity
            })

            let exportDateFound = false

            for await (const line of rl) {
                const trimmed = line.trim()

                // Extract Export Date
                if (!exportDateFound && trimmed.startsWith('<ExportDate')) {
                    const match = trimmed.match(/value="([^"]+)"/)
                    if (match) {
                        result.exportDate = new Date(match[1])
                        exportDateFound = true
                    }
                    continue
                }

                // Parse Workouts
                if (trimmed.startsWith('<Workout')) {
                    this.parseWorkoutLine(trimmed, result, minDate)
                    continue
                }

                // Parse Records
                if (trimmed.startsWith('<Record')) {
                    this.parseRecordLine(trimmed, result, minDate)
                    continue
                }
            }

            // Sort all arrays (descending date)
            this.sortResults(result)

            return result

        } catch (error) {
            console.error('Error streaming Health export:', error)
            return null
        }
    }

    private parseAttribute(line: string, attr: string): string | null {
        // Optimised regex for specific attribute
        const match = line.match(new RegExp(`${attr}="([^"]+)"`))
        return match ? match[1] : null
    }

    private parseWorkoutLine(line: string, result: HealthExport, minDate: Date) {
        const startDateStr = this.parseAttribute(line, 'startDate')
        if (!startDateStr) return

        const startDate = new Date(startDateStr)
        if (startDate < minDate) return

        const type = this.parseAttribute(line, 'workoutActivityType') || 'Unknown'

        // Only keep Cycling for now to save memory, or maybe others if needed
        if (type.includes('Cycling') || type.includes('Biking')) {
            const endDateStr = this.parseAttribute(line, 'endDate') || startDateStr
            const durationStr = this.parseAttribute(line, 'duration')
            const distanceStr = this.parseAttribute(line, 'totalDistance')
            const energyStr = this.parseAttribute(line, 'totalEnergyBurned')

            const endDate = new Date(endDateStr)

            result.workouts.push({
                type,
                date: startDate, // use start date as main date
                startDate,
                endDate,
                duration: durationStr ? parseFloat(durationStr) : 0,
                distance: distanceStr ? parseFloat(distanceStr) : undefined,
                calories: energyStr ? parseFloat(energyStr) : undefined
            })
        }
    }

    private parseRecordLine(line: string, result: HealthExport, minDate: Date) {
        const type = this.parseAttribute(line, 'type')
        if (!type) return

        const startDateStr = this.parseAttribute(line, 'startDate') || this.parseAttribute(line, 'creationDate')
        if (!startDateStr) return

        const date = new Date(startDateStr)
        if (date < minDate) return

        const valueStr = this.parseAttribute(line, 'value')
        if (!valueStr && !type.includes('SleepAnalysis')) return

        const unit = this.parseAttribute(line, 'unit') || ''
        const value = valueStr ? parseFloat(valueStr) : 0

        // Map types to result arrays
        if (type.includes('HeartRateVariabilitySDNN')) {
            result.heartRateVariability.push({ type: 'HRV', value, unit, date })
        } else if (type.includes('VO2Max')) {
            result.vo2Max.push({ type: 'VO2Max', value, unit, date })
        } else if (type.includes('SleepAnalysis')) {
            if (valueStr === 'HKCategoryValueSleepAnalysisAsleep' || valueStr === 'ASLEEP') {
                const endDateStr = this.parseAttribute(line, 'endDate') || startDateStr
                const endDate = new Date(endDateStr)
                const duration = (endDate.getTime() - date.getTime()) / (1000 * 60 * 60) // hours

                result.sleepData.push({
                    date,
                    startDate: date,
                    endDate,
                    duration,
                    quality: 'Asleep'
                })
            }
        } else if (type.includes('RestingHeartRate')) {
            result.restingHeartRate.push({ type: 'RHR', value, unit, date })
        } else if (type.includes('StepCount')) {
            result.steps.push({ type: 'Steps', value, unit: 'count', date })
        } else if (type.includes('ActiveEnergyBurned')) {
            result.activeEnergy.push({ type: 'ActiveEnergy', value, unit: 'kcal', date })
        }
        // Add other metrics as needed (keeping it light for now)
    }

    private sortResults(result: HealthExport) {
        const sortFn = (a: { date: Date }, b: { date: Date }) => b.date.getTime() - a.date.getTime()

        result.workouts.sort(sortFn)
        result.sleepData.sort(sortFn)
        result.heartRateVariability.sort(sortFn)
        result.restingHeartRate.sort(sortFn)
        result.vo2Max.sort(sortFn)
        result.steps.sort(sortFn)
    }

    /* Old Helper Methods Wrapped for Compatibility */

    async getAverageHRV(days: number = 7): Promise<number | null> {
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)

        const data = await this.parseExport({ minDate: cutoff })
        if (!data || data.heartRateVariability.length === 0) return null

        const sum = data.heartRateVariability.reduce((acc, h) => acc + h.value, 0)
        return Math.round(sum / data.heartRateVariability.length)
    }

    async getAverageSleep(days: number = 7): Promise<number | null> {
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)

        const data = await this.parseExport({ minDate: cutoff })
        if (!data || data.sleepData.length === 0) return null

        const sum = data.sleepData.reduce((acc, s) => acc + s.duration, 0)
        return parseFloat((sum / data.sleepData.length).toFixed(1))
    }

    async getCyclingWorkouts(days: number = 90): Promise<HealthWorkout[]> {
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)
        const data = await this.parseExport({ minDate: cutoff })
        return data ? data.workouts : []
    }

    isAvailable(): boolean {
        return existsSync(this.exportPath)
    }

    getExportInstructions(): string {
        return `
# Apple Health Export Instructions
1. Open **Health** app on iPhone
2. Tap your **Profile** (top right)
3. Scroll down and tap **Export All Health Data**
4. Save the zip file, AirDrop to Mac, Unzip.
5. Move folder to: ${join(homedir(), '.cortex', 'apple_health_export')}
`
    }
}

export const healthParser = new AppleHealthParser()
