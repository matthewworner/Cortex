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
        <>
            {/* Background grid effect */}
            <div className="absolute inset-0 bg-grid-slate-700/[0.05] bg-[bottom_1px_center]" style={{ maskImage: 'linear-gradient(to bottom, transparent, black)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black)' }}></div>
            <div className="absolute inset-0 rounded-xl pointer-events-none border border-black/5"></div>

            {/* Header */}
            <div className="z-10 flex justify-between items-start mb-4">
                <div>
                    <h2 className="font-display text-2xl font-bold text-white">AI Engine</h2>
                    <p className="text-slate-400 mt-1">Ask me about your emails, calendar, and notes.</p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-grow flex items-center justify-center text-center my-8 z-10 overflow-y-auto">
                {messages.length === 0 ? (
                    <p className="text-slate-400">Ready to help! Ask me anything...</p>
                ) : (
                    <div className="w-full space-y-4">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                                <div
                                    className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${msg.role === "user"
                                            ? "bg-neon-cyan text-background-dark font-medium shadow-glow-primary"
                                            : "bg-[#0a0f1f]/80 border border-[#2c3b5a] text-slate-200"
                                        }`}
                                >
                                    <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-[#0a0f1f]/80 border border-[#2c3b5a] rounded-2xl px-5 py-3">
                                    <Loader2 className="w-5 h-5 animate-spin text-neon-cyan" />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="mt-auto relative z-10">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="AI Engine - Ask me about your emails, calendar, and notes."
                        disabled={isLoading}
                        className="w-full pl-4 pr-12 py-3 bg-[#0a0f1f] border border-[#2c3b5a] rounded-lg focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition-all placeholder:text-slate-400 text-white"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md bg-neon-cyan text-white hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </>
    )
}
