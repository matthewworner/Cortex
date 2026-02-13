'use client'

import { useState, useEffect } from 'react'
import { MessageSquare, Search, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Conversation {
    id: string
    title: string
    created_at: string
    updated_at: string
}

interface Props {
    currentConversationId?: string
    onConversationSelect: (conversationId: string) => void
    onNewConversation: () => void
}

export function ConversationList({
    currentConversationId,
    onConversationSelect,
    onNewConversation
}: Props) {
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [searchTerm, setSearchTerm] = useState('')
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        loadConversations()
    }, [])

    const loadConversations = async () => {
        try {
            const response = await fetch('/api/conversations')
            if (response.ok) {
                const data = await response.json()
                setConversations(data.conversations)
            }
        } catch (error) {
            console.error('Failed to load conversations:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const createNewConversation = async () => {
        try {
            const response = await fetch('/api/conversations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: 'New Conversation' })
            })

            if (response.ok) {
                const data = await response.json()
                setConversations(prev => [data.conversation, ...prev])
                onNewConversation()
            }
        } catch (error) {
            console.error('Failed to create conversation:', error)
        }
    }

    const deleteConversation = async (conversationId: string, e: React.MouseEvent) => {
        e.stopPropagation()

        if (!confirm('Are you sure you want to delete this conversation?')) {
            return
        }

        try {
            const response = await fetch(`/api/conversations/${conversationId}`, {
                method: 'DELETE'
            })

            if (response.ok) {
                setConversations(prev => prev.filter(c => c.id !== conversationId))
            }
        } catch (error) {
            console.error('Failed to delete conversation:', error)
        }
    }

    const filteredConversations = conversations.filter(conversation =>
        conversation.title.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (isLoading) {
        return (
            <div className="space-y-4">
                <div className="h-10 bg-slate-800/30 rounded-lg animate-pulse"></div>
                <div className="space-y-2">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-16 bg-slate-800/30 rounded-lg animate-pulse"></div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Conversations</h2>
                <Button
                    onClick={createNewConversation}
                    size="sm"
                    className="bg-neon-purple hover:bg-neon-purple/80"
                >
                    <Plus className="w-4 h-4" />
                </Button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                    placeholder="Search conversations..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-slate-800/50 border-slate-700"
                />
            </div>

            {/* Conversation List */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto custom-scrollbar">
                {filteredConversations.length === 0 ? (
                    <div className="text-center py-8 text-slate-400">
                        <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No conversations found</p>
                        {searchTerm && (
                            <p className="text-sm mt-2">Try adjusting your search</p>
                        )}
                    </div>
                ) : (
                    filteredConversations.map((conversation) => (
                        <div
                            key={conversation.id}
                            onClick={() => onConversationSelect(conversation.id)}
                            className={`group p-3 rounded-lg border cursor-pointer transition-all ${
                                currentConversationId === conversation.id
                                    ? 'bg-neon-purple/20 border-neon-purple/50'
                                    : 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-700/50'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-medium text-white truncate">
                                        {conversation.title}
                                    </h3>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {new Date(conversation.updated_at).toLocaleDateString()}
                                    </p>
                                </div>
                                <Button
                                    onClick={(e) => deleteConversation(conversation.id, e)}
                                    size="sm"
                                    variant="ghost"
                                    className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-400"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}