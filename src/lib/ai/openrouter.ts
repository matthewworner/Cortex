/**
 * OpenRouter AI Integration
 * Supports hundreds of models including cheap options like DeepSeek
 * Get API key at: https://openrouter.ai/keys
 */

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || ""
const DEFAULT_MODEL = process.env.OPENROUTER_MODEL || "deepseek/deepseek-chat" // Super cheap!

interface Message {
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
    const systemMessage: Message = {
        role: "system",
        content: `You are a helpful AI assistant integrated into a personal productivity app.

${appContext || "The user has not connected any apps yet."}

Your role is to help the user by:
- Searching and managing their emails
- Checking and scheduling calendar events
- Finding files and documents
- Managing tasks and notes
- Providing contextual insights across their connected apps

Be concise, helpful, and proactive. Use the available context to provide relevant suggestions.`
    }

    const allMessages = [systemMessage, ...messages]

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
            "X-Title": "Matthew's AI"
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
