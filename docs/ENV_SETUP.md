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

# iCloud/Apple OAuth
APPLE_CLIENT_ID=your_apple_client_id_here
APPLE_CLIENT_SECRET=your_apple_client_secret_here
APPLE_TEAM_ID=your_apple_team_id_here
APPLE_KEY_ID=your_apple_key_id_here

# Bear Integration
BEAR_API_TOKEN=your_bear_token_if_available

# NextAuth Secret
NEXTAUTH_SECRET=your_random_secret_here
NEXTAUTH_URL=http://localhost:3000
```

## How to get these values:

1. **Supabase**: Create a project at https://supabase.com
2. **Anthropic**: Get API key from https://console.anthropic.com
3. **Apple OAuth**: Create app at https://developer.apple.com
4. **Bear**: Check if Bear has released API access
