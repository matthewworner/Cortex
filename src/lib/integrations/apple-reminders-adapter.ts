import Database from 'better-sqlite3'
import { homedir } from 'os'
import { join } from 'path'
import { existsSync, readdirSync } from 'fs'

export interface Reminder {
    id: number
    title: string
    notes?: string
    dueDate?: Date
    completionDate?: Date
    priority: number
    list: string
    isCompleted: boolean
    createdDate: Date
    modifiedDate: Date
    url?: string
}

export interface RemindersList {
    id: number
    name: string
    color?: string
    reminderCount: number
}

export class AppleRemindersAdapter {
    private db: Database.Database | null = null
    private dbPath: string | null = null

    constructor() {
        this.dbPath = this.findRemindersDatabase()
    }

    /**
     * Find the Apple Reminders database
     * Location varies by macOS version and user
     */
    private findRemindersDatabase(): string | null {
        const possiblePaths = [
            // macOS Catalina and later
            join(homedir(), 'Library/Reminders/Container_v1/Stores'),
            // Alternative location
            join(homedir(), 'Library/Group Containers/group.com.apple.reminders/Stores'),
        ]

        for (const basePath of possiblePaths) {
            if (existsSync(basePath)) {
                try {
                    const files = readdirSync(basePath)
                    const dbFile = files.find(f => f.startsWith('Data-') && f.endsWith('.sqlite'))
                    if (dbFile) {
                        return join(basePath, dbFile)
                    }
                } catch (error) {
                    console.error(`Error reading ${basePath}:`, error)
                }
            }
        }

        return null
    }

    /**
     * Open database connection
     */
    private openDatabase(): Database.Database {
        if (this.db) return this.db

        if (!this.dbPath) {
            throw new Error('Apple Reminders database not found. Please ensure Reminders.app is configured.')
        }

        if (!existsSync(this.dbPath)) {
            throw new Error(`Reminders database not found at: ${this.dbPath}`)
        }

        try {
            this.db = new Database(this.dbPath, { readonly: true })
            return this.db
        } catch (error) {
            throw new Error(`Failed to open Reminders database: ${error}`)
        }
    }

    /**
     * Get all reminders lists
     */
    getAllLists(): RemindersList[] {
        const db = this.openDatabase()

        try {
            const stmt = db.prepare(`
        SELECT 
          ZCDLIST.Z_PK as id,
          ZCDLIST.ZTITLE as name,
          ZCDLIST.ZCOLOR as color,
          COUNT(ZCDREMINDER.Z_PK) as reminderCount
        FROM ZCDLIST
        LEFT JOIN ZCDREMINDER ON ZCDREMINDER.ZLIST = ZCDLIST.Z_PK
        WHERE ZCDLIST.ZMARKEDFORREMOVAL = 0
        GROUP BY ZCDLIST.Z_PK
        ORDER BY ZCDLIST.ZORDER
      `)

            const rows = stmt.all() as any[]
            return rows.map(row => ({
                id: row.id,
                name: row.name || 'Untitled List',
                color: row.color,
                reminderCount: row.reminderCount || 0
            }))
        } catch (error) {
            console.error('Error fetching reminder lists:', error)
            return []
        }
    }

    /**
     * Get all reminders
     */
    getAllReminders(options?: {
        includeCompleted?: boolean
        listId?: number
    }): Reminder[] {
        const db = this.openDatabase()

        try {
            let query = `
        SELECT 
          ZCDREMINDER.Z_PK as id,
          ZCDREMINDER.ZTITLE as title,
          ZCDREMINDER.ZNOTES as notes,
          ZCDREMINDER.ZDUEDATE as dueDate,
          ZCDREMINDER.ZCOMPLETIONDATE as completionDate,
          ZCDREMINDER.ZPRIORITY as priority,
          ZCDREMINDER.ZISCOMPLETED as isCompleted,
          ZCDREMINDER.ZCREATIONDATE as createdDate,
          ZCDREMINDER.ZMODIFICATIONDATE as modifiedDate,
          ZCDREMINDER.ZURLSTRING as url,
          ZCDLIST.ZTITLE as listName
        FROM ZCDREMINDER
        LEFT JOIN ZCDLIST ON ZCDREMINDER.ZLIST = ZCDLIST.Z_PK
        WHERE ZCDREMINDER.ZMARKEDFORREMOVAL = 0
      `

            const params: any = {}

            if (!options?.includeCompleted) {
                query += ' AND ZCDREMINDER.ZISCOMPLETED = 0'
            }

            if (options?.listId) {
                query += ' AND ZCDREMINDER.ZLIST = $listId'
                params.listId = options.listId
            }

            query += ' ORDER BY ZCDREMINDER.ZORDER'

            const stmt = db.prepare(query)
            const rows = stmt.all(params) as any[]

            return rows.map(row => ({
                id: row.id,
                title: row.title || 'Untitled',
                notes: row.notes || undefined,
                dueDate: row.dueDate ? this.convertAppleDate(row.dueDate) : undefined,
                completionDate: row.completionDate ? this.convertAppleDate(row.completionDate) : undefined,
                priority: row.priority || 0,
                list: row.listName || 'Default',
                isCompleted: Boolean(row.isCompleted),
                createdDate: this.convertAppleDate(row.createdDate),
                modifiedDate: this.convertAppleDate(row.modifiedDate),
                url: row.url || undefined
            }))
        } catch (error) {
            console.error('Error fetching reminders:', error)
            return []
        }
    }

