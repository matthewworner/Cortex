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

        // Gather context from connected apps (emails, calendar, notes)
        const { buildContext } = await import("@/lib/ai/context-builder")
        const context = await buildContext("user-id") // TODO: Get real user ID from auth

        console.log("📧 Context built for AI:", context.substring(0, 200) + "...")

        // Get response from AI
        const response = await chatWithAI(messages, context)

        return NextResponse.json({ response })
    } catch (error) {
        console.error("Chat API error:", error)
        return NextResponse.json(
            { error: "Failed to process request" },
            { status: 500 }
        )
    }
}
