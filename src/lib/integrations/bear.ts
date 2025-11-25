// Bear app integration using x-callback-url
// Bear documentation: https://bear.app/faq/x-callback-url-scheme-documentation/

/**
 * Bear Note interface representing a note from Bear app
 */
export interface BearNote {
    identifier: string      // Note's unique identifier
    title: string          // Note title
    tags: string[]         // Array of tags (without # prefix)
    modificationDate: string // ISO 8601 format
    creationDate: string   // ISO 8601 format
    pin?: boolean         // Whether the note is pinned
    content?: string      // Note content (only available when opening a note)
}

/**
 * Options for creating a note
 */
export interface CreateNoteOptions {
    title?: string
    text?: string
    clipboard?: boolean   // If true, use clipboard content
    tags?: string[]
    openNote?: boolean    // If false, don't display the new note
    pin?: boolean         // Pin the note to the top
    edit?: boolean        // Place cursor in editor
    timestamp?: boolean   // Prepend current date/time
}

/**
 * Options for adding text to a note
 */
export interface AddTextOptions {
    mode?: 'append' | 'prepend' | 'replace' | 'replace_all'
    newLine?: boolean     // Force new line when appending
    header?: string       // Add text under specific header
    openNote?: boolean    // If false, don't display the note
    edit?: boolean        // Place cursor in editor
    timestamp?: boolean   // Prepend current date/time
}

/**
 * Bear Integration class for macOS
 * 
 * This class implements Bear's x-callback-url API for deep linking integration.
 * Some features require a Bear API token, which can be generated from:
 * - macOS: Help → Advanced → API Token → Copy Token
 * 
 * Note: Token generated on macOS is not valid for iOS and vice-versa.
 */
export class BearIntegration {
    private apiToken?: string
    private baseUrl = 'bear://x-callback-url'

    constructor(apiToken?: string) {
        this.apiToken = apiToken
    }

    /**
     * Set or update the Bear API token
     */
    setApiToken(token: string) {
        this.apiToken = token
    }

