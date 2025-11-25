"use client"

import { Bell, AlertTriangle, Users, Calendar } from "lucide-react"

interface Nudge {
    id: string
    type: 'urgent' | 'followup' | 'conflict' | 'reminder' | 'suggestion'
    icon: string
    iconColor: string
    title: string
    description: string
    actions: Array<{ label: string; primary: boolean; action?: string }>
    hasIndicator: boolean
    priority: number
}

export function NudgesPanel({ nudges: realNudges }: { nudges: Nudge[] }) {
    // Icon mapping
    const iconMap: Record<string, any> = {
        'AlertTriangle': AlertTriangle,
        'Users': Users,
        'Calendar': Calendar,
        'Bell': Bell
    }

    // Use real nudges if available, otherwise show demo data
    const nudges = realNudges.length > 0 ? realNudges : [
        {
            id: 'demo-1',
            type: 'suggestion' as const,
            icon: 'Bell',
            iconColor: 'text-neon-cyan',
            title: 'No active nudges',
            description: 'Your AI assistant will notify you here when it finds important items that need your attention.',
            actions: [],
            hasIndicator: false,
            priority: 10
        }
    ]

    return (
        <div className="lg:col-span-1 flex flex-col bg-[#10182c]/50 border border-[#2c3b5a] rounded-xl backdrop-blur-sm shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-[#2c3b5a]">
                <Bell className="text-neon-cyan w-5 h-5" />
                <h3 className="font-display text-lg font-bold text-white">Nudges & Alerts</h3>
                {realNudges.length > 0 && (
                    <div className="relative flex h-3 w-3 ml-auto">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500 border-2 border-[#10182c]"></span>
                    </div>
                )}
            </div>

            {/* Nudges List */}
            <div className="p-4 flex-grow space-y-4 overflow-y-auto">
                {nudges.map((nudge) => {
                    const Icon = iconMap[nudge.icon] || Bell
                    return (
                        <div
                            key={nudge.id}
                            className="relative p-4 rounded-lg bg-[#0a0f1f]/80 border border-[#2c3b5a] hover:border-neon-cyan/50 transition-colors"
                        >
                            <div className="flex items-start gap-4">
                                <Icon className={`${nudge.iconColor} w-5 h-5 mt-1 flex-shrink-0`} />
                                <div className="flex-1">
                                    <p className="font-medium text-white text-sm">{nudge.title}</p>
                                    <p className="text-xs text-slate-400 mt-1">{nudge.description}</p>
                                </div>
                            </div>
                            {nudge.actions.length > 0 && (
                                <div className="mt-3 flex gap-2">
                                    {nudge.actions.map((action, idx) => (
                                        <button
                                            key={idx}
                                            className={`text-xs font-semibold px-3 py-1 rounded-md transition-colors ${action.primary
                                                    ? 'bg-neon-cyan/20 text-neon-cyan hover:bg-neon-cyan/30'
                                                    : 'bg-[#2c3b5a]/50 text-slate-400 hover:bg-[#2c3b5a]'
                                                }`}
                                        >
                                            {action.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {nudge.hasIndicator && (
                                <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-yellow-400 shadow-glow-yellow"></div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
