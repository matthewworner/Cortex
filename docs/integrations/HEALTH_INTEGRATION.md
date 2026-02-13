# Apple Health Integration - Complete! ✅

## What's Built

### 1. Health Parser (`/src/lib/integrations/apple-health-parser.ts`)
- Parses Apple Health export XML
- Extracts cycling workouts, medications, sleep, HRV, VO2 max
- Provides analytics and trend calculations

### 2. API Endpoint (`/api/health`)
- Query health data with multiple actions
- Get stats, summaries, trends
- RESTful interface

### 3. Export Directory
- `~/.cortex/apple_health_export/` - Ready for your export
- `~/.cortex/HEALTH_EXPORT_GUIDE.md` - Step-by-step instructions

---

## How to Activate (One-Time Export)

### Step 1: Export from iPhone

1. Open **Health** app on your iPhone 15 Pro Max
2. Tap your **Profile** (top right)
3. Tap **Export All Health Data**
4. Tap **Export** (this may take a few minutes)
5. **Save** the zip file

### Step 2: Transfer to Mac

**Option A: AirDrop (Easiest)**
1. AirDrop the zip to your Mac
2. Unzip it
3. Move the `apple_health_export` folder to `~/.cortex/`

**Option B: iCloud/Email**
1. Save to iCloud Drive or email it
2. Download on Mac
3. Unzip and move to `~/.cortex/`

### Step 3: Verify

```bash
# Check if export is detected
curl 'http://localhost:3000/api/health?action=info' | jq

# Should show: "available": true
```

---

## API Usage

### Available Actions

**Get info:**
```bash
curl 'http://localhost:3000/api/health?action=info' | jq
```

**Cycling workouts (last 30 days):**
```bash
curl 'http://localhost:3000/api/health?action=cycling&days=30' | jq
```

**Cycling statistics:**
```bash
curl 'http://localhost:3000/api/health?action=cycling-stats&days=90' | jq
```

**Heart Rate Variability (HRV):**
```bash
curl 'http://localhost:3000/api/health?action=hrv&days=7' | jq
```

**Sleep average:**
```bash
curl 'http://localhost:3000/api/health?action=sleep&days=7' | jq
```

**Overall summary:**
```bash
curl 'http://localhost:3000/api/health?action=summary' | jq
```

**Full export data:**
```bash
curl 'http://localhost:3000/api/health?action=full' | jq
```

---

## What The Cortex Will Analyze

Once your Health data is exported:

### Cycling Patterns
- Workout frequency
- Distance and duration trends
- Days since last ride
- Correlation with work output

### Sleep Quality
- Average sleep duration
- Sleep trends over time
- Impact on next-day productivity

### Heart Rate Variability (HRV)
- Recovery status
- Stress indicators
- Correlation with cognitive load

### Medication Adherence
- Taking meds on schedule
- Gaps in medication
- Impact on work patterns

### VO2 Max & Fitness
- Cardio fitness trends
- Decline alerts
- Fitness vs productivity correlation

---

## Example Insights (After Export)

```
"HRV dropped 15% over last 7 days (now 42ms - low).
This correlates with:
- Zero cycling workouts this week
- Sleep average 6.2hrs (below your 7.5hr baseline)
- Cognitive load: HIGH (8 active projects)

Historical pattern: This combination preceded burnout 90 days ago.

Prediction: 85% burnout risk in 14 days
Recommendation: Cycle tomorrow AM + protect 8hrs sleep tonight"
```

```
"Cycling frequency: 3x/week (your optimal baseline)
When you maintain 3x/week cycling:
- Code commits increase 40%
- HRV averages 68ms (good recovery)
- Project completion rate: 82%

Current: 0 rides this week
Impact: Commit rate down 28%, completion rate declining"
```

---

## Files Created

```
/src/lib/integrations/
  └── apple-health-parser.ts           ← Parser

/src/app/api/
  └── health/route.ts                  ← API endpoint

~/.cortex/
  ├── apple_health_export/             ← Export folder (empty, waiting for your data)
  └── HEALTH_EXPORT_GUIDE.md          ← Instructions
```

---

## Update Schedule

**One-time export is fine for testing**, but for ongoing analysis:

- **Weekly export**: Capture new workouts, sleep, meds
- **Monthly export**: Update long-term trends

You can automate this with a reminder:
```bash
# Add to your Reminders
"Export Apple Health data weekly - AirDrop to Mac"
```

---

## Troubleshooting

**"No export found"**
- Check path: `ls -la ~/.cortex/apple_health_export/export.xml`
- Verify folder name is exactly `apple_health_export`

**"Cannot parse XML"**
- Ensure you unzipped the entire folder
- The `export.xml` file should be several MB in size
- Re-export if corrupted

**"No workout data"**
- Make sure you're using Apple Watch Ultra for workouts
- Workouts must be saved to Health app
- Check Health app shows cycling workouts

---

## Next Integration

Once Health data is in, we can build:
1. **Unified Timeline** - Merge Reminders + Health + Bear + Files
2. **Correlation Engine** - Find patterns across all data
3. **Dashboard Health Widget** - Live HRV, cycling stats
4. **Predictive Alerts** - Warn before burnout

---

**Status:** ✅ Integration Ready - Waiting for Health Export

**Next:** Export Health data from iPhone, then test the API!

See `~/.cortex/HEALTH_EXPORT_GUIDE.md` for step-by-step instructions.
