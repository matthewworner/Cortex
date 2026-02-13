
import { bearDB } from '../src/lib/integrations/bear-db'

console.log('🐻 Testing Bear DB Connection...')

try {
    // 1. Get recent notes
    const recent = bearDB.getRecentNotes(5)
    console.log(`\n✅ Found ${recent.length} recent notes:`)
    recent.forEach(n => {
        console.log(`- ${n.title} (Tags: ${n.tags.join(', ')})`)
    })

    // 2. Search for "Project"
    const search = bearDB.searchNotes('Project', 3)
    console.log(`\n🔍 Search for "Project": Found ${search.length} notes`)
    search.forEach(n => {
        console.log(`- ${n.title}`)
    })

} catch (error) {
    console.error('❌ Error:', error)
}
