import { readFileSync, existsSync, writeFileSync } from 'fs'
import { join } from 'path'
import { homedir } from 'os'

export interface ShortcutReminder {
    title: string
    notes?: string
    dueDate?: string
    completed: boolean
    completionDate?: string
    priority: number
    list: string
    creationDate: string
    id: string
    url?: string
}

export interface RemindersExport {
    exportDate: string
    reminders: ShortcutReminder[]
    lists: string[]
    stats: {
        total: number
        completed: number
        incomplete: number
        dueToday: number
        overdue: number
    }
}

export class AppleRemindersShortcutAdapter {
    private exportPath: string

    constructor() {
        // File where Shortcut will save exported data
        this.exportPath = join(homedir(), '.cortex', 'reminders-export.json')
    }

    /**
     * Read the latest export from Apple Shortcut
     */
    readExport(): RemindersExport | null {
        try {
            if (!existsSync(this.exportPath)) {
                console.log('No reminders export found at:', this.exportPath)
                return null
            }

            const data = readFileSync(this.exportPath, 'utf-8')
            const parsed = JSON.parse(data)

            // Handle simple format (just exportDate + reminders array)
            if (parsed.reminders && !parsed.lists) {
                const reminders = parsed.reminders

                // Calculate lists
                const listsSet = new Set(reminders.map((r: any) => r.list))
                const lists = Array.from(listsSet) as string[]

                // Calculate stats
                const total = reminders.length
                const completed = reminders.filter((r: any) => r.completed).length
                const incomplete = total - completed

                const now = new Date()
                const today = new Date()
                today.setHours(0, 0, 0, 0)
                const tomorrow = new Date(today)
                tomorrow.setDate(tomorrow.getDate() + 1)

                const dueToday = reminders.filter((r: any) => {
                    if (!r.dueDate || r.dueDate === 'missing value') return false
                    const due = new Date(r.dueDate)
                    return due >= today && due < tomorrow
                }).length

                const overdue = reminders.filter((r: any) => {
                    if (!r.dueDate || r.dueDate === 'missing value' || r.completed) return false
                    return new Date(r.dueDate) < now
                }).length

                return {
                    exportDate: parsed.exportDate,
                    reminders: reminders,
                    lists: lists,
                    stats: {
                        total,
                        completed,
                        incomplete,
                        dueToday,
                        overdue
                    }
                }
            }

            return parsed as RemindersExport
        } catch (error) {
            console.error('Error reading reminders export:', error)
            return null
        }
    }

    /**
     * Get all reminders from latest export
     */
    getAllReminders(options?: { includeCompleted?: boolean }): ShortcutReminder[] {
        const exportData = this.readExport()
        if (!exportData) return []

        let reminders = exportData.reminders

        if (!options?.includeCompleted) {
            reminders = reminders.filter(r => !r.completed)
        }

        return reminders
    }

    /**
     * Get all lists
     */
    getAllLists(): string[] {
        const exportData = this.readExport()
        if (!exportData) return []
        return exportData.lists
    }

    /**
     * Get reminders due today
     */
    getRemindersDueToday(): ShortcutReminder[] {
        const reminders = this.getAllReminders({ includeCompleted: false })
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        return reminders.filter(r => {
            if (!r.dueDate) return false
            const dueDate = new Date(r.dueDate)
            return dueDate >= today && dueDate < tomorrow
        })
    }

    /**
     * Get overdue reminders
     */
    getOverdueReminders(): ShortcutReminder[] {
        const reminders = this.getAllReminders({ includeCompleted: false })
        const now = new Date()

        return reminders.filter(r => {
            if (!r.dueDate) return false
            return new Date(r.dueDate) < now
        })
    }

    /**
     * Get recently completed
     */
    getRecentlyCompleted(days: number = 7): ShortcutReminder[] {
        const reminders = this.getAllReminders({ includeCompleted: true })
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)

        return reminders.filter(r => {
            if (!r.completed || !r.completionDate) return false
            return new Date(r.completionDate) >= cutoff
        })
    }

    /**
     * Search reminders
     */
    searchReminders(query: string): ShortcutReminder[] {
        const reminders = this.getAllReminders({ includeCompleted: false })
        const lowerQuery = query.toLowerCase()

        return reminders.filter(r => {
            const titleMatch = r.title.toLowerCase().includes(lowerQuery)
            const notesMatch = r.notes?.toLowerCase().includes(lowerQuery)
            return titleMatch || notesMatch
        })
    }

    /**
     * Get statistics
     */
    getStatistics() {
        const exportData = this.readExport()
        if (!exportData) {
            return {
                total: 0,
                incomplete: 0,
                completed: 0,
                overdue: 0,
                dueToday: 0,
                completionRate: '0.0',
                lastExport: null
            }
        }

        return {
            ...exportData.stats,
            completionRate: exportData.stats.total > 0
                ? ((exportData.stats.completed / exportData.stats.total) * 100).toFixed(1)
                : '0.0',
            lastExport: exportData.exportDate
        }
    }

    /**
     * Check if export is available and recent
     */
    isAvailable(): boolean {
        return existsSync(this.exportPath)
    }

    /**
     * Get export age in hours
     */
    getExportAge(): number | null {
        const exportData = this.readExport()
        if (!exportData) return null

        const exportDate = new Date(exportData.exportDate)
        const now = new Date()
        const diffMs = now.getTime() - exportDate.getTime()
        return diffMs / (1000 * 60 * 60) // hours
    }

    /**
     * Get info about the export
     */
    getInfo() {
        const age = this.getExportAge()
        return {
            path: this.exportPath,
            available: this.isAvailable(),
            lastExport: age !== null ? `${age.toFixed(1)} hours ago` : 'never',
            needsUpdate: age !== null && age > 24,
            stats: this.getStatistics()
        }
    }

    /**
     * Create sample Shortcut instruction file
     */
    createShortcutInstructions() {
        const instructions = `# Apple Shortcuts Setup for Reminders Export

## Step 1: Create the Shortcut

1. Open **Shortcuts** app on Mac
2. Click **+** to create new Shortcut
3. Name it: "Export Reminders to Cortex"

## Step 2: Add Actions

Add these actions in order:

1. **Find Reminders** 
   - Filter: All Reminders
   - Sort by: None
   
2. **Get Details of Reminders**
   - Get: All Properties
   - Format: JSON

3. **Save File**
   - Where: ${this.exportPath}
   - Overwrite: Yes

## Step 3: Automate (Optional)

1. Click **⋯** (three dots) on the Shortcut
2. Select **Add to Dock** or **Add to Menu Bar**
3. Or create an **Automation**:
   - Open **Automations** tab
   - Create **Time of Day** automation
   - Run daily at 8am
   - Execute "Export Reminders to Cortex"

## Step 4: Run Once

1. Run the Shortcut manually once
2. Verify file created at: ${this.exportPath}
3. Refresh The Cortex to see your reminders

## Shortcut Template (Copy/Paste in Shortcuts)

\`\`\`
Find All Reminders
Get Details of Reminders
Save to ${this.exportPath} (overwrite)
\`\`\`

Done! The Cortex will now read your Reminders data.
`

        const instructionsPath = join(homedir(), '.cortex', 'REMINDERS_SETUP.md')
        writeFileSync(instructionsPath, instructions, 'utf-8')
        return instructionsPath
    }
}

// Export singleton
export const remindersShortcutAdapter = new AppleRemindersShortcutAdapter()
