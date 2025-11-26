import fs from 'fs'
import path from 'path'

const MAX_FILE_SIZE = 50 * 1024 // 50KB limit for reading files
const IGNORED_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', '.gemini'])
const IGNORED_FILES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', '.DS_Store', '.env', '.env.local'])

export interface FileNode {
    name: string
    path: string
    type: 'file' | 'directory'
    children?: FileNode[]
    size?: number
}

export function getProjectStructure(dir: string = process.cwd(), depth: number = 0, maxDepth: number = 3): FileNode[] {
    if (depth > maxDepth) return []

    const nodes: FileNode[] = []

    try {
        const files = fs.readdirSync(dir)

        for (const file of files) {
            if (IGNORED_DIRS.has(file) || IGNORED_FILES.has(file)) continue

            const filePath = path.join(dir, file)
            const stat = fs.statSync(filePath)
            const relativePath = path.relative(process.cwd(), filePath)

            if (stat.isDirectory()) {
                nodes.push({
                    name: file,
                    path: relativePath,
                    type: 'directory',
                    children: getProjectStructure(filePath, depth + 1, maxDepth)
                })
            } else {
                nodes.push({
                    name: file,
                    path: relativePath,
                    type: 'file',
                    size: stat.size
                })
            }
        }
    } catch (error) {
        console.error(`Error reading directory ${dir}:`, error)
    }

    return nodes
}

export function formatStructure(nodes: FileNode[], indent: string = ''): string {
    let output = ''

    for (const node of nodes) {
        output += `${indent}${node.name}${node.type === 'directory' ? '/' : ''}\n`
        if (node.children) {
            output += formatStructure(node.children, indent + '  ')
        }
    }

    return output
}

export function readFileContent(filePath: string): string | null {
    try {
        const fullPath = path.join(process.cwd(), filePath)

        // Security check: prevent directory traversal
        if (!fullPath.startsWith(process.cwd())) {
            return null
        }

        const stat = fs.statSync(fullPath)
        if (stat.size > MAX_FILE_SIZE) {
            return `[File too large: ${stat.size} bytes]`
        }

        return fs.readFileSync(fullPath, 'utf-8')
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error)
        return null
    }
}

export function searchFiles(query: string, dir: string = process.cwd()): string[] {
    const results: string[] = []

    function traverse(currentDir: string) {
        const files = fs.readdirSync(currentDir)

        for (const file of files) {
            if (IGNORED_DIRS.has(file) || IGNORED_FILES.has(file)) continue

            const filePath = path.join(currentDir, file)
            const stat = fs.statSync(filePath)

            if (stat.isDirectory()) {
                traverse(filePath)
            } else {
                if (file.toLowerCase().includes(query.toLowerCase())) {
                    results.push(path.relative(process.cwd(), filePath))
                }
            }
        }
    }

    traverse(dir)
    return results
}
