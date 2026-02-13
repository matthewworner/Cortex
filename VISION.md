# 🧠 The Cortex: Unified Vision

**Last Updated:** January 2026  
**Status:** Vision Definition & Focus

> **Note:** This document focuses on the vision and philosophy.  
> For detailed implementation requirements, see [PRD.md](./PRD.md).

---

## 🎯 The Core Vision

**The Cortex is a privacy-first, pattern-revealing personal intelligence system.**

It doesn't just search your data. It reveals what you can't see about yourself:
- **What you're actually doing** (not what you think you're doing)
- **What you're avoiding** (and why)
- **Where you're heading** (if you do nothing)

---

## 🌟 What Makes It Unique

### 1. **Cross-Domain Pattern Recognition**
Unlike tools that see one app at a time, The Cortex sees the **system**:
- When you email [Contact] → [Project A] notes spike
- When [Project A] spikes → [Project B] goes dormant
- When [Project B] dies → Admin chaos increases
- When admin spikes → Friends disappear

**This is a SYSTEM, not random events.**

### 2. **Three-Panel Architecture**
Every query returns:
- **Past Patterns:** How you got here
- **Present Truth:** What's actually happening (not what you think)
- **Predicted Future:** Where you're going (if you do nothing)

### 3. **Privacy-First**
- 100% local processing (no cloud except iCloud for sync)
- Direct database access (Bear SQLite, no API needed)
- Unix-native tools (`mdfind`, `pdftotext`, `sqlite3`)
- You own your data, always

### 4. **Proactive Intelligence**
Not just "ask and answer." The Cortex **speaks first**:
- Morning briefing with tailored insights
- Pattern alerts before you ask
- Intervention suggestions to break cycles

---

## 🎨 The User Experience

### Dashboard (On Open)
```
🧠 THE CORTEX

🎯 Current Focus
   [Project] transition (89% of activity this week)

⚠️ Going Dormant
   [Project] (23 days since last touch)
   Friends (3 emails in 30 days)

🔄 Obsession Loop Detected
   "[Project] Strategy" rewritten 17 times
   → Suggests decision anxiety

📈 Temporal Shift
   Oct: Creative (Blueprint)
   Nov: Entrepreneurial ([Project])
   Dec: Practical ([Project])
   → You're in survival mode. Protect creative time.

🔮 Prediction
   Dec 10 meeting → More analysis, not decision
   → Set hard deadline after meeting
```

### Query Mode
```
You: "Am I avoiding anything?"

Cortex:
┌─────────────────────────────────┐
│ PAST PATTERNS                  │
│                                 │
│ Oct: Blueprint (creative)       │
│ Nov: [Project] (entrepreneur) │
│ Dec: [Project] (survival)      │
│                                 │
│ Pattern: Serial focus. Each    │
│ new priority kills previous.   │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ PRESENT TRUTH                   │
│                                 │
│ Currently dormant:              │
│ • [Project] (23 days)        │
│ • Friends (3 emails/30 days)   │
│ • Blueprint (45 days)          │
│                                 │
│ Reality: You're in survival     │
│ mode. Creative work died.       │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ PREDICTED FUTURE                │
│                                 │
│ If pattern continues:          │
│ → [Project] obsession peaks    │
│ → [Project] stays dormant    │
│ → Creative death continues      │
│                                 │
│ To break cycle:                 │
│ Protect 2h/week for "not       │
│ urgent" work NOW.              │
└─────────────────────────────────┘
```

---

## 🏗️ Technical Architecture

### Core Components

1. **Universal Connectors**
   - Bear Notes (SQLite direct access)
   - File System (Spotlight/mdfind)
   - iCloud Mail (IMAP)
   - iCloud Calendar (CalDAV)
   - Apple Health (XML parser)
   - Reminders (Shortcuts adapter)

2. **Pattern Recognition Engine**
   - Past patterns analyzer
   - Future predictions
   - Cross-domain correlations
   - Behavioral insights

3. **Context Builder**
   - Aggregates all data sources
   - Formats for AI consumption
   - Caches for performance

4. **AI Integration**
   - OpenRouter (100+ models)
   - Local-first (can use Ollama)
   - Context-aware responses
   - Proactive insights

