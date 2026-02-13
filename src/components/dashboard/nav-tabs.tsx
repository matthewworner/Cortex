"use client"

import { Mail, Calendar, CheckSquare, Settings } from "lucide-react"
import { useState } from "react"

interface NavTabsProps {
    emailCount: number
    eventCount: number
    todoCount: number
}

export function NavTabs({ emailCount, eventCount, todoCount }: NavTabsProps) {
    const [activeTab, setActiveTab] = useState<'connections' | 'emails' | 'events' | 'todos'>('events')

    const tabs = [
        {
            id: 'connections' as const,
            label: 'Connections',
            icon: Settings,
            count: null,
            active: false
        },
        {
            id: 'emails' as const,
            label: 'Emails',
            icon: Mail,
            count: emailCount,
            active: false
        },
        {
            id: 'events' as const,
            label: 'Events',
            icon: Calendar,
            count: eventCount,
            active: true // Default active
        },
        {
            id: 'todos' as const,
            label: 'Todos',
            icon: CheckSquare,
            count: todoCount,
            active: false
        }
    ]

    return (
        <nav className="mb-8 relative z-10">
            <ul className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4">
                {tabs.map((tab) => {
                    const Icon = tab.icon
                    const isActive = activeTab === tab.id

                    return (
                        <li key={tab.id}>
                            <button
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all border ${isActive
                                        ? 'bg-primary/10 text-primary font-medium border-primary/30'
                                        : 'bg-secondary/50 hover:bg-secondary border-border text-muted-foreground'
                                    }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'text-primary' : ''}`} />
                                <span className={isActive ? 'font-medium text-foreground' : ''}>
                                    {tab.label}
                                </span>
                                {tab.count !== null && (
                                    <span className={`ml-1 text-xs font-bold px-2 py-0.5 rounded-full ${isActive
                                            ? 'text-primary-foreground bg-primary'
                                            : 'bg-muted text-muted-foreground'
                                        }`}>
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
