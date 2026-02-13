# 🧠 Cortex: Personal AI Coworker
## Product Requirements Document v2.0

**Version**: 2.0  
**Date**: January 18, 2026  
**Owner**: [Your Name] ([Your Location])  
**Status**: Vision Consolidation — Ready for Implementation

---

## 1. Executive Summary

> **Note:** This is a Product Requirements Document (PRD) focused on implementation details.  
> For the vision and philosophy, see [VISION.md](./VISION.md).

**Cortex** is a privacy-first, always-on AI coworker that manages your digital life—files, notes, email, calendar, and projects—while proactively surfacing insights and executing tasks autonomously (with appropriate safeguards).

### The One-Liner
> "A background-running AI colleague that knows your projects, manages your files, and tells you what matters—before you ask."

### Key Differentiators vs. Claude Cowork
| Dimension | Claude Cowork | Cortex |
|-----------|--------------|--------|
| **Integrations** | Files only | Files + Email + Calendar + Notes + Projects |
| **Background** | On-demand | Always-on daemon with scheduled tasks |
| **Privacy** | Anthropic cloud | 100% local processing, optional API calls |
| **Cost** | $20-200/mo (Pro/Max) | GLM-4.7 via Z.ai (cheap) or local Ollama (free) |
| **Platform** | macOS only | Cross-platform (macOS first, then Windows/Linux) |

---

## 2. Vision & Philosophy

### Core Belief
Most productivity tools show you **what** you have. Cortex shows you **what you're actually doing** and **where you're heading**—then helps you change course.

### The "Coworker" Metaphor
Think of Cortex as a junior colleague who:
- **Reads** your files, emails, and calendar (with permission)
- **Understands** your projects and priorities
- **Executes** tasks you delegate (with confirmation on risky ones)
- **Proactively** flags risks, deadlines, and opportunities
- **Reports** progress without being asked

### Privacy-First, Always
- 100% local processing by default
- API calls only for AI reasoning (anonymized context)
- No data leaves your device without explicit action
- You own your data, always

---

## 3. User Persona

**Primary User: [User Name]**
- Busy knowledge worker managing multiple projects
- Files scattered across folders/apps
- Email overload (work + personal + project-related)
- Calendar chaos (meetings, deadlines, reminders)
- Wants a "set it and forget it" assistant that speaks first

**Key Pain Points:**
1. "What was I working on for Project X?" — scattered files/notes
2. "Did I reply to that email?" — drowning in inbox
3. "When is that deadline?" — calendar/reminder chaos
4. "What should I focus on today?" — no proactive guidance

---

## 4. Core Features

### 4.1 File System Agency (Claude Cowork Parity)

**Capabilities:**
- **Read & Analyze**: Scan designated folders, extract data from files (text, PDF, images via OCR)
- **Organize**: Rename, move, sort files by type/date/project
- **Create**: Generate reports, summaries, spreadsheets from scattered data
- **Edit**: Modify file contents (with confirmation)
- **Delete**: Remove files (always requires confirmation)

**Safety:**
- Sandboxed access (user designates specific folders only)
- Destructive actions require explicit confirmation
- Audit log of all file operations
- "Undo" capability for recent actions

**Example Workflows:**
- "Organize my Downloads folder by type and date"
- "Find all PDFs related to Project X and summarize them"
- "Create a spreadsheet from these receipt images"
- "Rename these files to follow my naming convention"

### 4.2 Notes Integration (Bear)

**Capabilities:**
- Direct SQLite access to Bear database (privacy-first, no API)
- Search across all notes
- Extract project-related information
- Cross-reference notes with files/emails

**Use Cases:**
- "What notes do I have about the [Project] move?"
- "Find all meeting notes from last month"
- "What did I write about [Project]?"

### 4.3 Email Integration

**Capabilities:**
- Read inbox via IMAP (iCloud) or OAuth (Gmail/Outlook)
- Parse emails for project mentions, deadlines, attachments
- Flag important/urgent emails
- Draft responses (user sends manually)
- Route emails to project trackers

**Safety:**
- Read-only by default (no auto-sending)
- Draft mode for responses (user reviews before send)
- OAuth with minimal scopes

**Example Workflows:**
- "Summarize unread emails from this week"
- "Find all emails about Project X"
- "Draft a reply to [Contact]'s last email"
- "What emails need a response?"

### 4.4 Calendar Integration

**Capabilities:**
- Read events via CalDAV (iCloud) or API (Google Calendar)
- Suggest calendar blocks for project work
- Flag upcoming deadlines and conflicts
- Create events (with confirmation)

**Use Cases:**
- "What's on my calendar this week?"
- "Block 2 hours for Project X review"
- "When is my next meeting with [Contact]?"
- "What deadlines are coming up?"

### 4.5 Reminders Integration

