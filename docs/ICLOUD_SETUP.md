# iCloud Integration - Environment Setup

## 🔐 Security First!

Your app-specific password has been received. I'll help you set it up securely.

## ⚠️ CRITICAL Security Reminders

1. **NEVER commit `.env.local` to git** (it's already gitignored ✅)
2. **NEVER share your app-specific password publicly**
3. **You can revoke this password anytime** at [appleid.apple.com](https://appleid.apple.com)

## 📝 Manual Setup Instructions

Since `.env.local` is gitignored (for security), please add these lines manually:

```bash
# Open .env.local in your editor
# Add these lines at the end:

# iCloud Integration (App-Specific Password)
ICLOUD_EMAIL=your-email@me.com
ICLOUD_APP_PASSWORD=your-app-specific-password-here
```

**Replace** `your-actual-email@me.com` with your actual @me.com email address.

##  Quick Setup (macOS/Linux)

Run this command:

```bash
cat >> .env.local << 'EOF'

# iCloud Integration
ICLOUD_EMAIL=your-email@me.com
ICLOUD_APP_PASSWORD=your-app-specific-password-here
EOF
```

Then edit `.env.local` and replace `your-email@me.com` with your actual email.

## ✅ Verification

After adding the credentials, you can test the integration:

```typescript
import { getICloudMail, getICloudCalendar } from '@/lib/integrations'

// Test email
const mail = getICloudMail()
const messages = await mail.listMessages()
console.log(`You have ${messages.length} recent emails`)

// Test calendar
const calendar = getICloudCalendar()
const events = await calendar.getTodayEvents()
console.log(`You have ${events.length} events today`)
```

## 🚀 What's Now Available

With your credentials configured, you can now:

### Email Integration
- ✅ Read recent emails
- ✅ Search emails
- ✅ Send emails
- ✅ Get unread count
- ✅ Mark as read/delete

### Calendar Integration
- ✅ View upcoming events
- ✅ Create new events
- ✅ Update events
- ✅ Delete events
- ✅ Search events

## 🔐 Security Best Practices

### If Compromised
If you ever suspect your app-specific password is compromised:

1. Go to [appleid.apple.com](https://appleid.apple.com)
2. Sign in
3. Go to **Security** > **App-Specific Passwords**
4. Find "Spec Assistant" (or whatever you named it)
5. Click **Revoke**
6. Generate a new one
7. Update `.env.local` with the new password

### Password Rotation
Consider rotating your app-specific password:
- Every 90 days for good security
- Immediately if you suspect any compromise
- When you stop using the app

## 📚 Documentation

See the full integration guides:
- `src/lib/integrations/icloud-mail.ts` - Email integration
- `src/lib/integrations/icloud-calendar.ts` - Calendar integration

---

**Remember**: This password is as sensitive as your actual iCloud password. Treat it with care! 🔒
