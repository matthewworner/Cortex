# Bear Notes Integration Guide

## Overview

The Bear Notes integration enables your Spec Assistant app to interact with Bear (the popular macOS/iOS note-taking app) using Bear's x-callback-url API. This allows you to create notes, search for content, manage tags, and more directly from your assistant.

## Requirements

- **Bear App**: Must be installed on macOS
- **Bear Pro** (Optional): Some advanced features require Bear Pro subscription
- **API Token** (Optional): Required for features that return data (search results, tag lists, etc.)

## Getting Your Bear API Token

To use features that return data (like search results), you need a Bear API token:

### macOS
1. Open Bear
2. Go to **Help → Advanced → API Token → Copy Token**
3. The token will be copied to your clipboard

### Important Note
- Tokens generated on macOS are NOT valid for iOS and vice-versa
- Store your token securely (use environment variables)

## Installation

The integration is already included in your project at:
```
src/lib/integrations/bear.ts
```

## Basic Usage

### Initialize the Integration

```typescript
import { BearIntegration, getBearIntegration } from '@/lib/integrations/bear'

// Option 1: Create a new instance
const bear = new BearIntegration('your-api-token-here')

// Option 2: Use singleton pattern (recommended)
const bear = getBearIntegration('your-api-token-here')
```

### Without API Token
You can still use most features without a token, but features that return data will only open Bear and won't return results:

```typescript
const bear = new BearIntegration() // No token
```

## Features & Examples

### 1. Create a New Note

```typescript
// Simple note
await bear.createNote({
  title: 'My New Note',
  text: 'This is the content of my note',
  tags: ['important', 'work']
})

// Advanced options
await bear.createNote({
  title: 'Meeting Notes',
  text: '## Discussion Points\n- Topic 1\n- Topic 2',
  tags: ['meetings', 'work/project-a'],
  pin: true,           // Pin to top of list
  edit: true,          // Open in edit mode
  timestamp: true,     // Add current date/time
  openNote: true       // Show the note after creation
})
```

### 2. Search Notes

```typescript
// Search all notes
await bear.searchNotes('project deadline')

// Search within a specific tag
await bear.searchNotes('meeting', 'work')
```

**Note**: Without API token, this opens Bear's search interface but doesn't return results.

### 3. Get Notes by Tag

```typescript
// Get all notes with #todo tag
await bear.getNotesByTag('todo')

// Search within tagged notes
await bear.getNotesByTag('work', 'project')
```

### 4. Get Todo Notes

```typescript
// Get all notes with todo items
await bear.getTodoNotes()

// Search within todo notes
await bear.getTodoNotes('urgent')
```

### 5. Get Today's Notes

```typescript
// Get notes created/modified today
await bear.getTodayNotes()

// Search today's notes
await bear.getTodayNotes('meeting')
```

### 6. Open a Note

```typescript
// Open by note ID
await bear.openNote('7E4B681B-9D4E-4E32-8B5A-1234567890AB', true)

// Open by title
await bear.openNote('My Important Note', false)

// Open with options
await bear.openNote('7E4B681B', true, {
  header: 'Section 2',    // Jump to specific header
  newWindow: true,        // Open in new window (macOS)
  float: true,            // Make window float on top
  edit: true,             // Open in edit mode
  pin: true               // Pin the note
})
```

### 7. Add Text to Existing Note

```typescript
// Append text to a note
await bear.addToNote(
  '7E4B681B',           // Note ID
  'New content to add',  // Text to add
  true,                  // true = ID, false = title
  {
    mode: 'append',      // 'append' | 'prepend' | 'replace' | 'replace_all'
    newLine: true,       // Force new line
    timestamp: true      // Add date/time
  }
)

// Prepend to a note by title
await bear.addToNote(
  'Daily Journal',
  '## New Entry\n',
  false,                 // Use title instead of ID
  {
    mode: 'prepend',
    newLine: true
  }
)

// Add to a specific header section
await bear.addToNote(
  '7E4B681B',
  '- Task completed',
  true,
  {
    header: 'Todo List', // Add under this header
    mode: 'append'
  }
)
```

### 8. Tag Management

```typescript
// Get all tags
await bear.getAllTags()

// Rename a tag
await bear.renameTag('old-tag', 'new-tag')

// Delete a tag from all notes
await bear.deleteTag('unused-tag')
```