**Capabilities:**
- Read Apple Reminders via Shortcuts/AppleScript
- Surface overdue and upcoming tasks
- Cross-reference with calendar and projects
- Create reminders (with confirmation)

### 4.6 Project Tracking

**Capabilities:**
- Centralized "projects" view (local JSON or SQLite)
- Track project status, deadlines, linked files/emails/notes
- Auto-suggest project associations from file/email content
- Generate project status summaries

**Data Model:**
```
Project {
  id: string
  name: string
  status: 'active' | 'dormant' | 'completed'
  deadline?: date
  linkedFolders: string[]
  linkedNotes: string[]
  linkedEmails: string[]
  lastActivity: date
  insights: string[]
}
```

### 4.7 Background & Proactive Intelligence

**The Daemon:**
- Runs as background service (macOS launchd or Electron tray app)
- Configurable schedule (hourly/daily/morning NZ time)
- Event-driven triggers (new file in watched folder, new email)

**Proactive Behaviors:**
- **Morning Briefing**: Daily summary of priorities, deadlines, flagged items
- **Project Status Alerts**: "Project X is dormant (no activity in 7 days)"
- **Deadline Warnings**: "Deadline in 3 days, no recent work detected"
- **Email Triage**: "5 unread emails need response, 2 flagged urgent"
- **File Activity Insights**: "You've been editing [Project] docs all week"

**Delivery Channels:**
- Desktop notification (system tray)
- In-app dashboard
- Optional: Telegram/email summary

### 4.8 Pattern Recognition (Inherited from Cortex v1)

**Cross-Domain Insights:**
- When you email [Contact] → [Project] docs spike
- When [Project A] spikes → [Project B] goes dormant
- When admin chaos increases → Creative work disappears

**Three-Panel View:**
- **Past Patterns**: How you got here
- **Present Truth**: What's actually happening
- **Predicted Future**: Where you're heading (if you do nothing)

**Difference from v1:**
- Focused on *work* patterns (files, email, projects)
- No health data (removed for simplicity)
- Actionable suggestions, not just observations

---

## 5. What We're NOT Building

- ❌ **Health data tracking** (too complex, not core value)
- ❌ **Screen recording** (like Rewind AI—privacy concerns)
- ❌ **Browser automation** (out of scope for MVP)
- ❌ **Full email client** (we read/draft, not send/manage)
- ❌ **Full calendar app** (we read/suggest, not replace)
- ❌ **Life coach** (we show patterns, you decide what to do)

---

## 6. Technical Architecture

### Stack
- **Runtime**: Next.js 16 (existing codebase)
- **AI Engine**: GLM-4.7 via Z.ai or OpenRouter (existing integration)
- **Local Storage**: SQLite for projects, JSON for settings
- **Background**: Electron tray app + node-cron (or macOS launchd)
- **UI**: Radix UI + Framer Motion (existing)

### Data Sources

| Source | Access Method | Status |
|--------|--------------|--------|
| File System | Spotlight (mdfind) + fs | ✅ Existing |
| Bear Notes | Direct SQLite | ✅ Existing |
| iCloud Mail | IMAP | ✅ Existing |
| iCloud Calendar | CalDAV | ✅ Existing |
| Apple Reminders | Shortcuts/AppleScript | ✅ Existing |
| Gmail/Outlook | OAuth API | 🆕 To implement |
| Google Calendar | OAuth API | 🆕 To implement |

### Agent Architecture

```
┌─────────────────────────────────────────────────────┐
│                   CORTEX UI                         │
│  (Dashboard, Chat, Projects, Briefing)              │
└─────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────┐
│              AGENT CONTROLLER                        │
│  (Task queue, confirmation dialogs, audit log)       │
└─────────────────────────────────────────────────────┘
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼
┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│   PLANNER   │   │  EXECUTOR   │   │  OBSERVER   │
│  (GLM-4.7)  │   │  (Tools)    │   │  (Daemon)   │
└─────────────┘   └─────────────┘   └─────────────┘
          │               │               │
          ▼               ▼               ▼
┌─────────────────────────────────────────────────────┐
│              DATA INTEGRATIONS                       │
│  Files | Notes | Email | Calendar | Reminders        │
└─────────────────────────────────────────────────────┘
```

### Safety Layer

| Risk Level | Action Type | Behavior |
|------------|-------------|----------|
| 🟢 Safe | Read, Search, Analyze | Auto-execute |
| 🟡 Medium | Create, Rename, Move | Confirm once, then auto for similar |
| 🔴 High | Delete, Send Email | Always confirm, require explicit approval |

---

## 7. Roadmap

### Phase 1: Core Cleanup (Week 1)
*Goal: Stabilize existing codebase, remove bloat*

