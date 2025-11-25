# iCloud Integration - Quick Reference

## 📧 Email (iCloud Mail)

```typescript
import { getICloudMail } from '@/lib/integrations/icloud-mail'

const mail = getICloudMail()
```

### Read Emails
```typescript
// Get recent messages
const messages = await mail.listMessages(20)

// Get unread only
const unread = await mail.getUnreadMessages()

// Get today's emails
const today = await mail.getTodayMessages()

// Search
const results = await mail.searchMessages('project update')

// Get stats
const stats = await mail.getStats()
// → { total: 1234, unread: 15 }
```

### Send Emails
```typescript
// Simple email
await mail.sendMessage({
  to: 'someone@example.com',
  subject: 'Hello!',
  text: 'Email body here'
})

// With HTML and CC
await mail.sendMessage({
  to: ['person1@example.com', 'person2@example.com'],
  cc: 'boss@example.com',
  subject: 'Project Update',
  html: '<h1>Update</h1><p>Details...</p>',
  text: 'Update: Details...'
})

// With attachments
await mail.sendMessage({
  to: 'client@example.com',
  subject: 'Invoice',
  text: 'Please find attached invoice',
  attachments: [{
    filename: 'invoice.pdf',
    content: pdfBuffer
  }]
})
```

### Manage Emails
```typescript
// Mark as read
await mail.markAsRead(messageId)

// Delete
await mail.deleteMessage(messageId)
```

---

## 📅 Calendar (iCloud Calendar)

```typescript
import { getICloudCalendar } from '@/lib/integrations/icloud-calendar'

const calendar = getICloudCalendar()
```

### View Events
```typescript
// Get upcoming events (next 30 days by default)
const upcoming = await calendar.listEvents(30)

// Get today's events
const today = await calendar.getTodayEvents  ()

// Search events
const meetings = await calendar.searchEvents('team meeting')

// Get specific event
const event = await calendar.getEvent(eventId)
```

### Create Events
```typescript
// Simple event
await calendar.createEvent({
  title: 'Team Meeting',
  start: new Date('2025-11-23T10:00:00'),
  end: new Date('2025-11-23T11:00:00')
})

// Detailed event
await calendar.createEvent({
  title: 'Client Presentation',
  description: 'Q4 results review',
  location: 'Conference Room A',
  start: new Date('2025-11-25T14:00:00'),
  end: new Date('2025-11-25T15:30:00'),
  attendees: ['client@example.com', 'team@example.com']
})

// All-day event
await calendar.createEvent({
  title: 'Company Holiday',
  start: new Date('2025-12-25'),
  end: new Date('2025-12-25'),
  allDay: true
})
```

### Manage Events
```typescript
// Update event
await calendar.updateEvent(eventId, {
  title: 'Updated Title',
  location: 'New Location'
})

// Delete event
await calendar.deleteEvent(eventId)
```

### List Calendars
```typescript
const calendars = await calendar.listCalendars()
// → [{ id: '...', name: 'Personal', color: '#FF0000' }, ...]
```

---

## 🔧 Setup

### 1. Environment Variables
Add to `.env.local`:
```bash
ICLOUD_EMAIL=your-email@me.com
ICLOUD_APP_PASSWORD=koyf-nsrn-crez-awld
```

### 2. Import in Your Code
```typescript
import { getICloudMail, getICloudCalendar } from '@/lib/integrations'
```

### 3. Use Anywhere
Both integrations are singletons - initialized once, used everywhere.

---

## 💡 Common Patterns

### Daily Briefing
```typescript
const [emails, events] = await Promise.all([
  mail.getUnreadMessages(),
  calendar.getTodayEvents()
])

console.log(`You have ${emails.length} unread emails`)
console.log(`You have ${events.length} events today:`)
events.forEach(e => console.log(`  - ${e.title} at ${e.start.toLocaleTimeString()}`))
```

### Smart Email Reply
```typescript
const unread = await mail.getUnreadMessages()
for (const email of unread) {
  const reply = await ai.generateReply(email.body)
  
  await mail.sendMessage({
    to: email.from.address,
    subject: `Re: ${email.subject}`,
    text: reply
  })
  
  await mail.markAsRead(email.id)
}
```

### Auto-Schedule
```typescript
async function scheduleFollowUp(emailSubject: string, daysFromNow: number) {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  date.setHours(9, 0, 0, 0)
  
  await calendar.createEvent({
    title: `Follow up: ${emailSubject}`,
    start: date,
    end: new Date(date.getTime() + 30 * 60000), // 30 min
    description: 'Auto-scheduled follow-up'
  })
}
```

### Meeting Prep
```typescript
async function prepareForMeeting(eventId: string) {
  const event = await calendar.getEvent(eventId)
  
  // Search for relevant emails
  const relatedEmails = await mail.searchMessages(event.title)
  
  // Generate briefing
  const briefing = await ai.summarize({
    meeting: event,
    relatedEmails
  })
  
  return briefing
}
```

---

## 🎯 AI Integration Examples

### Email Context
```typescript
export async function buildEmailContext(): Promise<string> {
  const mail = getICloudMail()
  const [unread, today] = await Promise.all([
    mail.getUnreadMessages(),
    mail.getTodayMessages()
  ])
  
  return `
Email Summary:
- Unread: ${unread.length} messages
- Today: ${today.length} messages
  
Recent unread:
${unread.slice(0, 5).map(m => 
  `- ${m.subject} from ${m.from.name || m.from.address}`
).join('\n')}
  `.trim()
}
```

### Calendar Context
```typescript
export async function buildCalendarContext(): Promise<string> {
  const calendar = getICloudCalendar()
  const [today, upcoming] = await Promise.all([
    calendar.getTodayEvents(),
    calendar.listEvents(7)
  ])
  
  return `
Calendar Summary:
- Today: ${today.length} events
- This week: ${upcoming.length} events
  
Today's schedule:
${today.map(e => 
  `- ${e.start.toLocaleTimeString()} - ${e.title}${e.location ? ` @ ${e.location}` : ''}`
).join('\n')}
  `.trim()
}
```

---

## ⚠️ Important Notes

### Email Interface
```typescript
interface EmailMessage {
  id: string
  subject: string
  from: { name?: string, address: string }
  to: Array<{ name?: string, address: string }>
  date: Date
  snippet: string  // First 200 chars
  body?: { text?: string, html?: string }
  hasAttachments: boolean
  labels: string[]
}
```

### Calendar Interface
```typescript
interface CalendarEvent {
  id: string
  title: string
  description?: string
  location?: string
  start: Date
  end: Date
  allDay: boolean
  attendees?: Array<{
    name?: string
    email: string
    status?: 'accepted' | 'declined' | 'tentative' | 'needs-action'
  }>
  recurrence?: string
  calendarId: string
}
```

---

## 🔒 Security

- ✅ Credentials in `.env.local` (gitignored)
- ✅ App-specific password (revocable)
- ✅ Standard protocols (IMAP/SMTP/CalDAV)
- ⚠️ Rotate password every 90 days
- ⚠️ Never commit `.env.local`

---

**Documentation**: See `ICLOUD_INTEGRATION_SUMMARY.md` (same folder) for full details
