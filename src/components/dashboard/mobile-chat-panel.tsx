"use client"

import { useState, useRef, useEffect } from "react"
import { Send, MessageCircle, ChevronUp, ChevronDown } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { springs } from "@/lib/animations/springs"
import { useReducedMotion } from "@/lib/animations/hooks"
import { StreamingText } from "@/components/ui/animated-text"
import { BottomSheet } from "@/components/ui/slide-in-panel"

interface Message {
    role: "user" | "assistant"
    content: string
}

interface MobileChatPanelProps {
    isOpen: boolean
    onClose: () => void
    conversationId?: string
    onConversationChange?: (conversationId: string) => void
}

// Animation variants for message bubbles
const messageVariants = {
    user: {
        initial: { opacity: 0, x: 20, scale: 0.9 },
        animate: { opacity: 1, x: 0, scale: 1 },
    },
    assistant: {
        initial: { opacity: 0, x: -20, scale: 0.9 },
        animate: { opacity: 1, x: 0, scale: 1 },
    },
}

// Typing indicator component
function TypingIndicator() {
    const prefersReducedMotion = useReducedMotion()

    if (prefersReducedMotion) {
        return (
            <div className="flex justify-start">
                <div className="bg-[#0a0f1f]/80 border border-[#2c3b5a] rounded-2xl px-5 py-3">
                    <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-neon-cyan rounded-full"></div>
                        <div className="w-2 h-2 bg-neon-cyan rounded-full"></div>
                        <div className="w-2 h-2 bg-neon-cyan rounded-full"></div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <motion.div
            className="flex justify-start"
            initial={{ opacity: 0, x: -20, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={springs.smooth}
        >
            <div className="bg-[#0a0f1f]/80 border border-[#2c3b5a] rounded-2xl px-5 py-3">
                <div className="flex space-x-1">
                    {[0, 1, 2].map((index) => (
                        <motion.div
                            key={index}
                            className="w-2 h-2 bg-neon-cyan rounded-full"
                            animate={{ y: [0, -8, 0] }}
                            transition={{
                                repeat: Infinity,
                                duration: 0.6,
                                delay: index * 0.15,
                                times: [0, 0.5, 1],
                                ease: "easeInOut",
                            }}
                        />
                    ))}
                </div>
            </div>
        </motion.div>
    )
}

export function MobileChatPanel({ isOpen, onClose, conversationId, onConversationChange }: MobileChatPanelProps) {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [streamingWords, setStreamingWords] = useState<string[]>([])
    const [isExpanded, setIsExpanded] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const prefersReducedMotion = useReducedMotion()

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    // Load conversation messages when conversationId changes
    useEffect(() => {
        if (conversationId) {
            loadConversation(conversationId)
        } else {
            setMessages([])
        }
    }, [conversationId])

    const loadConversation = async (id: string) => {
        try {
            const response = await fetch(`/api/conversations/${id}`)
            if (response.ok) {
                const data = await response.json()
                const loadedMessages = data.messages.map((msg: any) => ({
                    role: msg.role,
                    content: msg.content
                }))
                setMessages(loadedMessages)
            }
        } catch (error) {
            console.error('Failed to load conversation:', error)
        }
    }

    const streamResponse = (text: string) => {
        if (prefersReducedMotion) {
            setMessages(prev => [...prev, { role: "assistant", content: text }])
            return
        }

        const words = text.split(/\s+/)
        setStreamingWords([])

        let currentIndex = 0
        const streamInterval = setInterval(() => {
            if (currentIndex < words.length) {
                setStreamingWords(prev => [...prev, words[currentIndex]])
                currentIndex++
            } else {
                clearInterval(streamInterval)
                // Add the complete message to messages after streaming
                setTimeout(() => {
                    setMessages(prev => [...prev, { role: "assistant", content: text }])
                    setStreamingWords([])
                }, 200)
            }
        }, 80) // Adjust timing as needed
    }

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
                    conversationId,
                }),
            })

            const data = await response.json()

            if (data.conversationId && data.conversationId !== conversationId) {
                onConversationChange?.(data.conversationId)
            }

            streamResponse(data.response)
        } catch (error) {
            console.error("Chat error:", error)
            streamResponse("Sorry, I encountered an error. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded)
    }

    const suggestedPrompts = [
        "What emails do I have?",
        "What's on my calendar today?",
        "Summarize my unread emails",
        "What meetings do I have this week?",
    ]

    return (
        <BottomSheet
            isOpen={isOpen}
            onClose={onClose}
            title="Chat with Cortex"
            height={isExpanded ? "90vh" : "60vh"}
        >
            {/* Expand/Collapse Toggle */}
            <div className="flex justify-center mb-4">
                <button
                    onClick={toggleExpanded}
                    className="flex items-center gap-2 px-4 py-2 bg-[#0a0f1f]/50 border border-[#2c3b5a] rounded-lg text-white/80 hover:text-white hover:bg-[#0a0f1f]/70 transition-colors min-h-[44px]"
                >
                    {isExpanded ? (
                        <>
                            <ChevronDown className="w-4 h-4" />
                            Collapse
                        </>
                    ) : (
                        <>
                            <ChevronUp className="w-4 h-4" />
                            Expand
                        </>
                    )}
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 flex items-center justify-center text-center my-4 overflow-y-auto">
                {messages.length === 0 ? (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                        <MessageCircle className="w-12 h-12 text-neon-cyan/50 mb-4" />
                        <p className="text-white/60 mb-6">Ask me anything about your life</p>
                        <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
                            {suggestedPrompts.map((prompt, index) => (
                                <button
                                    key={index}
                                    onClick={() => setInput(prompt)}
                                    className="text-left px-4 py-3 bg-[#0a0f1f]/50 border border-[#2c3b5a] rounded-lg text-white/80 hover:text-white hover:bg-[#0a0f1f]/70 transition-colors min-h-[44px] text-sm"
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="w-full space-y-4">
                        <AnimatePresence mode="popLayout">
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={`${msg.role}-${i}`}
                                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                                    variants={messageVariants[msg.role]}
                                    initial="initial"
                                    animate="animate"
                                    transition={springs.smooth}
                                    layout
                                >
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-5 py-3 shadow-sm ${msg.role === "user"
                                            ? "bg-neon-cyan text-background-dark font-medium shadow-glow-primary"
                                            : "bg-[#0a0f1f]/80 border border-[#2c3b5a] text-slate-200"
                                            }`}
                                    >
                                        {msg.role === "assistant" ? (
                                            <StreamingText
                                                words={msg.content.split(/\s+/)}
                                                isComplete={true}
                                                className="text-sm whitespace-pre-wrap leading-relaxed"
                                            />
                                        ) : (
                                            <div className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {isLoading && streamingWords.length === 0 && <TypingIndicator />}
                        {streamingWords.length > 0 && (
                            <motion.div
                                className="flex justify-start"
                                initial={{ opacity: 0, x: -20, scale: 0.9 }}
                                animate={{ opacity: 1, x: 0, scale: 1 }}
                                transition={springs.smooth}
                            >
                                <div className="max-w-[85%] bg-[#0a0f1f]/80 border border-[#2c3b5a] rounded-2xl px-5 py-3 text-slate-200">
                                    <StreamingText
                                        words={streamingWords}
                                        isComplete={false}
                                        className="text-sm whitespace-pre-wrap leading-relaxed"
                                    />
                                </div>
                            </motion.div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="mt-auto relative">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything..."
                        disabled={isLoading}
                        className="w-full pl-4 pr-12 py-3 bg-[#0a0f1f] border border-[#2c3b5a] rounded-lg focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition-all placeholder:text-slate-400 text-white min-h-[44px]"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md bg-neon-cyan text-white hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </BottomSheet>
    )
}