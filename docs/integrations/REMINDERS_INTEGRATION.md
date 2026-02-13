# Apple Reminders Integration - Setup Complete! ✅

## What's Built

### 1. Reminders Adapter (`/src/lib/integrations/apple-reminders-shortcut-adapter.ts`)
- Reads Reminders data from Apple Shortcuts export
- Works with iCloud-synced Reminders
- Provides same interface as Bear adapter

### 2. API Endpoint (`/api/reminders`)
- Query reminders with multiple actions
- Get stats, search, filter
- RESTful interface

### 3. Setup Instructions (`~/.cortex/REMINDERS_SETUP.md`)
- Step-by-step Shortcut creation guide
- Automation setup
- Ready to use

---

## Quick Start

### Step 1: Create Apple Shortcut (5 minutes)

1. Open **Shortcuts** app on Mac
2. Create new Shortcut: "Export Reminders to Cortex"
3. Add these actions:
   ```
   Find All Reminders
   → Get Details of Reminders (JSON format)
   → Save File to: ~/.cortex/reminders-export.json (overwrite)
   ```
4. Run it once manually

### Step 2: Verify Integration

```bash
# Check if export exists
curl 'http://localhost:3000/api/reminders?action=info' | jq

# View all reminders
curl 'http://localhost:3000/api/reminders?action=all' | jq

# Get stats
curl 'http://localhost:3000/api/reminders?action=stats' | jq

# Today's reminders
curl 'http://localhost:3000/api/reminders?action=today' | jq

# Overdue
curl 'http://localhost:3000/api/reminders?action=overdue' | jq
```

### Step 3: Automate (Optional)

Create a **Time of Day** automation in Shortcuts:
- Trigger: Every day at 8am
- Action: Run "Export Reminders to Cortex"

This keeps your data fresh automatically!

---

## API Usage

### Available Actions

**Get all reminders:**
```
GET /api/reminders?action=all
GET /api/reminders?action=all&includeCompleted=true
```

**Get lists:**
```
GET /api/reminders?action=lists
```

**Get today's reminders:**
```
GET /api/reminders?action=today
```

**Get overdue:**
```
GET /api/reminders?action=overdue
```

**Get recently completed:**
```
GET /api/reminders?action=completed&days=7
```

**Search:**
```
GET /api/reminders?action=search&q=cycling
```

**Get statistics:**
```
GET /api/reminders?action=stats
```

**Get info:**
```
GET /api/reminders?action=info
```

---

## What The Cortex Will See

Once integrated, The Cortex can analyze:

### Task Completion Patterns
- Which tasks you actually complete vs abandon
- Procrastination indicators (due date vs completion date)
- Task volume trends over time
- Peak completion times

### List Usage
- Which lists you actively use
- Which lists are dormant
- List-specific completion rates

### Correlation Opportunities
- Tasks completed → Work output
- Overdue tasks → Cognitive load
- Reminder volume → Schedule density
- Task completion → Health metrics (cycling, sleep)

### Example Insights

```
"Your task completion rate is 68% - below your 3-month average of 82%.
This correlates with:
- Zero cycling days this week
- HRV down 15%
- 8 active projects (HIGH cognitive load)

Prediction: Completion rate will continue declining.
Intervention: Block tomorrow AM for bike ride + review overdue tasks."
```

---

## Next Steps

1. ✅ Create the Shortcut (follow REMINDERS_SETUP.md)
2. ⏳ Run it once manually
3. ⏳ Verify data appears in API
4. ⏳ Set up daily automation
5. ⏳ Add Reminders widget to Dashboard
6. ⏳ Connect to Cortex analysis

---

## Files Created

```
/src/lib/integrations/
  └── apple-reminders-shortcut-adapter.ts  ← Adapter
  
/src/app/api/
  └── reminders/route.ts                   ← API endpoint
  
~/.cortex/
  ├── REMINDERS_SETUP.md                   ← Setup guide
  └── reminders-export.json                ← Data file (after Shortcut runs)
```

---

## Troubleshooting

**"No export found"**
- Run the Shortcut manually at least once
- Check file exists: `ls -la ~/.cortex/reminders-export.json`

**"Export is old"**
- Set up daily automation
- Or run Shortcut manually before using Cortex

**"Shortcut not working"**
- Ensure Shortcuts app has file system permissions
- Check the save path is correct: `~/.cortex/reminders-export.json`
- Try 
simple test: save a text file first

---

**Status:** ✅ Integration Ready - Just need to create the Shortcut!

See `~/.cortex/REMINDERS_SETUP.md` for detailed instructions.
