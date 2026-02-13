
/**
 * 🛡️ UNIVERSAL FILE ACCESS - SAFETY PROTOCOL
 * 
 * This module is strictly READ-ONLY.
 * It provides access to local files for the AI context but MUST NOT:
 * 1. Delete files
 * 2. Overwrite files
 * 3. Move files
 * 4. Change file permissions
 * 
 * Allowed operations:
 * - mdfind (Search)
 * - fs.readFile (Read)
 * - fs.stat (Metadata)
 * - pdftotext (Extract)
 * - textutil (Convert to stdout)
 */

import { exec } from 'child_process'
import { promisify } from 'util'
import path from 'path'
import fs from 'fs/promises'

const execAsync = promisify(exec)

export interface FileResult {
    path: string
    name: string
    kind: string
    modified: Date
    snippet?: string
}

export class UniversalFileAccess {
    private static instance: UniversalFileAccess

    private constructor() { }

    public static getInstance(): UniversalFileAccess {
        if (!UniversalFileAccess.instance) {
            UniversalFileAccess.instance = new UniversalFileAccess()
        }
        return UniversalFileAccess.instance
    }

    /**
     * Search for files using Spotlight (mdfind)
     * @param query The search query (e.g. "invoice water", "kind:pdf date:today")
     * @param limit Max results
     */
    public async searchFiles(query: string, limit: number = 10): Promise<FileResult[]> {
        // Construct mdfind query
        // We search for filename OR content matching the query
        // We exclude Library and System files to keep it relevant
        const mdfindQuery = `(kMDItemDisplayName == '*${query}*'c || kMDItemTextContent == '${query}'c) && kMDItemContentType != 'public.folder'`

        // Execute mdfind
        // -onlyin /Users/username restricts search to user home (safer/faster)
        try {
            const { stdout } = await execAsync(`mdfind -onlyin /Users/username "${mdfindQuery}" | head -n ${limit}`)

            const paths = stdout.trim().split('\n').filter(p => p.length > 0)

            // Get metadata for each file
            const results = await Promise.all(paths.map(async (filePath) => {
                try {
                    const stats = await fs.stat(filePath)
                    return {
                        path: filePath,
                        name: path.basename(filePath),
                        kind: path.extname(filePath).slice(1) || 'unknown',
                        modified: stats.mtime
                    }
                } catch (e) {
                    return null
                }
            }))

            return results.filter((r): r is FileResult => r !== null)
        } catch (error) {
            console.error('mdfind failed:', error)
            return []
        }
    }

    /**
     * Read the content of a file, handling PDFs and Text
     */
    public async readFileContent(filePath: string): Promise<string> {
        const ext = path.extname(filePath).toLowerCase()

        try {
            if (ext === '.pdf') {
                // Use pdftotext
                const { stdout } = await execAsync(`pdftotext -layout "${filePath}" -`)
                return stdout
            } else if (['.txt', '.md', '.json', '.ts', '.js', '.csv', '.xml'].includes(ext)) {
                // Read text directly
                return await fs.readFile(filePath, 'utf-8')
            } else if (['.doc', '.docx'].includes(ext)) {
                // Use textutil for Word docs (built-in macOS tool)
                const { stdout } = await execAsync(`textutil -convert txt -stdout "${filePath}"`)
                return stdout
            } else {
                return `[Preview not available for ${ext} files]`
            }
        } catch (error) {
            console.error(`Failed to read ${filePath}:`, error)
            return `[Error reading file: ${error}]`
        }
    }

    /**
     * Get recent files in specific directories
     */
    public async getRecentFiles(directories: string[] = ['/Users/username/Projects', '/Users/username/Documents'], limit: number = 10): Promise<FileResult[]> {
        // Find files modified in the last 7 days in these dirs
        // mdfind -onlyin DIR "kMDItemContentModificationDate >= $time.now(-7d)"

        const allResults: FileResult[] = []

        for (const dir of directories) {
            try {
                const cmd = `mdfind -onlyin "${dir}" "kMDItemContentModificationDate >= \\$time.now(-7d)" | head -n ${limit}`
                const { stdout } = await execAsync(cmd)
                const paths = stdout.trim().split('\n').filter(p => p.length > 0)

                for (const p of paths) {
                    try {
                        const stats = await fs.stat(p)
                        allResults.push({
                            path: p,
                            name: path.basename(p),
                            kind: path.extname(p).slice(1),
                            modified: stats.mtime
                        })
                    } catch (e) { }
                }
            } catch (e) {
                console.warn(`Failed to scan ${dir}:`, e)
            }
        }

        // Sort by modified date desc
        return allResults
            .sort((a, b) => b.modified.getTime() - a.modified.getTime())
            .slice(0, limit)
    }
}

export const universalFiles = UniversalFileAccess.getInstance()
