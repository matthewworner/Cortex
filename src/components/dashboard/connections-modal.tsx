"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Settings, CheckCircle2, XCircle, ExternalLink } from "lucide-react"

interface AppConnection {
    id: string
    name: string
    type: string
    status: 'connected' | 'disconnected'
    description: string
    icon?: any
}

export function ConnectionsModal({
    initialConnections
}: {
    initialConnections: { app_type: string, status: string }[]
}) {
    const [isOpen, setIsOpen] = useState(false)

    // Merge initial status with static app definitions
    const apps: AppConnection[] = [
        {
            id: "icloud-mail",
            name: "iCloud Mail",
            type: "apple_mail",
            status: initialConnections.find(c => c.app_type === 'apple_mail')?.status as any || 'disconnected',
            description: "Read and summarize your emails"
        },
        {
            id: "icloud-calendar",
            name: "iCloud Calendar",
            type: "apple_calendar",
            status: initialConnections.find(c => c.app_type === 'apple_calendar')?.status as any || 'disconnected',
            description: "Manage your schedule and events"
        },
        {
            id: "bear",
            name: "Bear Notes",
            type: "bear",
            status: initialConnections.find(c => c.app_type === 'bear')?.status as any || 'disconnected',
            description: "Access your notes and todos"
        },
        {
            id: "cursor",
            name: "Cursor",
            type: "cursor",
            status: "connected", // Always connected as we are in it
            description: "Codebase context and editing"
        },
        {
            id: "antigravity",
            name: "Antigravity",
            type: "antigravity",
            status: "connected", // Always connected as it is the agent
            description: "Autonomous agent capabilities"
        }
    ]

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <button className="w-full glass-effect p-4 rounded-2xl text-center flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform duration-300 group cursor-pointer">
                    <div className="relative mb-2">
                        <Settings className="w-8 h-8 text-neon-cyan group-hover:animate-spin-slow" />
                        <div className="absolute inset-0 bg-neon-cyan/20 blur-lg"></div>
                    </div>
                    <p className="text-sm uppercase tracking-widest text-slate-400 font-display group-hover:text-white transition-colors">
                        Connections
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                        {apps.filter(a => a.status === 'connected').length} Active
                    </p>
                </button>
            </DialogTrigger>
            <DialogContent className="bg-[#0A192F]/95 border-glass-dark text-slate-300 backdrop-blur-xl max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-display font-bold text-white mb-2">
                        Neural Connections
                    </DialogTitle>
                    <p className="text-slate-400">
                        Manage the data sources and capabilities connected to your AI.
                    </p>
                </DialogHeader>

                <div className="grid gap-4 mt-4">
                    {apps.map((app) => (
                        <div
                            key={app.id}
                            className="flex items-center justify-between p-4 rounded-xl border border-glass-dark bg-white/5 hover:bg-white/10 transition-colors"
                        >
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${app.status === 'connected'
                                        ? 'bg-neon-cyan/20 text-neon-cyan'
                                        : 'bg-slate-800 text-slate-500'
                                    }`}>
                                    {app.status === 'connected' ? (
                                        <CheckCircle2 className="w-6 h-6" />
                                    ) : (
                                        <XCircle className="w-6 h-6" />
                                    )}
                                </div>
                                <div>
                                    <h3 className="font-bold text-white">{app.name}</h3>
                                    <p className="text-sm text-slate-400">{app.description}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-medium px-2 py-1 rounded-full ${app.status === 'connected'
                                        ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/20'
                                        : 'bg-slate-800 text-slate-500 border border-slate-700'
                                    }`}>
                                    {app.status === 'connected' ? 'ACTIVE' : 'OFFLINE'}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}
