"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Loader2 } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { springs } from "@/lib/animations/springs"
import { useReducedMotion } from "@/lib/animations/hooks"
import { StreamingText } from "@/components/ui/animated-text"

interface Message {
    role: "user" | "assistant"
    content: string
}

interface Props {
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
                 <div className="bg-card border border-border rounded-2xl px-5 py-3">
                     <div className="flex space-x-1">
                         <div className="w-2 h-2 bg-primary rounded-full"></div>
                         <div className="w-2 h-2 bg-primary rounded-full"></div>
                         <div className="w-2 h-2 bg-primary rounded-full"></div>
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
             <div className="bg-card border border-border rounded-2xl px-5 py-3">
                 <div className="flex space-x-1">
                     {[0, 1, 2].map((index) => (
                         <motion.div
                             key={index}
                             className="w-2 h-2 bg-primary rounded-full"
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

export function ChatPanel({ conversationId, onConversationChange }: Props) {
     const [messages, setMessages] = useState<Message[]>([])
     const [input, setInput] = useState("")
     const [isLoading, setIsLoading] = useState(false)
     const [streamingWords, setStreamingWords] = useState<string[]>([])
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

    const suggestedPrompts = [
        "What emails do I have?",
        "What's on my calendar today?",
        "Summarize my unread emails",
        "What meetings do I have this week?",
    ]

    return (
        <>
            {/* Subtle background */}
            <div className="absolute inset-0 rounded-xl pointer-events-none border border-border/50"></div>

            {/* Messages */}
            <div className="flex-grow flex items-center justify-center text-center my-8 z-10 overflow-y-auto">
                {messages.length === 0 ? (
                    <div className="w-full h-full"></div>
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
                                            ? "bg-primary text-primary-foreground font-medium"
                                            : "bg-card border border-border text-foreground"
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
                                <div className="max-w-[85%] bg-card border border-border rounded-2xl px-5 py-3 text-foreground">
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
            <div className="mt-auto relative z-10">
                <form onSubmit={handleSubmit} className="relative">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything..."
                        disabled={isLoading}
                        className="w-full pl-4 pr-12 py-3 bg-background border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-all placeholder:text-muted-foreground text-foreground"
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </>
    )
}