    /**
     * Get reminders due today
     */
    getRemindersDueToday(): Reminder[] {
        const allReminders = this.getAllReminders({ includeCompleted: false })
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        return allReminders.filter(reminder => {
            if (!reminder.dueDate) return false
            const dueDate = new Date(reminder.dueDate)
            return dueDate >= today && dueDate < tomorrow
        })
    }

    /**
     * Get overdue reminders
     */
    getOverdueReminders(): Reminder[] {
        const allReminders = this.getAllReminders({ includeCompleted: false })
        const now = new Date()

        return allReminders.filter(reminder => {
            if (!reminder.dueDate) return false
            return new Date(reminder.dueDate) < now
        })
    }

    /**
     * Get recently completed reminders
     */
    getRecentlyCompleted(days: number = 7): Reminder[] {
        const allReminders = this.getAllReminders({ includeCompleted: true })
        const cutoff = new Date()
        cutoff.setDate(cutoff.getDate() - days)

        return allReminders.filter(reminder => {
            if (!reminder.isCompleted || !reminder.completionDate) return false
            return new Date(reminder.completionDate) >= cutoff
        })
    }

    /**
     * Search reminders by title or notes
     */
    searchReminders(query: string): Reminder[] {
        const allReminders = this.getAllReminders({ includeCompleted: false })
        const lowerQuery = query.toLowerCase()

        return allReminders.filter(reminder => {
            const titleMatch = reminder.title.toLowerCase().includes(lowerQuery)
            const notesMatch = reminder.notes?.toLowerCase().includes(lowerQuery)
            return titleMatch || notesMatch
        })
    }

    /**
     * Get statistics
     */
    getStatistics() {
        const allReminders = this.getAllReminders({ includeCompleted: true })
        const incomplete = allReminders.filter(r => !r.isCompleted)
        const completed = allReminders.filter(r => r.isCompleted)
        const overdue = this.getOverdueReminders()
        const dueToday = this.getRemindersDueToday()

        return {
            total: allReminders.length,
            incomplete: incomplete.length,
            completed: completed.length,
            overdue: overdue.length,
            dueToday: dueToday.length,
            completionRate: allReminders.length > 0
                ? (completed.length / allReminders.length * 100).toFixed(1)
                : '0.0'
        }
    }

    /**
     * Convert Apple's Core Data timestamp to JavaScript Date
     * Apple uses seconds since 2001-01-01 00:00:00 UTC
     */
    private convertAppleDate(timestamp: number): Date {
        const appleEpoch = new Date('2001-01-01T00:00:00Z').getTime()
        return new Date(appleEpoch + timestamp * 1000)
    }

    /**
     * Check if database is accessible
     */
    isAvailable(): boolean {
        try {
            if (!this.dbPath) return false
            if (!existsSync(this.dbPath)) return false
            const db = this.openDatabase()
            // Try a simple query
            const stmt = db.prepare('SELECT COUNT(*) as count FROM ZCDREMINDER')
            stmt.get()
            return true
        } catch (error) {
            console.error('Reminders database not accessible:', error)
            return false
        }
    }

    /**
     * Get database info
     */
    getDatabaseInfo() {
        return {
            path: this.dbPath,
            available: this.isAvailable(),
            location: this.dbPath ? 'found' : 'not found'
        }
    }

    /**
     * Close database connection
     */
    close() {
        if (this.db) {
            this.db.close()
            this.db = null
        }
    }
}

// Export singleton instance
export const remindersAdapter = new AppleRemindersAdapter()