- [ ] Remove health data integration (simplify)
- [ ] Fix lint errors (~20)
- [ ] Fix security issues (TLS validation, file path whitelist)
- [ ] Commit all "ghost code"
- [ ] Deploy to Fly.io (basic production)

**Deliverable**: Working Cortex with read-only intelligence

### Phase 2: File Agency (Week 2-3)
*Goal: Add Claude Cowork-like file operations*

- [ ] Implement file operation tools (create, rename, move, delete)
- [ ] Add confirmation dialogs for destructive actions
- [ ] Create audit log system
- [ ] Add "undo" capability
- [ ] Test with real folder organization tasks

**Deliverable**: "Organize my Downloads" works

### Phase 3: Email Depth (Week 3-4)
*Goal: Full email integration beyond basic IMAP*

- [ ] Add Gmail OAuth integration
- [ ] Implement email parsing (project detection, deadline extraction)
- [ ] Add draft composition (no auto-send)
- [ ] Create email → project routing
- [ ] Proactive email triage in briefing

**Deliverable**: "Summarize my unread emails" works

### Phase 4: Background Daemon (Week 4-5)
*Goal: True "set it and forget it" operation*

- [ ] Create Electron tray app (or macOS native)
- [ ] Implement scheduled scans (configurable intervals)
- [ ] Add event-driven triggers (new file, new email)
- [ ] Desktop notifications
- [ ] Morning briefing auto-generation

**Deliverable**: Wake up to a summary without asking

### Phase 5: Polish & Cross-Platform (Week 6+)
*Goal: Production-ready, expandable*

- [ ] Improve error handling and edge cases
- [ ] Add Windows/Linux support (Electron)
- [ ] Performance optimization
- [ ] Documentation and onboarding
- [ ] Optional: Telegram/email delivery

---

## 8. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Daily Use** | Opens app every morning | Usage analytics |
| **Proactive Value** | 3+ useful insights/week | User feedback |
| **Task Completion** | 80% of file tasks succeed | Audit log analysis |
| **Time Saved** | 30 min/day on file/email triage | Self-reported |
| **Zero Disasters** | No unintended data loss | Audit log review |

---

## 9. Competitive Position

| Feature | Cortex | Claude Cowork | Rewind AI | Apple Intelligence |
|---------|--------|---------------|-----------|-------------------|
| **File Agency** | ✅ Full | ✅ Full | ❌ None | ❌ None |
| **Email Integration** | ✅ Deep | ❌ None | ⚠️ Screenshots | ❌ None |
| **Calendar** | ✅ Full | ❌ None | ⚠️ Screenshots | ⚠️ Siri |
| **Notes (Bear)** | ✅ Direct DB | ⚠️ MCP | ❌ Screenshots | ❌ None |
| **Background Daemon** | ✅ Yes | ❌ No | ✅ Yes | ❌ No |
| **Proactive Insights** | ✅ Yes | ❌ No | ❌ No | ⚠️ Limited |
| **Privacy** | ✅ 100% Local | ⚠️ Cloud | ⚠️ Local but records all | ✅ Local |
| **Cost** | ✅ ~$20/mo or free | ❌ $20-200/mo | ❌ $19/mo | ✅ Free |
| **Platform** | macOS (→ cross) | macOS only | macOS only | Apple only |

**Unique Position**: The only tool that combines file agency + email/calendar depth + background proactivity + privacy-first architecture.

---

## 10. Open Questions

1. **Electron vs Native**: Electron for cross-platform, or Swift for macOS polish?
2. **Gmail vs iCloud**: Focus on iCloud (simpler) or Gmail (more common)?
3. **Project Auto-Detection**: How aggressive should auto-tagging be?
4. **Notification Frequency**: How often is "proactive" without being annoying?

---

## 11. Appendix: Removed from Scope

### Health Data (Removed)
- **Original**: Parse 600MB Apple Health XML, correlate with productivity
- **Reason for removal**: 
  - High complexity (XML parsing, caching, data modeling)
  - Low core value (interesting but not essential for "coworker")
  - Privacy sensitivity (health data is more personal than files)
  - Can be re-added later as optional plugin

### Human Blueprint (Separate Project)
- Spatial computing art experience (WebXR)
- Completely different product, audience, and tech stack
- Remains documented but not part of Cortex

### Spec Assistant (Archived)
- Generic macOS command palette assistant
- Too similar to existing tools (Raycast, Alfred)
- No unique differentiator

---

## 12. References

- [Claude Cowork Launch (Jan 12, 2026)](https://anthropic.com) — Inspiration and feature parity target
- [Cortex v1 VISION.md](./VISION.md) — Original pattern recognition philosophy
- [Roadmap](./PRD.md#7-roadmap) — Development roadmap

---

**The Cortex**: Your AI coworker that knows your projects, manages your files, and tells you what matters—before you ask.

*Last Updated: January 18, 2026*
