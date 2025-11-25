# 🚀 Spec Assistant Implementation Plan

**Last Updated:** November 23, 2025  
**Current Status:** Alpha - Core integrations complete, UI needs work  
**Target:** Production-ready MVP in 4-6 weeks

---

## 📊 Current State

### ✅ What's Complete (50%)
- [x] Authentication (Supabase email/password)
- [x] Dashboard UI (glassmorphism design)
- [x] Command Palette (Escape key)
- [x] AI Integration (OpenRouter API)
- [x] Database Schema (all tables with RLS)
- [x] **Bear Notes Integration** (11 functions)
- [x] **iCloud Mail Integration** (10 functions)
- [x] **iCloud Calendar Integration** (9 functions)

### ❌ What's Missing (50%)
- [ ] AI Context Builder (doesn't use the integrations yet!)
- [ ] App Connection Flow (no UI to connect accounts)
- [ ] Message Persistence (chats lost on refresh)
- [ ] Sign Out functionality
- [ ] User Settings page
- [ ] Password Reset flow
- [ ] Conversation Management UI
- [ ] Mobile responsive optimization

---

## 🎯 Implementation Roadmap

### **Phase 1: Make It Usable (Week 1-2)** 🔥 PRIORITY

The app has powerful integrations but no way to use them! Focus on connecting the pieces.

#### **1.1 AI Context Builder Integration** ⭐ CRITICAL
**Goal:** Make the AI actually use your Mail, Calendar, and Bear data

**Tasks:**
- [ ] Update `src/lib/ai/context-builder.ts` to use real integrations
- [ ] Fetch unread emails from iCloud Mail
- [ ] Fetch today's + upcoming calendar events
- [ ] Fetch recent Bear notes (especially todos)
- [ ] Format context for AI consumption
- [ ] Add smart context pruning (token limits)
- [ ] Inject context into AI chat system message

**Files to Modify:**
- `src/lib/ai/context-builder.ts`
- `src/app/api/ai/chat/route.ts`

**Estimated Time:** 4-6 hours

**Success Criteria:**
- AI knows about your unread emails
- AI knows your schedule
- AI can reference your notes
- Context updates on each chat

---

#### **1.2 App Connection Flow** ⭐ CRITICAL
**Goal:** Let users connect their accounts via UI

**Tasks:**
- [ ] Create Settings page (`/dashboard/settings`)
- [ ] Add iCloud credentials form (email + app-specific password)
- [ ] Add Bear API token form (optional)
- [ ] Test connection button (verify credentials work)
- [ ] Store credentials securely (encrypted in DB or env)
- [ ] Show connection status (connected/disconnected/error)
- [ ] Add disconnect/reconnect functionality

**Files to Create:**
- `src/app/dashboard/settings/page.tsx`
- `src/components/settings/connection-card.tsx`
- `src/app/api/connections/test/route.ts`

**Estimated Time:** 6-8 hours

**Success Criteria:**
- Users can enter credentials via UI
- Credentials are tested before saving
- Connection status visible on dashboard
- Can disconnect and reconnect

---

#### **1.3 Essential User Features**
**Goal:** Basic user management that should have been there from day 1

**Tasks:**
- [ ] Add Sign Out button (dashboard nav)
- [ ] Implement sign out flow (clear session, redirect)
- [ ] Add "Forgot Password" link on sign-in page
- [ ] Implement password reset flow (Supabase)
- [ ] Fix command palette Escape key (if broken)

**Files to Modify:**
- `src/app/dashboard/page.tsx`
- `src/app/signin/page.tsx`
- `src/app/reset-password/page.tsx` (new)
- `src/components/dashboard/command-palette.tsx`

**Estimated Time:** 3-4 hours

**Success Criteria:**
- Users can sign out
- Password reset works end-to-end
- Command palette opens reliably with Escape

---

### **Phase 2: Make It Persistent (Week 3)** 💾

Currently, all chats are lost on refresh. Fix that.

#### **2.1 Message Persistence**
**Goal:** Save all conversations to database

**Tasks:**
- [ ] Modify chat API to save messages to DB
- [ ] Create conversation on first message
- [ ] Load conversation history on dashboard
- [ ] Show recent conversations in sidebar
- [ ] Add conversation detail page (`/dashboard/chat/[id]`)
- [ ] Implement delete conversation
- [ ] Add search across conversations

**Files to Modify:**
- `src/app/api/ai/chat/route.ts`
- `src/components/dashboard/command-palette.tsx`
- `src/app/dashboard/chat/[id]/page.tsx` (new)

**Estimated Time:** 8-10 hours

**Success Criteria:**
- All messages saved to DB
- Conversations persist across sessions
- Can view past conversations
- Can delete conversations

---

### **Phase 3: Polish & UX (Week 4)** ✨

Make it feel professional and complete.

#### **3.1 User Settings Page**
**Goal:** Full user profile management

**Tasks:**
- [ ] Profile settings (name, email, avatar)
- [ ] Change password
- [ ] AI preferences (model selection, context depth)
- [ ] Privacy settings (what data to include in context)
- [ ] Notification preferences
- [ ] Delete account flow

**Files to Create:**
- `src/app/dashboard/settings/page.tsx` (expand from 1.2)
- `src/components/settings/profile-section.tsx`
- `src/components/settings/ai-preferences.tsx`

**Estimated Time:** 6-8 hours

---

#### **3.2 Dashboard Improvements**
**Goal:** Make dashboard actually useful

**Tasks:**
- [ ] Show real user data (not hardcoded)
- [ ] Display actual connection status from DB
- [ ] Show real stats (email count, events today, notes)
- [ ] Add quick actions (compose email, create note, add event)
- [ ] Improve recent conversations display
- [ ] Add loading states

**Files to Modify:**
- `src/app/dashboard/page.tsx`

**Estimated Time:** 4-6 hours

---

#### **3.3 Mobile Responsive**
**Goal:** Works on phone/tablet

**Tasks:**
- [ ] Test on mobile devices
- [ ] Fix dashboard layout for small screens
- [ ] Make command palette touch-friendly
- [ ] Responsive navigation
- [ ] Test on iOS Safari (primary target)

**Files to Modify:**
- All component files (CSS/Tailwind adjustments)

**Estimated Time:** 6-8 hours

---

### **Phase 4: Advanced Features (Week 5-6)** 🚀

Now make it intelligent and proactive.

#### **4.1 Proactive AI Features**
**Goal:** AI helps before you ask

**Tasks:**
- [ ] Morning briefing (unread emails + today's schedule)
- [ ] Smart email drafts (AI suggests replies)
- [ ] Meeting preparation (context from emails + notes)
- [ ] Task extraction from notes
- [ ] Calendar conflict detection
- [ ] Email priority scoring

**Files to Create:**
- `src/lib/ai/proactive.ts`
- `src/components/dashboard/briefing-card.tsx`

**Estimated Time:** 10-12 hours

---

#### **4.2 Advanced Integration Features**
**Goal:** Unlock full potential of integrations

**Tasks:**
- [ ] Send emails from chat (AI can compose and send)
- [ ] Create calendar events from chat
- [ ] Create Bear notes from chat
- [ ] Email search and filtering
- [ ] Calendar event editing
- [ ] Note tagging and organization

**Files to Modify:**
- `src/app/api/ai/chat/route.ts` (add function calling)
- `src/lib/ai/functions.ts` (new - AI function definitions)

**Estimated Time:** 8-10 hours

---

### **Phase 5: Production Ready (Week 7-8)** 🎯

Polish, test, deploy.

#### **5.1 Testing & Quality**
**Tasks:**
- [ ] Unit tests for integrations
- [ ] Integration tests for AI chat
- [ ] E2E tests (sign up → connect → chat)
- [ ] Error handling improvements
- [ ] Loading states everywhere
- [ ] Empty states (no emails, no events, etc.)

**Estimated Time:** 10-12 hours

---

#### **5.2 Documentation & Onboarding**
**Tasks:**
- [ ] User onboarding flow (first-time setup)
- [ ] In-app help/tooltips
- [ ] Update README with deployment instructions
- [ ] Create user guide
- [ ] API documentation

**Estimated Time:** 6-8 hours

---

#### **5.3 Deployment**
**Tasks:**
- [ ] Environment configuration (production)
- [ ] Deploy to Vercel/similar
- [ ] Set up custom domain
- [ ] Configure production Supabase
- [ ] Set up monitoring (Sentry, etc.)
- [ ] Analytics (Plausible, etc.)

**Estimated Time:** 4-6 hours

---

## 📅 Timeline Summary

| Phase | Duration | Key Deliverables |
|-------|----------|------------------|
| **Phase 1** | Week 1-2 | Context Builder, Connection Flow, Sign Out |
| **Phase 2** | Week 3 | Message Persistence, Conversation Management |
| **Phase 3** | Week 4 | Settings, Dashboard Polish, Mobile |
| **Phase 4** | Week 5-6 | Proactive AI, Advanced Features |
| **Phase 5** | Week 7-8 | Testing, Documentation, Deployment |

**Total Time:** 7-8 weeks to production-ready MVP

---

## 🎯 Milestones

### Milestone 1: Usable MVP (End of Week 2)
- ✅ AI uses real data from integrations
- ✅ Users can connect accounts via UI
- ✅ Basic user management works
- **Status:** Ready for personal use

### Milestone 2: Persistent MVP (End of Week 3)
- ✅ Conversations saved to database
- ✅ Can view past chats
- **Status:** Ready for daily use

### Milestone 3: Polished MVP (End of Week 4)
- ✅ Settings page complete
- ✅ Dashboard shows real data
- ✅ Mobile responsive
- **Status:** Ready for beta testing

### Milestone 4: Intelligent MVP (End of Week 6)
- ✅ Proactive features working
- ✅ AI can take actions (send email, create events)
- **Status:** Ready for power users

### Milestone 5: Production (End of Week 8)
- ✅ Tested and documented
- ✅ Deployed and monitored
- **Status:** Public launch ready

---

## 🚨 Critical Path

These features MUST be done in order:

1. **AI Context Builder** (Phase 1.1)
   - Without this, the integrations are useless
   - Blocks all AI intelligence features

2. **App Connection Flow** (Phase 1.2)
   - Without this, users can't connect accounts
   - Blocks user onboarding

3. **Message Persistence** (Phase 2.1)
   - Without this, app isn't usable long-term
   - Blocks conversation management

Everything else can be done in parallel or adjusted based on priorities.

---

## 💡 Quick Wins (Do These First!)

If you want to see immediate value:

1. **Update Context Builder** (4 hours)
   - Hardcode your credentials temporarily
   - Make AI use your real data
   - See the magic happen!

2. **Add Sign Out** (30 minutes)
   - Super easy, should have been there
   - Immediate UX improvement

3. **Fix Command Palette** (1 hour)
   - Make sure Escape key works reliably
   - Core feature must be solid

---

## 📊 Effort Breakdown

| Category | Hours | % of Total |
|----------|-------|------------|
| AI & Context | 20-24 | 25% |
| UI & UX | 24-28 | 30% |
| Data Persistence | 12-14 | 15% |
| User Management | 10-12 | 12% |
| Testing & QA | 10-12 | 12% |
| Deployment | 4-6 | 6% |
| **TOTAL** | **80-96 hours** | **100%** |

**At 20 hours/week:** 4-5 weeks  
**At 10 hours/week:** 8-10 weeks  
**At 5 hours/week:** 16-20 weeks

---

## 🎯 Next Action

**Start here tomorrow:**

1. Open `src/lib/ai/context-builder.ts`
2. Import the integration functions:
   ```typescript
   import { getICloudMail } from '@/lib/integrations/icloud-mail'
   import { getICloudCalendar } from '@/lib/integrations/icloud-calendar'
   import { getBearIntegration } from '@/lib/integrations/bear'
   ```
3. Implement `buildUserContext()` to fetch real data
4. Test in command palette
5. Watch your AI become actually useful!

---

**Plan Created:** November 23, 2025  
**Estimated Completion:** January 15, 2026 (8 weeks)  
**Status:** Ready to execute 🚀
