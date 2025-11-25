import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { Sparkles, LogOut, Mail, Calendar, CheckSquare, Settings } from "lucide-react"
import { ChatPanel } from "@/components/dashboard/chat-panel"
import { NudgesPanel } from "@/components/dashboard/nudges-panel"

export default async function DashboardPage() {
    // Get authenticated user
    const cookieStore = await cookies()
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const { data: { user } } = await supabase.auth.getUser()

    // Get user profile (may not exist yet)
    const { data: userData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user?.id)
        .single()

    // Fallback to auth user if profile doesn't exist
    const emailUsername = user?.email?.split('@')[0] || ''
    const capitalizedName = emailUsername.split('.').map(part =>
        part.charAt(0).toUpperCase() + part.slice(1)
    ).join(' ')
    const displayName = userData?.full_name || capitalizedName || 'there'
    const displayEmail = userData?.email || user?.email

    // Check which integrations are configured
    const hasICloud = !!(process.env.ICLOUD_EMAIL && process.env.ICLOUD_APP_PASSWORD)
    const hasBear = !!process.env.BEAR_API_TOKEN

    // Build connection status
    const connections = [
        { app_type: 'apple_mail', name: 'iCloud Mail', status: hasICloud ? 'connected' : 'disconnected', description: 'Read and summarize' },
        { app_type: 'apple_calendar', name: 'iCloud Calendar', status: hasICloud ? 'connected' : 'disconnected', description: 'Manage schedule' },
        { app_type: 'bear', name: 'Bear Notes', status: hasBear ? 'connected' : 'disconnected', description: 'Access notes' },
        { app_type: 'cursor', name: 'Cursor', status: 'connected', description: 'Codebase context' },
        { app_type: 'antigravity', name: 'Antigravity', status: 'connected', description: 'Agent capabilities' },
    ]

    const activeConnections = connections.filter(c => c.status === 'connected').length

    // Fetch real stats from integrations
    let stats = {
        unreadEmails: 0,
        todayEvents: 0,
        todoNotes: 0
    }

    if (hasICloud) {
        try {
            const { getICloudMail } = await import('@/lib/integrations/icloud-mail')
            const { getICloudCalendar } = await import('@/lib/integrations/icloud-calendar')

            const mail = getICloudMail()
            const calendar = getICloudCalendar()

            const [mailStats, todayEvents] = await Promise.all([
                mail.getStats().catch(() => ({ total: 0, unread: 0 })),
                calendar.getTodayEvents().catch(() => [])
            ])

            stats.unreadEmails = mailStats.unread
            stats.todayEvents = todayEvents.length
        } catch (error) {
            console.error('Error fetching stats:', error)
        }
    }

    if (hasBear) {
        try {
            const { getBearIntegration } = await import('@/lib/integrations/bear')
            const bear = getBearIntegration(process.env.BEAR_API_TOKEN!)
            const todoNotes = await bear.getTodoNotes().catch(() => [])
            stats.todoNotes = todoNotes.length
        } catch (error) {
            console.error('Error fetching Bear stats:', error)
        }
    }

    // Generate real nudges from data
    let nudges: any[] = []
    try {
        const { generateNudges } = await import('@/lib/integrations/nudges')
        nudges = await generateNudges()
    } catch (error) {
        console.error('Error generating nudges:', error)
    }

    return (
        <div className="min-h-screen flex flex-col p-4 sm:p-6 lg:p-8 bg-[#0a0f1f] text-slate-300 relative">
            {/* Background gradient blobs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-neon-cyan/10 rounded-full blur-3xl opacity-30 pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-neon-pink/10 rounded-full blur-3xl opacity-30 pointer-events-none"></div>

            {/* Header */}
            <header className="flex justify-between items-center mb-6 relative z-10">
                <div className="flex items-center gap-3">
                    <Sparkles className="text-neon-cyan w-8 h-8" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }} />
                    <h1 className="font-display text-2xl font-bold text-white tracking-wider">AI Engine</h1>
                </div>
                <div className="flex items-center gap-4">
                    {/* System Status & Connections */}
                    <div className="relative group">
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
                            <button className="flex items-center gap-2 text-slate-400 hover:text-neon-cyan transition-colors" title="Neural Connections">
                                <Settings className="text-neon-cyan w-5 h-5" />
                                <span className="text-sm font-medium text-slate-300 hidden sm:inline">{activeConnections}/5 Active</span>
                            </button>
                        </div>
                        {/* Connections Dropdown */}
                        <div className="absolute top-full right-0 mt-2 w-80 lg:w-96 bg-[#10182c]/95 backdrop-blur-xl border border-[#2c3b5a] rounded-xl p-4 shadow-2xl shadow-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none group-hover:pointer-events-auto z-50">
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
                    {/* Sign Out */}
                    <form action="/auth/signout" method="post">
                        <button className="flex items-center gap-2 text-slate-400 hover:text-neon-cyan transition-colors">
                            <LogOut className="w-5 h-5" />
                            <span className="hidden sm:inline">Sign Out</span>
                        </button>
                    </form>
                </div>
            </header>

            {/* Navigation Tabs */}
            <nav className="mb-8 relative z-10">
                <ul className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-4">
                    <li>
                        <a className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10182c]/50 hover:bg-[#10182c] transition-colors border border-[#2c3b5a]" href="#">
                            <Settings className="w-4 h-4" />
                            <span>Connections</span>
                        </a>
                    </li>
                    <li>
                        <a className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10182c]/50 hover:bg-[#10182c] transition-colors border border-[#2c3b5a]" href="#">
                            <Mail className="w-4 h-4" />
                            <span>Emails</span>
                            <span className="ml-1 text-xs font-bold bg-[#2c3b5a] text-slate-300 px-2 py-0.5 rounded-full">{stats.unreadEmails}</span>
                        </a>
                    </li>
                    <li>
                        <a className="relative flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-cyan/10 text-neon-cyan font-medium border border-neon-cyan/30 shadow-glow-primary" href="#">
                            <Calendar className="w-4 h-4" />
                            <span className="font-bold">Events</span>
                            <span className="ml-1 text-xs font-bold text-white bg-gradient-to-r from-pink-500 to-fuchsia-500 px-2 py-0.5 rounded-full shadow-glow-pink">{stats.todayEvents}</span>
                        </a>
                    </li>
                    <li>
                        <a className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10182c]/50 hover:bg-[#10182c] transition-colors border border-[#2c3b5a]" href="#">
                            <CheckSquare className="w-4 h-4" />
                            <span>Todos</span>
                            <span className="ml-1 text-xs font-bold bg-[#2c3b5a] text-slate-300 px-2 py-0.5 rounded-full">{stats.todoNotes}</span>
                        </a>
                    </li>
                </ul>
            </nav>

            {/* Main Content */}
            <main className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-10">
                {/* Chat Area */}
                <div className="lg:col-span-2 flex flex-col bg-[#10182c] border border-[#2c3b5a] rounded-xl p-6 relative shadow-lg overflow-hidden">
                    <ChatPanel />
                </div>

                {/* Nudges & Alerts */}
                <NudgesPanel nudges={nudges} />
            </main>
        </div>
    )
}