---

## 🎯 What It's NOT

- ❌ **Not a search tool** (though it can search)
- ❌ **Not a note-taking app** (though it reads notes)
- ❌ **Not a calendar app** (though it sees your calendar)
- ❌ **Not a life coach** (it's a mirror, not a guide)
- ❌ **Not cloud-based** (privacy-first, local processing)

---

## 🚀 The Value Proposition

**For Whom:**
- People who want to understand their own patterns
- People who value privacy over convenience
- People who have data across multiple apps
- People who want self-awareness, not just productivity

**What It Does:**
- Reveals unconscious patterns
- Predicts future behavior
- Suggests interventions
- Creates self-awareness

**Why It Matters:**
Most tools show you **WHAT**.  
The Cortex shows you **WHY**.

---

## 📊 Competitive Position

| Feature | The Cortex | Rewind AI | Claude Desktop | Apple Intelligence |
|---------|-----------|-----------|---------------|-------------------|
| **Privacy** | ✅ 100% Local | ⚠️ Local but records everything | ❌ Cloud | ✅ Local |
| **Pattern Recognition** | ✅ Cross-domain | ❌ None | ⚠️ Limited | ❌ None |
| **Bear Notes** | ✅ Direct DB | ❌ Via screenshots | ✅ Via MCP | ❌ None |
| **File System** | ✅ Full (mdfind) | ⚠️ Via screenshots | ⚠️ Limited | ❌ None |
| **Proactive** | ✅ Yes | ❌ No | ❌ No | ⚠️ Limited |
| **Cost** | ✅ Free | ❌ $19/mo | ❌ $20/mo | ✅ Free |

**Unique Position:** Privacy-first + Pattern recognition + Proactive intelligence

---

## 🎯 MVP Definition

### Phase 1: Core Pattern Recognition (Current)
- ✅ File activity analysis
- ✅ Bear notes integration
- ✅ Calendar/Reminders sync
- ✅ Health data parsing
- ✅ Three-panel output
- ⚠️ Dashboard (needs uncommenting)

### Phase 2: Proactive Intelligence
- ⚠️ Morning briefing
- ⚠️ Pattern alerts
- ⚠️ Intervention suggestions
- ⚠️ Predictive insights

### Phase 3: Polish & Deployment
- ⚠️ Settings UI
- ⚠️ Error handling
- ⚠️ Production deployment
- ⚠️ Documentation

---

## 🧭 Philosophy

**The Cortex is not a life coach. It's a mirror.**

It shows you:
- What you're doing (data)
- Why you're doing it (patterns)
- Where it leads (predictions)

**You decide what to do with that knowledge.**

The goal is **self-awareness**, not optimization.

---

## 🚫 What We're NOT Building

### Not "Spec Assistant"
- ❌ macOS command palette assistant
- ❌ General-purpose AI helper
- ❌ Multi-app connector without pattern analysis

**Why:** Too generic. The Cortex is specifically about **pattern recognition and self-awareness**.

### Not "Human Blueprint"
- ❌ Spatial computing art experience
- ❌ Visual mark-making exploration
- ❌ WebXR installation

**Why:** Completely different product. Should be separate codebase.

---

## ✅ What We ARE Building

**The Cortex: Pattern-Revealing Personal Intelligence**

- Privacy-first (local processing)
- Pattern-focused (cross-domain analysis)
- Proactive (speaks first)
- Self-awareness (not productivity optimization)

---

## 🎯 Success Metrics

**Not:**
- ❌ User engagement (time spent)
- ❌ Feature adoption rate
- ❌ Productivity gains

**Yes:**
- ✅ Pattern recognition accuracy
- ✅ User self-awareness ("I didn't realize I was doing that")
- ✅ Intervention effectiveness (did breaking the pattern help?)
- ✅ Privacy maintained (100% local)

---

## 🚀 Next Steps

1. **Focus:** Remove/archive "Spec Assistant" and "Human Blueprint" docs
2. **Complete:** Uncomment dashboard code, wire up integrations
3. **Deploy:** Get it running in production
4. **Iterate:** Based on actual pattern recognition results

---

**The Cortex:** Your private mirror showing what you can't see about yourself.