    /**
     * Build a Bear x-callback-url with proper encoding
     */
    private buildUrl(action: string, params: Record<string, any>): string {
        const url = new URL(`${this.baseUrl}/${action}`)

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                if (Array.isArray(value)) {
                    url.searchParams.set(key, value.join(','))
                } else if (typeof value === 'boolean') {
                    url.searchParams.set(key, value ? 'yes' : 'no')
                } else {
                    url.searchParams.set(key, String(value))
                }
            }
        })

        // Add token if available
        if (this.apiToken) {
            url.searchParams.set('token', this.apiToken)
        }

        return url.toString()
    }

    /**
     * Open a Bear URL in the default handler
     * Returns a promise that resolves when the URL is opened
     */
    private async openBearUrl(url: string): Promise<void> {
        if (typeof window !== 'undefined') {
            window.location.href = url
        } else {
            // For server-side or electron environments
            const { exec } = await import('child_process')
            exec(`open "${url}"`)
        }
    }

    /**
     * Execute a Bear x-callback-url and attempt to parse response
     * Note: Due to browser limitations, we can only trigger the URL, not read responses
     * For full response parsing, you'd need a native macOS companion app
     */
    private async executeBearUrl(url: string): Promise<void> {
        await this.openBearUrl(url)
    }

    /**
     * Search Bear notes by query term
     * @param query - Search term
     * @param tag - Optional: limit search to specific tag
     * @returns Array of matching notes (requires API token)
     */
    async searchNotes(query: string, tag?: string): Promise<BearNote[]> {
        if (!this.apiToken) {
            console.warn('Bear API token required for search results. Opening search in Bear...')
            const url = this.buildUrl('search', { term: query, tag })
            await this.executeBearUrl(url)
            return []
        }

        const url = this.buildUrl('search', { term: query, tag })

        // In a real implementation with a macOS companion app, you would:
        // 1. Use x-success callback to receive results
        // 2. Parse the JSON response
        // 3. Return the notes array

        // For now, we just trigger the search
        await this.executeBearUrl(url)

        // TODO: Implement proper callback handling with companion app
        return []
    }

    /**
     * Create a new note in Bear
     * @param options - Note creation options
     * @returns Note identifier (in full implementation)
     */
    async createNote(options: CreateNoteOptions): Promise<string | null> {
        const params: Record<string, any> = {}

        if (options.title) params.title = options.title
        if (options.text) params.text = options.text
        if (options.clipboard) params.clipboard = options.clipboard
        if (options.tags && options.tags.length > 0) {
            params.tags = options.tags.join(',')
        }
        if (options.openNote !== undefined) params.open_note = options.openNote
        if (options.pin) params.pin = options.pin
        if (options.edit) params.edit = options.edit
        if (options.timestamp) params.timestamp = options.timestamp

        const url = this.buildUrl('create', params)
        await this.executeBearUrl(url)

        // With proper x-callback-url handling, we'd receive the note identifier
        // For now, return null
        return null
    }

    /**
     * Get notes filtered by tag
     * @param tag - Tag to filter by (without # prefix)
     * @param search - Optional search term within tagged notes
     * @returns Array of notes with the specified tag (requires API token)
     */
    async getNotesByTag(tag: string, search?: string): Promise<BearNote[]> {
        if (!this.apiToken) {
            console.warn('Bear API token required for tag results. Opening tag in Bear...')
            const url = this.buildUrl('open-tag', { name: tag, search })
            await this.executeBearUrl(url)
            return []
        }

        const url = this.buildUrl('open-tag', { name: tag, search })
        await this.executeBearUrl(url)

        // TODO: Implement proper callback handling
        return []
    }

    /**
     * Get notes with todo items
     * @param search - Optional search term
     * @returns Array of notes with todos (requires API token)
     */
    async getTodoNotes(search?: string): Promise<BearNote[]> {
        if (!this.apiToken) {
            console.warn('Bear API token required for todo results. Opening todos in Bear...')
            const url = this.buildUrl('todo', { search })
            await this.executeBearUrl(url)
            return []
        }

        const url = this.buildUrl('todo', { search })
        await this.executeBearUrl(url)

        // TODO: Implement proper callback handling
        return []
    }

    /**
     * Get today's notes
     * @param search - Optional search term
     * @returns Array of today's notes (requires API token)
     */
    async getTodayNotes(search?: string): Promise<BearNote[]> {
        if (!this.apiToken) {
            console.warn('Bear API token required for today results. Opening today in Bear...')
            const url = this.buildUrl('today', { search })
            await this.executeBearUrl(url)
            return []
        }

        const url = this.buildUrl('today', { search })
        await this.executeBearUrl(url)

        // TODO: Implement proper callback handling
        return []
    }

    /**
     * Open a note in Bear by ID or title
     * @param noteIdOrTitle - Note identifier or title
     * @param isId - If true, treat as ID; if false, treat as title
     * @param options - Additional options (header to jump to, edit mode, etc.)
     */
    async openNote(
        noteIdOrTitle: string,
        isId: boolean = true,
        options?: {
            header?: string
            excludeTrashed?: boolean
            newWindow?: boolean
            float?: boolean
            showWindow?: boolean
            pin?: boolean
            edit?: boolean
        }
    ): Promise<BearNote | null> {
        const params: Record<string, any> = isId
            ? { id: noteIdOrTitle }
            : { title: noteIdOrTitle }

        if (options?.header) params.header = options.header
        if (options?.excludeTrashed) params.exclude_trashed = options.excludeTrashed
        if (options?.newWindow) params.new_window = options.newWindow
        if (options?.float) params.float = options.float
        if (options?.showWindow !== undefined) params.show_window = options.showWindow
        if (options?.pin) params.pin = options.pin
        if (options?.edit) params.edit = options.edit

        const url = this.buildUrl('open-note', params)
        await this.executeBearUrl(url)

        // With proper callback handling, we'd receive the note content
        return null
    }

    /**
     * Add text to an existing note
     * @param noteIdOrTitle - Note identifier or title
     * @param content - Text to add
     * @param isId - If true, treat as ID; if false, treat as title
     * @param options - Text addition options (mode, position, etc.)
     */
    async addToNote(
        noteIdOrTitle: string,
        content: string,
        isId: boolean = true,
        options?: AddTextOptions
    ): Promise<boolean> {
        const params: Record<string, any> = {
            text: content,
            ...(isId ? { id: noteIdOrTitle } : { title: noteIdOrTitle })
        }

        if (options?.mode) params.mode = options.mode
        if (options?.newLine) params.new_line = options.newLine
        if (options?.header) params.header = options.header
        if (options?.openNote !== undefined) params.open_note = options.openNote
        if (options?.edit) params.edit = options.edit
        if (options?.timestamp) params.timestamp = options.timestamp

        const url = this.buildUrl('add-text', params)
        await this.executeBearUrl(url)

        // With proper callback handling, we'd know if it succeeded
        return true
    }

    /**
     * Get all tags from Bear
     * @returns Array of tag names (requires API token)
     */
    async getAllTags(): Promise<string[]> {
        if (!this.apiToken) {
            console.warn('Bear API token required to retrieve tags list.')
            return []
        }

        const url = this.buildUrl('tags', {})
        await this.executeBearUrl(url)

        // TODO: Implement proper callback handling
        return []
    }

    /**
     * Rename a tag
     * @param oldName - Current tag name (without #)
     * @param newName - New tag name (without #)
     */
    async renameTag(oldName: string, newName: string): Promise<boolean> {
        const url = this.buildUrl('rename-tag', {
            name: oldName,
            new_name: newName
        })
        await this.executeBearUrl(url)
        return true
    }

    /**
     * Delete a tag from all notes
     * @param tagName - Tag to delete (without #)
     */
    async deleteTag(tagName: string): Promise<boolean> {
        const url = this.buildUrl('delete-tag', {
            name: tagName
        })
        await this.executeBearUrl(url)
        return true
    }

    /**
     * Move a note to trash
     * @param noteId - Note identifier
     */
    async trashNote(noteId: string): Promise<boolean> {
        const url = this.buildUrl('trash', { id: noteId })
        await this.executeBearUrl(url)
        return true
    }

    /**
     * Archive a note
     * @param noteId - Note identifier
     */
    async archiveNote(noteId: string): Promise<boolean> {
        const url = this.buildUrl('archive', { id: noteId })
        await this.executeBearUrl(url)
        return true
    }
}

/**
 * Helper function to create a singleton instance
 */
let bearInstance: BearIntegration | null = null

export function getBearIntegration(apiToken?: string): BearIntegration {
    if (!bearInstance) {
        bearInstance = new BearIntegration(apiToken)
    } else if (apiToken) {
        bearInstance.setApiToken(apiToken)
    }
    return bearInstance
}
