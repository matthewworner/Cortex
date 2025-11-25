"use client"

import { Settings, CheckSquare, LogOut } from "lucide-react"
import { useState } from "react"

interface Connection {
    app_type: string
    name: string
    status: string
    description: string
}

export function ConnectionsDropdown({
    connections,
    activeCount
}: {
    connections: Connection[]
    activeCount: number
}) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div
            className="relative"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <div className="flex items-center gap-3 border border-[#2c3b5a] bg-[#10182c]/30 backdrop-blur-sm px-3 py-2 rounded-lg shadow-md">
                {/* System Status */}
                <div className="flex items-center gap-2" title="System Status: Operational">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    <span className="text-sm font-medium text-slate-300 hidden sm:inline">System OK</span>
                </div>
                <div className="h-4 w-px bg-[#2c3b5a]"></div>
                {/* Connections */}
                <button
                    className="flex items-center gap-2 text-slate-400 hover:text-neon-cyan transition-colors"
                    title="Neural Connections"
                >
                    <Settings className="text-neon-cyan w-5 h-5" />
                    <span className="text-sm font-medium text-slate-300 hidden sm:inline">{activeCount}/5 Active</span>
                </button>
            </div>

            {/* Connections Dropdown */}
            <div
                className={`absolute top-full right-0 mt-2 w-80 lg:w-96 bg-[#10182c]/95 backdrop-blur-xl border border-[#2c3b5a] rounded-xl p-4 shadow-2xl shadow-black/30 transition-all duration-300 z-50 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                    }`}
            >
                <h3 className="font-display text-lg font-bold text-white mb-1">Neural Connections</h3>
                <p className="text-slate-400 text-sm mb-4">Manage the data sources and capabilities.</p>
                <div className="space-y-3">
                    {connections.map((conn) => (
                        <div key={conn.app_type} className="flex items-center p-3 bg-[#0a0f1f]/70 border border-[#2c3b5a] rounded-lg">
                            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mr-3 ${conn.status === 'connected' ? 'bg-green-900/50' : 'bg-gray-700/50'
                                }`}>
                                {conn.status === 'connected' ? (
                                    <CheckSquare className="text-green-500 w-4 h-4" />
                                ) : (
                                    <span className="text-gray-400 text-lg">×</span>
                                )}
                            </div>
                            <div className="flex-grow">
                                <p className="font-medium text-white text-sm">{conn.name}</p>
                                <p className="text-xs text-slate-400">{conn.description}</p>
                            </div>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${conn.status === 'connected'
                                    ? 'text-neon-cyan bg-neon-cyan/20'
                                    : 'text-slate-400 bg-[#2c3b5a]'
                                }`}>
                                {conn.status === 'connected' ? 'ACTIVE' : 'OFFLINE'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
