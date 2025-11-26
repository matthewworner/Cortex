import { NextRequest, NextResponse } from "next/server"
import { chatWithAI } from "@/lib/ai/openrouter"

export async function POST(request: NextRequest) {
    try {
        const { message, history } = await request.json()

        if (!message || typeof message !== "string") {
            return NextResponse.json(
                { error: "Message is required" },
                { status: 400 }
            )
        }

        // Check if API key is configured
        if (!process.env.OPENROUTER_API_KEY) {
            return NextResponse.json({
                response: "🔧 **AI not configured yet!**\n\nTo enable AI responses, add your OpenRouter API key to `.env.local`:\n```\nOPENROUTER_API_KEY=your_key_here\nOPENROUTER_MODEL=deepseek/deepseek-chat  # or any model you want!\n```\n\nGet your free API key at: https://openrouter.ai/keys\n\n**Why OpenRouter?** Access to 100+ models including super cheap options like DeepSeek (~$0.14/M tokens)! 💰"
            })
        }

        // Build message history
        const messages = [
            ...(history || []),
            { role: "user" as const, content: message },
        ]

        // Gather context from connected apps (emails, calendar, notes, codebase)
        const { buildContext } = await import("@/lib/ai/context-builder")
        const context = await buildContext("user-id") // TODO: Get real user ID from auth

        console.log("📧 Context built for AI:", context.substring(0, 200) + "...")

        // Initial call to AI
        let response = await chatWithAI(messages, context)

        // Simple ReAct loop for file reading (max 3 hops to prevent infinite loops)
        let hops = 0
        while (response.includes("READ_FILE:") && hops < 3) {
            hops++
            const match = response.match(/READ_FILE: (.*)/)
            if (match) {
                const filePath = match[1].trim()
                console.log(`📂 AI requested to read file: ${filePath}`)

                const { readFileContent } = await import("@/lib/integrations/cursor")
                const content = readFileContent(filePath)

                if (content) {
                    // Add the AI's request and the file content to history
                    messages.push({ role: "assistant", content: response })
                    messages.push({
                        role: "system",
                        content: `FILE CONTENT (${filePath}):\n\n${content}\n\nNow answer the user's question using this file content.`
                    })

                    // Call AI again with new context
                    response = await chatWithAI(messages, context)
                } else {
                    messages.push({ role: "assistant", content: response })
                    messages.push({
                        role: "system",
                        content: `ERROR: Could not read file '${filePath}'. It might not exist or is too large.`
                    })
                    response = await chatWithAI(messages, context)
                }
            }
        }

        return NextResponse.json({ response })
    } catch (error) {
        console.error("Chat API error:", error)
        return NextResponse.json(
            { error: "Failed to process request" },
            { status: 500 }
        )
    }
}
