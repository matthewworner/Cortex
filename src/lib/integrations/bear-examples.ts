/**
 * Bear Integration Examples
 * 
 * This file contains practical examples of using the Bear integration.
 * You can use these examples in your AI assistant or run them directly.
 */

import { getBearIntegration, type BearNote, type CreateNoteOptions } from './bear'

// Example 1: Initialize Bear integration
export function initializeBear(apiToken?: string) {
    const bear = getBearIntegration(apiToken)
    console.log('Bear integration initialized')
    return bear
}

// Example 2: Create a quick note
export async function createQuickNote(title: string, content: string, tags: string[] = []) {
    const bear = getBearIntegration()

    await bear.createNote({
        title,
        text: content,
        tags,
        timestamp: true,
        openNote: true
    })

    console.log(`Created note: ${title}`)
}

// Example 3: Create a todo list
export async function createTodoList(listName: string, items: string[]) {
    const bear = getBearIntegration()

    const todoItems = items.map(item => `- [ ] ${item}`).join('\n')

    await bear.createNote({
        title: listName,
        text: `# ${listName}\n\n${todoItems}`,
        tags: ['todo'],
        pin: true,
        openNote: true
    })

    console.log(`Created todo list: ${listName} with ${items.length} items`)
}

// Example 4: Create a daily journal entry
export async function addJournalEntry(entry: string) {
    const bear = getBearIntegration()
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

    await bear.addToNote(
        'Daily Journal',
        `\n## ${today}\n${entry}\n`,
        false, // Use title, not ID
        {
            mode: 'append',
            newLine: true,
            openNote: false
        }
    )

    console.log('Journal entry added')
}

// Example 5: Create a meeting note template
export async function createMeetingNote(meetingName: string, attendees: string[]) {
    const bear = getBearIntegration()

    const template = `# ${meetingName}

## Details
- **Date:** ${new Date().toLocaleDateString()}
- **Attendees:** ${attendees.join(', ')}

## Agenda
- [ ] Item 1
- [ ] Item 2
- [ ] Item 3

## Discussion Points


## Action Items
- [ ] 

## Notes

`

    await bear.createNote({
        title: `Meeting: ${meetingName}`,
        text: template,
        tags: ['meetings', 'work'],
        edit: true,
        openNote: true
    })

    console.log(`Created meeting note: ${meetingName}`)
}

// Example 6: Search for notes
export async function searchNotes(query: string, tag?: string) {
    const bear = getBearIntegration(process.env.BEAR_API_TOKEN)

    console.log(`Searching for: "${query}"${tag ? ` in #${tag}` : ''}`)
    const results = await bear.searchNotes(query, tag)

    if (results.length > 0) {
        console.log(`Found ${results.length} notes:`)
        results.forEach(note => {
            console.log(`- ${note.title} (${note.tags.join(', ')})`)
        })
    } else {
        console.log('No results returned (or no API token configured)')
    }

    return results
}

// Example 7: Get all todos
export async function getTodos() {
    const bear = getBearIntegration(process.env.BEAR_API_TOKEN)

    console.log('Fetching todo notes...')
    const todos = await bear.getTodoNotes()

    if (todos.length > 0) {
        console.log(`Found ${todos.length} todo notes:`)
        todos.forEach(note => {
            console.log(`- ${note.title}`)
        })
    } else {
        console.log('No todos found (or no API token configured)')
    }

    return todos
}

// Example 8: Quick capture from clipboard
export async function quickCaptureFromClipboard(title?: string) {
    const bear = getBearIntegration()

    await bear.createNote({
        title: title || `Quick Capture - ${new Date().toLocaleTimeString()}`,
        clipboard: true, // Use clipboard content
        tags: ['inbox'],
        timestamp: true
    })

    console.log('Created note from clipboard')
}

// Example 9: Append to inbox note
export async function addToInbox(content: string) {
    const bear = getBearIntegration()

    await bear.addToNote(
        'Inbox',
        content,
        false, // Use title
        {
            mode: 'append',
            newLine: true,
            timestamp: true,
            openNote: false
        }
    )

    console.log('Added to Inbox note')
}

// Example 10: Create project kickoff note
export async function createProjectKickoff(projectName: string, description: string) {
    const bear = getBearIntegration()

    const template = `# ${projectName}

## Overview
${description}

## Objectives
- [ ] Objective 1
- [ ] Objective 2
- [ ] Objective 3

## Timeline
- **Start Date:** ${new Date().toLocaleDateString()}
- **Target Completion:** 

## Team


## Resources


## Next Steps
- [ ] 

## Notes

`

    await bear.createNote({
        title: projectName,
        text: template,
        tags: ['projects', 'work'],
        pin: true,
        openNote: true,
        edit: true
    })

    console.log(`Created project kickoff note: ${projectName}`)
}

// Example 11: Batch operations - Create multiple notes
export async function createBatchNotes(notes: Array<{ title: string; content: string; tags?: string[] }>) {
    const bear = getBearIntegration()

    console.log(`Creating ${notes.length} notes...`)

    for (const note of notes) {
        await bear.createNote({
            title: note.title,
            text: note.content,
            tags: note.tags || [],
            openNote: false // Don't open each note
        })

        // Small delay to avoid overwhelming Bear
        await new Promise(resolve => setTimeout(resolve, 100))
    }

    console.log(`Created ${notes.length} notes successfully`)
}

// Example 12: AI Assistant Integration Example
export async function processAICommand(command: string, content: string) {
    const bear = getBearIntegration()

    switch (command.toLowerCase()) {
        case 'create note':
            await createQuickNote('AI Created Note', content, ['ai-generated'])
            break

        case 'add to journal':
            await addJournalEntry(content)
            break

        case 'create todo':
            const items = content.split('\n').filter(line => line.trim())
            await createTodoList('AI Todo List', items)
            break

        case 'add to inbox':
            await addToInbox(content)
            break

        default:
            console.log('Unknown command:', command)
    }
}

// Example 13: Tag organization
export async function organizeNotesByTag(noteId: string, oldTag: string, newTag: string) {
    const bear = getBearIntegration()

    // Note: This is a simplified example
    // In reality, you'd need to fetch the note, modify tags, and update

    console.log(`Organizing note ${noteId}: ${oldTag} → ${newTag}`)

    // For tag renaming across all notes:
    await bear.renameTag(oldTag, newTag)

    console.log(`Renamed tag: ${oldTag} → ${newTag}`)
}

// Example 14: Archive old notes (conceptual)
export async function archiveOldProject(projectTag: string) {
    const bear = getBearIntegration()

    console.log(`Archiving all notes tagged with: ${projectTag}`)

    // In full implementation, you'd:
    // 1. Get all notes with the tag
    // 2. Archive each one
    // Example:
    // const notes = await bear.getNotesByTag(projectTag)
    // for (const note of notes) {
    //   await bear.archiveNote(note.identifier)
    // }
}

// Export all examples
export const BearExamples = {
    initializeBear,
    createQuickNote,
    createTodoList,
    addJournalEntry,
    createMeetingNote,
    searchNotes,
    getTodos,
    quickCaptureFromClipboard,
    addToInbox,
    createProjectKickoff,
    createBatchNotes,
    processAICommand,
    organizeNotesByTag,
    archiveOldProject
}
