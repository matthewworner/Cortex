# Spec Assistant

An AI-powered personal assistant that connects to your everyday apps and helps you before you ask.

![Spec Assistant](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## Features

- 🎨 **Premium UI** with glassmorphism and smooth animations
- 🤖 **AI-Powered** using Claude 3.5 Sonnet
- 📧 **Email Integration** with Apple Mail
- 📅 **Calendar Management** with Apple Calendar  
- 📝 **Task Management** with Bear notes
- 🌐 **Browser Context** from Safari (personal) and Chrome (work)
- ⌨️ **Command Palette** - Press Escape anywhere

## Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp docs/ENV_SETUP.md .env.local
# Edit .env.local with your API keys

# Run development server
npm run dev
```

Visit http://localhost:3000 and press **Escape** to open the command palette!

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript
- **Styling**: Tailwind CSS, Framer Motion
- **UI Components**: Radix UI
- **AI**: Anthropic Claude 3.5 Sonnet
- **Auth & Database**: Supabase
- **Integrations**: iCloud API, Bear x-callback-url

## Project Structure

```
spec-assistant/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   └── lib/              # Utilities and integrations
├── docs/                 # Documentation
│   ├── PRD.md           # Product Requirements Document
│   ├── QUICK_SETUP.md   # Quick setup guide
│   ├── ENV_SETUP.md     # Environment variables
│   └── integrations/    # Integration-specific docs
├── scripts/              # Setup and utility scripts
├── public/               # Static assets
└── supabase/            # Database migrations
```

## Development

```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## Roadmap

- [x] Landing page with premium design
- [x] Command palette with AI chat
- [x] Claude AI integration
- [x] Bear notes integration (x-callback-url)
- [x] Apple Mail integration (App-Specific Passwords)
- [x] Apple Calendar integration (App-Specific Passwords)
- [ ] Supabase authentication
- [ ] AI Context Builder (utilize Mail & Calendar data)
- [ ] macOS companion app for browser sync
- [ ] Dashboard for managing connections
- [ ] Mobile responsive optimization

## License

MIT

---

Built with ❤️ using Next.js, Claude AI, and Tailwind CSS
