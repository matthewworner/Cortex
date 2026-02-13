import { universalFiles } from '../src/lib/integrations/universal-files'

console.log('📄 Testing PDF Reading...\n')

async function test() {
    // Test with the PDF we found in the context
    const pdfPath = '/Users/username/Projects/example-document.pdf'

    console.log(`Testing PDF: ${pdfPath}\n`)

    try {
        const startTime = Date.now()
        const content = await universalFiles.readFileContent(pdfPath)
        const endTime = Date.now()

        console.log(`✅ PDF read successfully in ${endTime - startTime}ms\n`)
        console.log(`📊 Content Length: ${content.length} characters\n`)
        console.log('📄 First 500 characters:\n')
        console.log(content.substring(0, 500))
        console.log('\n...\n')
        console.log('📄 Last 300 characters:\n')
        console.log(content.substring(content.length - 300))

    } catch (error) {
        console.error('❌ PDF reading FAILED:', error)
    }
}

test()
