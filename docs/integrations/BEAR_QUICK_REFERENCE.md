# Bear Integration - Quick Reference Card

## 🚀 Quick Start

```typescript
import { getBearIntegration } from '@/lib/integrations/bear'

// Initialize (with or without API token)
const bear = getBearIntegration(process.env.BEAR_API_TOKEN)
```

---

## 📝 Common Operations

### Create a Note
```typescript
await bear.createNote({
  title: 'My Note',
  text: 'Note content here',
  tags: ['important', 'work'],
  pin: true,
  openNote: true
})
```

### Search Notes
```typescript
// Search all notes
await bear.searchNotes('meeting notes')

// Search within a tag
await bear.searchNotes('project', 'work')
```

### Get Notes by Tag
```typescript
await bear.getNotesByTag('todo')
```

### Get Todos
```typescript
await bear.getTodoNotes()
```

### Get Today's Notes
```typescript
await bear.getTodayNotes()
```

### Open a Note
```typescript
// By ID
await bear.openNote('7E4B681B-9D4E-4E32-8B5A', true)

// By title
await bear.openNote('My Important Note', false)

// With options
await bear.openNote('7E4B681B', true, {
  edit: true,
  newWindow: true
})
```

### Add to Existing Note
```typescript
// Append
await bear.addToNote('7E4B681B', 'New content', true, {
  mode: 'append',
  newLine: true,
  timestamp: true
})

// Prepend
await bear.addToNote('Daily Journal', 'Entry text', false, {
  mode: 'prepend'
})

// Add to specific header
await bear.addToNote('7E4B681B', '- Task done', true, {
  header: 'Todo List',
  mode: 'append'
})
```

---

## 🏷️ Tag Management

```typescript
// Get all tags
await bear.getAllTags()

// Rename a tag
await bear.renameTag('old-name', 'new-name')

// Delete a tag
await bear.deleteTag('unused-tag')
```

---

## 🗂️ Note Management

```typescript
// Move to trash
await bear.trashNote('note-id')

// Archive
await bear.archiveNote('note-id')
```

---

## 🎯 AI Assistant Integration

### Example: Create Note from AI Chat
```typescript
export async function createNoteFromAI(title: string, content: string) {
  const bear = getBearIntegration()
  await bear.createNote({
    title,
    text: content,
    tags: ['ai-generated'],
    timestamp: true,
    openNote: true
  })
}
```

### Example: Get Context for AI
```typescript
export async function getBearContext() {
  const bear = getBearIntegration(process.env.BEAR_API_TOKEN)
  
  const [todos, today] = await Promise.all([
    bear.getTodoNotes(),
    bear.getTodayNotes()
  ])
  
  return { todos, today }
}
```

---

## ⚙️ Configuration

### Environment Variable
```bash
# .env.local
BEAR_API_TOKEN=your_bear_api_token_here
```

### Get Your API Token (macOS)
1. Open Bear
2. Go to **Help → Advanced → API Token → Copy Token**
3. Paste into `.env.local`

---

## 💡 Common Patterns

### Daily Journal Entry
```typescript
const bear = getBearIntegration()
await bear.addToNote('Daily Journal', 
  `\n## ${new Date().toLocaleDateString()}\n${entry}`,
  false,
  { mode: 'append', newLine: true }
)
```

### Quick Todo List
```typescript
const items = ['Task 1', 'Task 2', 'Task 3']
const todoText = items.map(item => `- [ ] ${item}`).join('\n')

await bear.createNote({
  title: 'My Todo List',
  text: todoText,
  tags: ['todo'],
  pin: true
})
```

### Meeting Notes Template
```typescript
await bear.createNote({
  title: `Meeting: ${meetingName}`,
  text: `# ${meetingName}

## Attendees
- Person 1
- Person 2

## Agenda
- [ ] Topic 1
- [ ] Topic 2

## Notes

## Action Items
- [ ] 
`,
  tags: ['meetings', 'work'],
  edit: true
})
```

### Capture from Clipboard
```typescript
await bear.createNote({
  clipboard: true,
  tags: ['inbox'],
  timestamp: true
})
```

---

## ⚠️ Important Notes

1. **API Token Optional**: Most functions work without token, but won't return data
2. **Browser Limitation**: Can trigger Bear but can't read responses
3. **Encrypted Notes**: Cannot be accessed via x-callback-url
4. **Platform Specific**: macOS token doesn't work on iOS

---

## 📚 Full Documentation

- **Complete Guide**: `src/lib/integrations/BEAR_INTEGRATION.md`
- **Examples**: `src/lib/integrations/bear-examples.ts`
- **Implementation**: `src/lib/integrations/bear.ts`

---

## 🔗 Resources

- [Bear x-callback-url Docs](https://bear.app/faq/x-callback-url-scheme-documentation/)
- [Bear URL Builder](https://bear.app/xurl/) - Test URLs online
- [Bear Subreddit](https://reddit.com/r/bearapp)

---

**Version**: 1.0.0  
**Last Updated**: November 22, 2025
