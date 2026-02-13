# The Cortex - Project Structure

## Overview
```
cortex/
├── src/
│   ├── lib/
│   │   ├── integrations/     # Data source connectors
│   │   │   ├── bear-db.ts           # Bear Notes (SQLite)
│   │   │   ├── universal-files.ts   # Spotlight file search
│   │   │   ├── past-patterns.ts     # Pattern analysis
│   │   │   ├── future-predictions.ts # Outcome predictions
│   │   │   └── missions.ts          # Supabase tracking
│   │   └── ai/
│   │       └── context-builder.ts   # Unified context builder
│   │
│   ├── app/              # Next.js app (UI)
│   └── components/       # React components
│
├── tests/               # Test scripts
│   ├── test-bear.ts
│   ├── test-files.ts
│   ├── test-context-full.ts
│   └── test-past-patterns.ts
│
├── docs/
│   ├── cortex/          # Vision & architecture docs
│   │   ├── THE_CORTEX_EXPLAINED.md
│   │   ├── CORTEX_THREE_PANEL_ARCHITECTURE.md
│   │   ├── CORTEX_VISION_PATTERN_RECOGNITION.md
│   │   ├── COMPETITIVE_LANDSCAPE.md
│   │   └── ...
│   └── prd.md           # Human Blueprint PRD
│
└── README.md
```

## Core Components

### 1. Integrations (`src/lib/integrations/`)

**Bear DB Adapter** (`bear-db.ts`)
- Direct SQLite access to Bear notes
- Read-only, safe
- Searches by title, content, tags

**Universal File Connector** (`universal-files.ts`)
- Spotlight (`mdfind`) wrapper
- Searches `/Projects` and `/Documents`
- Reads PDFs (`pdftotext`), Word docs (`textutil`)

**Past Patterns Analyzer** (`past-patterns.ts`)
- Analyzes last 90 days of activity
- Classifies projects by type & cognitive load
- Detects behavioral patterns

**Future Predictions** (`future-predictions.ts`)
- Predicts outcomes based on patterns
- Identifies risk factors
- Suggests interventions

### 2. Three-Panel Architecture

Every Cortex query returns:

**Panel 1: Past Patterns**
- How did you get here?
- Timeline of events
- Recurring cycles

**Panel 2: Present Truth**
- What's actually happening?
- Connections across data sources
- Reality check

**Panel 3: Predicted Future**
- Where are you going?
- Outcome probabilities
- Interventions to break cycles

### 3. Privacy & Safety

**Read-Only by Design:**
- No `fs.writeFile`, `fs.unlink`, `rm`, `mv`
- Bear DB opened with `readonly: true`
- Only uses safe tools: `mdfind`, `pdftotext`, `textutil`

**Local Processing:**
- All analysis happens on your Mac
- No data uploaded to cloud
- Bear/Files/Emails stay private

## Running Tests

```bash
# Test Bear DB connection
npx tsx tests/test-bear.ts

# Test file search
npx tsx tests/test-files.ts

# Test full context builder
npx tsx tests/test-context-full.ts

# Test pattern analysis (3-panel output)
npx tsx tests/test-past-patterns.ts
```

## Development

```bash
# Install dependencies
npm install

# Run Next.js app
npm run dev

# Build for production
npm run build
```

## Documentation

See `docs/cortex/` for:
- Architecture explanation
- Design philosophy
- Competitive analysis
- Vision documents
- Stability reports

## Next Steps

1. Build web UI for 3-panel output
2. Add iCloud Bridge for iPhone access
3. Create project-specific queries
4. Add manual project classification
5. Extend to iMessages, Photos, Health data

---

**The Cortex**: Your private, pattern-revealing knowledge assistant.
