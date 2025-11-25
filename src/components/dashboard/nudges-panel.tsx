"use client"

import { Bell, AlertTriangle, Users, Calendar } from "lucide-react"

export function NudgesPanel() {
    const nudges = [
        {
            id: 1,
            type: 'urgent',
            icon: AlertTriangle,
            iconColor: 'text-yellow-400',
            title: 'Urgent: Project Deadline Approaching',
            description: 'Project Phoenix final report is due tomorrow. Do you want me to draft an outline based on your recent notes?',
            actions: [
                { label: 'Draft Outline', primary: true },
                { label: 'Dismiss', primary: false }
            ],
            hasIndicator: true
        },
        {
            id: 2,
            type: 'followup',
            icon: Users,
            iconColor: 'text-neon-cyan',
            title: 'Follow up with Sarah Connor',
            description: 'You received an email from Sarah 3 days ago regarding the T-800 series specs. Suggest drafting a reply?',
            actions: [
                { label: 'Draft Reply', primary: true },
                { label: 'Mark as Done', primary: false }
            ],
            hasIndicator: false
        },
        {
            id: 3,
            type: 'conflict',
            icon: Calendar,
            iconColor: 'text-pink-400',
            title: 'Scheduling Conflict Detected',
            description: 'Your \'Design Sync\' and \'Dentist Appointment\' events overlap. I can try to reschedule the sync meeting.',
            actions: [
                { label: 'Reschedule', primary: true },
                { label: 'Ignore', primary: false }
            ],
            hasIndicator: false
        }
    ]

    return (
        <div className="lg:col-span-1 flex flex-col bg-[#10182c]/50 border border-[#2c3b5a] rounded-xl backdrop-blur-sm shadow-lg overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-[#2c3b5a]">
                <Bell className="text-neon-cyan w-5 h-5" />
                <h3 className="font-display text-lg font-bold text-white">Nudges & Alerts</h3>
                <div className="relative flex h-3 w-3 ml-auto">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500 border-2 border-[#10182c]"></span>
                </div>
            </div>

            {/* Nudges List */}
            <div className="p-4 flex-grow space-y-4 overflow-y-auto">
                {nudges.map((nudge) => {
                    const Icon = nudge.icon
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
