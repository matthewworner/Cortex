# 🧠 The Cortex
**Pattern-Revealing Personal Intelligence**

A privacy-first personal intelligence system that reveals what you can't see about yourself through cross-domain pattern recognition.

> **The Cortex is not a life coach. It's a mirror.**  
> It shows you what you're doing, why you're doing it, and where it leads.

---

## 🎯 What Makes It Unique

### Cross-Domain Pattern Recognition
Unlike tools that see one app at a time, The Cortex sees the **system**:
- When you email someone → related notes spike
- When one project spikes → another goes dormant
- When stress increases → certain patterns emerge

**This is a SYSTEM, not random events.**

### Three-Panel Architecture
Every query returns:
- **Past Patterns:** How you got here
- **Present Truth:** What's actually happening (not what you think)
- **Predicted Future:** Where you're going (if you do nothing)

### Privacy-First
- 100% local processing (no cloud except iCloud for sync)
- Direct database access (Bear SQLite, no API needed)
- Unix-native tools (`mdfind`, `pdftotext`, `sqlite3`)
- You own your data, always

---

## 🚀 Current Status

**Status:** Core functionality built, needs completion and deployment

### **What Works:**
- ✅ **Pattern Recognition Engine:** Analyzes file activity, notes, emails, calendar
- ✅ **Data Integrations:** Bear Notes, iCloud Mail/Calendar, Apple Health, Reminders
- ✅ **Three-Panel Output:** Past Patterns / Present Truth / Predicted Future
- ✅ **AI Context Builder:** Aggregates all data sources for AI queries
- ✅ **Authentication:** Supabase-based user management
- ✅ **UI Components:** Dashboard, Cortex analysis page, Timeline view
- ✅ **Testing:** 37 passing tests

### **What Needs Work:**
- ⚠️ Dashboard stats (code commented out, needs uncommenting)
- ⚠️ Settings UI (connection management)
- ⚠️ Production deployment
- ⚠️ Proactive insights (morning briefing, pattern alerts)

---

## 📚 Documentation

### Getting Started
- **[Quick Setup](./docs/QUICK_SETUP.md):** Get started quickly
- **[Environment Setup](./docs/ENV_SETUP.md):** Complete environment variable configuration
- **[Project Structure](./docs/PROJECT_STRUCTURE.md):** Architecture overview

### Integration Guides
- **[Bear Notes](./docs/integrations/BEAR_INTEGRATION.md):** Bear Notes integration
- **[iCloud Mail & Calendar](./docs/ICLOUD_SETUP.md):** iCloud integration setup
- **[iCloud Quick Reference](./docs/ICLOUD_QUICK_REFERENCE.md):** iCloud API reference
- **[Apple Health](./docs/integrations/HEALTH_INTEGRATION.md):** Health data integration
- **[Reminders](./docs/integrations/REMINDERS_INTEGRATION.md):** Apple Reminders integration

### Core Concepts
- **[VISION.md](./VISION.md):** Complete vision and value proposition
- **[PRD.md](./PRD.md):** Product requirements and implementation details

### Development
- **[Testing Guide](./docs/TESTING_GUIDE.md):** Testing procedures
- **[Production Checklist](./docs/PRODUCTION_CHECKLIST.md):** Deployment checklist
- **[Contributing](./CONTRIBUTING.md):** How to contribute

---

## 🛠️ Quick Start

**1. Run the App:**
```bash
npm run dev
# Opens http://localhost:3000
```

**2. Configure Integrations:**
- See [docs/ENV_SETUP.md](./docs/ENV_SETUP.md) for environment variables
- See [docs/integrations/](./docs/integrations/) for integration-specific setup

---

## 🚀 Production Deployment

### Prerequisites
- Node.js 18+ and npm
- Supabase account and project
- OpenRouter API key
- iCloud account with App-Specific Password

### Environment Setup
```bash
# Copy environment template (see docs/ENV_SETUP.md for details)
# Create .env.local with your credentials:
# - NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
# - NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
# - OPENROUTER_API_KEY=your_openrouter_key
# - ICLOUD_EMAIL=your-email@me.com
# - ICLOUD_APP_PASSWORD=your-app-specific-password
```

### Build & Deploy
```bash
# Install dependencies
npm install

# Run tests
npm test

# Build for production
npm run build

# Start production server
npm start
```

### Performance Testing
```bash
# Run comprehensive performance tests
node scripts/performance-test.js
```

---

## 🧪 Testing

### Run Test Suite
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- src/lib/integrations/__tests__/icloud-mail.test.ts
```

### Test Coverage
- ✅ Unit tests for utilities and integrations
- ✅ Integration tests for API routes
- ✅ E2E tests for critical user flows
- ✅ Performance testing (< 3s load times)

---

## 🔒 Security & Privacy

- **Data Storage:** All personal data stays local to your device
- **API Keys:** Encrypted environment variables
- **Authentication:** Supabase email/password with RLS policies
- **Network:** Only communicates with Supabase and OpenRouter APIs
- **Processing:** 100% local (no cloud processing of your data)

---

## � Roadmap

- **Phase 1:** Core Pattern Recognition (✅ Mostly Complete)
- **Phase 2:** Proactive Intelligence (⚠️ In Progress)
- **Phase 3:** Polish & Deployment (❌ Not Started)

---

## 📊 System Requirements

- **Node.js:** 18.0.0 or higher
- **Memory:** 512MB minimum, 1GB recommended
- **Storage:** 100MB for application, plus data storage
- **Network:** Internet connection for AI and database sync

---

*Built with Next.js 16, TypeScript, Tailwind CSS, and Apple ecosystem integrations.*
