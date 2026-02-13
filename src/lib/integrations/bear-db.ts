
import Database from 'better-sqlite3'
import path from 'path'
import os from 'os'

export interface BearNote {
    id: string
    title: string
    text: string
    modificationDate: Date
    creationDate: Date
    isTrashed: boolean
    tags: string[]
}

export class BearDB {
    private db: Database.Database
    private static instance: BearDB

    private constructor() {
        const dbPath = path.join(
            os.homedir(),
            'Library/Group Containers/9K33E3U3T4.net.shinyfrog.bear/Application Data/database.sqlite'
        )

        try {
            this.db = new Database(dbPath, { readonly: true })
        } catch (error) {
            console.error('Failed to open Bear database:', error)
            throw new Error('Could not connect to Bear database. Make sure Bear is installed.')
        }
    }

    public static getInstance(): BearDB {
        if (!BearDB.instance) {
            BearDB.instance = new BearDB()
        }
        return BearDB.instance
    }

    /**
     * Get recent notes across all projects
     */
    public getRecentNotes(limit: number = 10): BearNote[] {
        const query = `
            SELECT 
                ZUNIQUEIDENTIFIER as id,
                ZTITLE as title,
                ZTEXT as text,
                ZMODIFICATIONDATE as modificationDate,
                ZCREATIONDATE as creationDate,
                ZTRASHED as isTrashed
            FROM ZSFNOTE
            WHERE ZTRASHED = 0
            ORDER BY ZMODIFICATIONDATE DESC
            LIMIT ?
        `

        const rows = this.db.prepare(query).all(limit) as any[]
        return rows.map(this.mapRowToNote)
    }

    /**
     * Search notes by text content
     */
    public searchNotes(searchTerm: string, limit: number = 20): BearNote[] {
        const query = `
            SELECT 
                ZUNIQUEIDENTIFIER as id,
                ZTITLE as title,
                ZTEXT as text,
                ZMODIFICATIONDATE as modificationDate,
                ZCREATIONDATE as creationDate,
                ZTRASHED as isTrashed
            FROM ZSFNOTE
            WHERE ZTRASHED = 0 
            AND (ZTITLE LIKE ? OR ZTEXT LIKE ?)
            ORDER BY ZMODIFICATIONDATE DESC
            LIMIT ?
        `

        const term = `%${searchTerm}%`
        const rows = this.db.prepare(query).all(term, term, limit) as any[]
        return rows.map(this.mapRowToNote)
    }

    /**
     * Get notes for a specific project (by tag)
     * Bear stores tags in the text as #tag, but we can also look at ZSFNOTE_ZTAG table if needed.
     * For simplicity and speed, we'll search the text for the tag.
     */
    public getNotesByTag(tag: string, limit: number = 20): BearNote[] {
        // Remove # if present
        const cleanTag = tag.replace(/^#/, '')
        const tagPattern = `%#${cleanTag}%`

        const query = `
            SELECT 
                ZUNIQUEIDENTIFIER as id,
                ZTITLE as title,
                ZTEXT as text,
                ZMODIFICATIONDATE as modificationDate,
                ZCREATIONDATE as creationDate,
                ZTRASHED as isTrashed
            FROM ZSFNOTE
            WHERE ZTRASHED = 0 
            AND ZTEXT LIKE ?
            ORDER BY ZMODIFICATIONDATE DESC
            LIMIT ?
        `

        const rows = this.db.prepare(query).all(tagPattern, limit) as any[]
        return rows.map(this.mapRowToNote)
    }

    /**
     * Get a specific note by ID
     */
    public getNoteById(id: string): BearNote | null {
        const query = `
            SELECT 
                ZUNIQUEIDENTIFIER as id,
                ZTITLE as title,
                ZTEXT as text,
                ZMODIFICATIONDATE as modificationDate,
                ZCREATIONDATE as creationDate,
                ZTRASHED as isTrashed
            FROM ZSFNOTE
            WHERE ZUNIQUEIDENTIFIER = ?
        `

        const row = this.db.prepare(query).get(id) as any
        if (!row) return null
        return this.mapRowToNote(row)
    }

    private mapRowToNote(row: any): BearNote {
        // Bear dates are Core Data timestamps (seconds since 2001-01-01)
        const CORE_DATA_OFFSET = 978307200000
        const modDate = new Date((row.modificationDate * 1000) + CORE_DATA_OFFSET)
        const createDate = new Date((row.creationDate * 1000) + CORE_DATA_OFFSET)

        // Extract tags from text (simple regex)
        const text = row.text || ''
        const tagRegex = /#[\w/]+/g
        const tags = text.match(tagRegex) || []

        return {
            id: row.id,
            title: row.title,
            text: text,
            modificationDate: modDate,
            creationDate: createDate,
            isTrashed: !!row.isTrashed,
            tags: tags
        }
    }
}

export const bearDB = BearDB.getInstance()
