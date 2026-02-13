import { universalFiles } from '../src/lib/integrations/universal-files'

console.log('🔍 Searching for "example review pack"...\n')

async function search() {
    try {
        // Search for files matching "example review pack"
        const results = await universalFiles.searchFiles('example review', 50)

        console.log(`✅ Found ${results.length} files\n`)

        if (results.length === 0) {
            console.log('No files found. Try broader search terms.')
            return
        }

        // Group by directory
        const byDir = new Map<string, typeof results>()
        results.forEach(file => {
            const dir = file.path.substring(0, file.path.lastIndexOf('/'))
            if (!byDir.has(dir)) {
                byDir.set(dir, [])
            }
            byDir.get(dir)!.push(file)
        })

        // Display results
        console.log('📂 Files grouped by directory:\n')
        byDir.forEach((files, dir) => {
            console.log(`${dir}/ (${files.length} files)`)
            files.forEach(f => {
                const modified = f.modified.toLocaleDateString()
                console.log(`  - ${f.name} [${f.kind}] (${modified})`)
            })
            console.log()
        })

        console.log(`\n🎯 Total: ${results.length} files found`)

    } catch (error) {
        console.error('❌ Search failed:', error)
    }
}

search()
