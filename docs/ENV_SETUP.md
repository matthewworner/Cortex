# Environment Variables Setup

Copy this content to `.env.local` in the project root:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# OpenRouter (for AI - supports 100+ models!)
# Get your key at: https://openrouter.ai/keys
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=deepseek/deepseek-chat  # Super cheap! Or use any model you want

# Some cheap model options:
# - deepseek/deepseek-chat (~$0.14/M tokens)
# - qwen/qwen-2.5-72b-instruct (~$0.35/M tokens)
# - anthropic/claude-3.5-sonnet (premium, ~$3/M tokens)
# - openai/gpt-4o (premium, ~$2.50/M tokens)

# iCloud Integration (App-Specific Password)
# Generate at: https://appleid.apple.com → Security → App-Specific Passwords
# No Apple Developer account needed! This uses standard IMAP/CalDAV protocols.
ICLOUD_EMAIL=your-email@me.com
ICLOUD_APP_PASSWORD=your-app-specific-password-here

# Bear Integration
BEAR_API_TOKEN=your_bear_token_if_available

# NextAuth Secret
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=http://localhost:3000
```

## How to get these values:

1. **Supabase**: Create a project at https://supabase.com
   - Get your URL and keys from Project Settings → API

2. **OpenRouter**: Get API key from https://openrouter.ai/keys
   - Free tier available, supports 100+ AI models

3. **iCloud App-Specific Password**: 
   - Go to https://appleid.apple.com
   - Sign in → Security → App-Specific Passwords
   - Generate a new password for "Cortex"
   - Use your @me.com or @icloud.com email address

4. **Bear Notes**: 
   - Bear uses x-callback-url (no API token needed)
   - The integration works directly with Bear's SQLite database
   - See [Bear Integration Guide](./integrations/BEAR_INTEGRATION.md) for details

5. **NextAuth Secret**: 
   - Generate a random string: `openssl rand -base64 32`
   - Or use any secure random string generator
