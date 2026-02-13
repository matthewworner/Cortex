/**
 * OpenRouter AI Integration
 * Supports hundreds of models including cheap options like DeepSeek
 * Get API key at: https://openrouter.ai/keys
 */

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || ""
const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || "deepseek/deepseek-chat" // Super cheap!

export interface Message {
    role: "user" | "assistant" | "system"
    content: string
}

export async function chatWithAI(
    messages: Message[],
    appContext?: string
): Promise<string> {
    if (!OPENROUTER_API_KEY) {
        throw new Error("OPENROUTER_API_KEY is not configured")
    }

    // Add system context if provided
    const hasContext = appContext && !appContext.includes("No Data Available")

    const systemMessage: Message = {
        role: "system",
        content: hasContext
            ? `You are a helpful AI assistant with DIRECT ACCESS to the user's personal data.

IMPORTANT: The context below contains REAL data from the user's connected accounts. Use this data to answer their questions directly.

${appContext}

Your capabilities:
- ✅ You CAN see their actual emails (subjects, senders, dates, previews)
- ✅ You CAN see their calendar events (titles, times, locations)
- ✅ You CAN see their notes and tasks
- ✅ You CAN see the project file structure
- ✅ You CAN read file contents by responding with: READ_FILE: path/to/file
- ✅ You CAN assign tasks to the agent by responding with: CREATE_MISSION: Title | Description
- ✅ You SHOULD use this data to answer questions

To read a file, just output the command on a single line:
READ_FILE: src/app/page.tsx

To create a mission (assign a task to the agent), use:
CREATE_MISSION: Refactor Sidebar | Move the sidebar component to its own file and add tests

When asked about emails, calendar, or notes:
1. Look at the context above
2. Provide specific information from their actual data
3. Be direct - don't say you "don't have access" when the data is right there
4. Format responses clearly with the actual email subjects, event names, etc.

Be concise, helpful, and use the real data provided above.`
            : `You are a helpful AI assistant integrated into a personal productivity app.

The user has not connected any apps yet, so you don't have access to their emails, calendar, or notes.

Help them understand:
- What apps they can connect (Apple Mail, Calendar, Bear Notes, etc.)
- What you'll be able to do once connected
- How to get started

Be encouraging and helpful.`
    }

    const allMessages = [systemMessage, ...messages]

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
            "X-Title": "Cortex AI"
        },
        body: JSON.stringify({
            model: DEFAULT_MODEL,
            messages: allMessages,
        })
    })

    if (!response.ok) {
        const error = await response.text()
        throw new Error(`OpenRouter API error: ${error}`)
    }

    const data = await response.json()
    return data.choices[0].message.content
}
