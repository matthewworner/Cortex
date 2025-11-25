"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Loader2 } from "lucide-react"

interface Message {
    role: "user" | "assistant"
    content: string
}

export function ChatPanel() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        const userMessage = input.trim()
        setInput("")
        setMessages(prev => [...prev, { role: "user", content: userMessage }])
        setIsLoading(true)

        try {
            const response = await fetch("/api/ai/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMessage,
                    history: messages,
                }),
            })

            const data = await response.json()
            setMessages(prev => [...prev, { role: "assistant", content: data.response }])
        } catch (error) {
            console.error("Chat error:", error)
            setMessages(prev => [
                ...prev,
                { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
            ])
        } finally {
            setIsLoading(false)
        }
    }

    const suggestedPrompts = [
        "What emails do I have?",
        "What's on my calendar today?",
        "Summarize my unread emails",
        "What meetings do I have this week?",
    ]

    return (
        <div className="flex flex-col h-full relative">
            {/* Chat Header */}
            <div className="flex-shrink-0 p-6 pb-2">
                <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">AI Assistant</h2>
                <p className="text-slate-600 dark:text-slate-400">Ask me about your emails, calendar, and notes.</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400 italic">
                        Ready to help! Ask me anything...
                    </div>
                ) : (
                    <>
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${msg.role === "user"
                                        ? "bg-neon-cyan text-background-dark font-medium shadow-glow-primary"
                                        : "bg-background-light/80 dark:bg-surface-dark/80 border border-glass-light dark:border-glass-dark text-slate-800 dark:text-slate-200"
                                        }`}
                                >
                                    <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-background-light/80 dark:bg-surface-dark/80 border border-glass-light dark:border-glass-dark rounded-2xl px-5 py-3">
                                    <Loader2 className="w-5 h-5 animate-spin text-neon-cyan" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input Area */}
            <div className="flex-shrink-0 p-6 pt-2">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything..."
                        disabled={isLoading}
                        className="w-full bg-background-light/70 dark:bg-background-dark/70 border-2 border-glass-light dark:border-glass-dark rounded-xl py-3 pl-4 pr-14 focus:outline-none focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition-all duration-300 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-neon-cyan rounded-lg flex items-center justify-center text-background-dark hover:shadow-glow-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    )
}