### 9. Note Management

```typescript
// Move note to trash
await bear.trashNote('7E4B681B')

// Archive a note
await bear.archiveNote('7E4B681B')
```

## Integration with AI Assistant

Here's how to integrate Bear with your AI assistant:

```typescript
// src/lib/ai/context-builder.ts

import { getBearIntegration } from '@/lib/integrations/bear'

export async function buildBearContext(): Promise<string> {
  const bearToken = process.env.BEAR_API_TOKEN
  const bear = getBearIntegration(bearToken)
  
  // Get recent todos
  const todoNotes = await bear.getTodoNotes()
  
  // Get today's notes
  const todayNotes = await bear.getTodayNotes()
  
  return `
## Bear Notes Context

### Today's Notes (${todayNotes.length} notes)
${todayNotes.map(n => `- ${n.title}`).join('\n')}

### Todo Items (${todoNotes.length} notes)
${todoNotes.map(n => `- ${n.title}`).join('\n')}
  `.trim()
}
```

## Environment Configuration

Add your Bear API token to `.env.local`:

```env
# Bear Notes Integration
BEAR_API_TOKEN=your_bear_api_token_here
```

## Common Use Cases

### 1. Quick Note from AI Chat
```typescript
// When user says "create a note about XYZ"
await bear.createNote({
  title: 'AI Generated Note',
  text: userContent,
  tags: ['ai-created'],
  timestamp: true
})
```

### 2. Meeting Preparation
```typescript
// Get all notes tagged with today's meeting
const meetingNotes = await bear.getNotesByTag('meetings/standup')
```

### 3. Task Extraction
```typescript
// Find all todo items
const todos = await bear.getTodoNotes()
// Present to user in AI chat
```

### 4. Daily Journal Entry
```typescript
// Add to daily journal
await bear.addToNote(
  'Daily Journal',
  `\n## ${new Date().toLocaleDateString()}\n${journalEntry}`,
  false,
  { mode: 'append', newLine: true }
)
```

## Limitations & Important Notes

### Browser Limitations
- **No Response Data**: Due to browser security, x-callback-url responses can't be read in web apps
- **One-Way Communication**: We can trigger Bear actions but can't receive return data
- **Workaround**: Features that require response data need an API token and will only open Bear

### Future Enhancements
To fully support data retrieval, you would need:
1. **macOS Companion App**: Native Swift app that can handle x-callback-url responses
2. **Custom URL Scheme**: Register a custom scheme to receive callbacks
3. **WebSocket Communication**: Companion app communicates with web app via WebSocket

### Bear Limitations
- **Encrypted Notes**: Cannot be accessed via x-callback-url
- **Bear Pro Features**: Some advanced features require Bear Pro subscription
- **macOS Only**: This implementation is macOS-specific

## Advanced: Custom URL Scheme Handling

For a full implementation with response handling, you'd need a companion app:

```swift
// macOS Companion App (Swift)
import Cocoa

func handleBearCallback(url: URL) {
    // Parse x-success response
    let components = URLComponents(url: url, resolvingAgainstBaseURL: false)
    let notes = components?.queryItems?.first(where: { $0.name == "notes" })?.value
    
    // Send to web app via WebSocket
    websocket.send(notes)
}
```

## Troubleshooting

### "Bear not opening"
- Ensure Bear is installed
- Check that the Bear app is not in a locked state
- Verify the URL scheme is correctly formatted

### "No results returned"
- Add your Bear API token
- Token must be generated from the same platform (macOS token for macOS)
- Some features require Bear Pro

### "Note not found"
- Verify the note ID is correct
- Check if note is in trash (use `excludeTrashed: false`)
- Ensure note is not encrypted

## API Reference

See the TypeScript definitions in `bear.ts` for complete API documentation.

## Resources

- [Bear x-callback-url Documentation](https://bear.app/faq/x-callback-url-scheme-documentation/)
- [Bear URL Builder](https://bear.app/xurl/) - Test URLs online
- [Bear Subreddit](https://reddit.com/r/bearapp) - Community support

## Support

For issues specific to:
- **Bear Integration**: Check Bear's documentation
- **This Implementation**: File an issue in the project repository
- **Bear App**: Use Bear's support form

---

**Last Updated**: November 22, 2025  
**Version**: 1.0.0
