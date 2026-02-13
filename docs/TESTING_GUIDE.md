# Integration Testing Guide

## Quick Test Commands

### Reminders
```bash
# Export fresh data
osascript ~/.cortex/export-reminders.scpt

# Test API
curl 'http://localhost:3000/api/reminders?action=stats' | jq
curl 'http://localhost:3000/api/reminders?action=all' | jq '.count'
curl 'http://localhost:3000/api/reminders?action=lists' | jq
curl 'http://localhost:3000/api/reminders?action=today' | jq
```

### Calendar  
```bash
# Export fresh data
~/.cortex/export-calendar-simple.sh

# Test API
curl 'http://localhost:3000/api/calendar?action=stats' | jq
curl 'http://localhost:3000/api/calendar?action=today' | jq
curl 'http://localhost:3000/api/calendar?action=week' | jq
curl 'http://localhost:3000/api/calendar?action=calendars' | jq
```

### Health
```bash
# Check status
curl 'http://localhost:3000/api/health?action=info' | jq

# After export from iPhone
curl 'http://localhost:3000/api/health?action=summary' | jq
```

## Complete Integration Test

Run this to test everything:

```bash
#!/bin/bash

echo "🧪 Testing All Integrations..."
echo ""

echo "✅ 1. REMINDERS"
osascript ~/.cortex/export-reminders.scpt
sleep 2
REMINDERS=$(curl -s 'http://localhost:3000/api/reminders?action=stats' | jq -r '.data.total')
echo "   Total reminders: $REMINDERS"
echo ""

echo "✅ 2. CALENDAR"
~/.cortex/export-calendar-simple.sh
sleep 2
EVENTS=$(curl -s 'http://localhost:3000/api/calendar?action=stats' | jq -r '.data.total')
echo "   Total events: $EVENTS"
echo ""

echo "✅ 3. HEALTH"
HEALTH=$(curl -s 'http://localhost:3000/api/health?action=info' | jq -r '.data.available')
echo "   Health data: $HEALTH"
echo ""

echo "🎉 Integration test complete!"
```

Save as `~/.cortex/test-integrations.sh` and run: `bash ~/.cortex/test-integrations.sh`
