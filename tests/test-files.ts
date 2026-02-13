
import { universalFiles } from '../src/lib/integrations/universal-files'

console.log('🔍 Testing Universal File Access (Spotlight)...')

async function runTest() {
    try {
        // 1. Get recent files in Projects and Matthew
        console.log('\n📂 Recent files in /Projects and /Matthew:')
        const recent = await universalFiles.getRecentFiles(['/Users/username/Projects', '/Users/username/Documents'], 5)
        recent.forEach(f => {
            console.log(`- [${f.kind}] ${f.name} (${f.path})`)
        })

        // 2. Search for "invoice"
        console.log('\n🔎 Searching for "invoice":')
        const search = await universalFiles.searchFiles('invoice', 3)
        search.forEach(f => {
            console.log(`- ${f.name} (${f.path})`)
        })

        // 3. Try to read a PDF if found
        const pdf = search.find(f => f.kind === 'pdf')
        if (pdf) {
            console.log(`\n📖 Reading content of ${pdf.name}:`)
            const content = await universalFiles.readFileContent(pdf.path)
            console.log(content.substring(0, 200) + '...')
        }

    } catch (error) {
        console.error('❌ Error:', error)
    }
}

runTest()
