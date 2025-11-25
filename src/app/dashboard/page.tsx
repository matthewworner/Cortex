import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { Sparkles, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ChatPanel } from "@/components/dashboard/chat-panel"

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
        { app_type: 'apple_mail', status: hasICloud ? 'connected' : 'disconnected' },
        { app_type: 'apple_calendar', status: hasICloud ? 'connected' : 'disconnected' },
        { app_type: 'bear', status: hasBear ? 'connected' : 'disconnected' },
    ]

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

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-background-light dark:bg-background-dark font-sans text-slate-800 dark:text-slate-300">
            {/* Background Blobs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-neon-cyan/20 dark:bg-neon-cyan/10 rounded-full blur-3xl opacity-50 dark:opacity-30 pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-neon-pink/20 dark:bg-neon-pink/10 rounded-full blur-3xl opacity-50 dark:opacity-30 pointer-events-none"></div>

            {/* Header */}
            <header className="relative z-10 p-6 md:p-8 border-b border-glass-light dark:border-glass-dark">
                <div className="container mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <Sparkles className="text-neon-cyan w-8 h-8 md:w-10 md:h-10" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }} />
                        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-wider text-slate-900 dark:text-white uppercase">
                            Matthew's AI
                        </h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="hidden md:inline text-sm text-slate-600 dark:text-slate-400 font-display">
                            {displayEmail}
                        </span>
                        <form action="/auth/signout" method="post">
                            <button className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-neon-cyan dark:hover:text-neon-cyan transition-colors duration-300">
                                <LogOut className="w-5 h-5" />
                                <span className="hidden md:inline font-medium">Sign Out</span>
                            </button>
                        </form>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="relative z-10 p-6 md:p-8 container mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Stats & Chat */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Stats Grid */}
                        <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {/* Connected Apps */}
                            <div className="glass-effect p-6 rounded-2xl text-center flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform duration-300">
                                <div className="relative">
                                    <p className="font-display text-4xl md:text-5xl font-bold text-neon-cyan" style={{ textShadow: '0 0 10px currentColor' }}>
                                        {connections?.filter(c => c.status === 'connected').length || 0}/6
                                    </p>
                                    <div className="absolute inset-0 bg-neon-cyan/20 blur-lg"></div>
                                </div>
                                <p className="mt-2 text-sm uppercase tracking-widest text-slate-700 dark:text-slate-400 font-display">Apps</p>
                            </div>

                            {/* Unread Emails */}
                            <div className="glass-effect p-6 rounded-2xl text-center flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform duration-300">
                                <div className="relative">
                                    <p className="font-display text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">
                                        {stats.unreadEmails}
                                    </p>
                                </div>
                                <p className="mt-2 text-sm uppercase tracking-widest text-slate-700 dark:text-slate-400 font-display">Emails</p>
                            </div>

                            {/* Events */}
                            <div className="glass-effect p-6 rounded-2xl text-center flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform duration-300">
                                <div className="relative">
                                    <p className="font-display text-4xl md:text-5xl font-bold text-neon-pink" style={{ textShadow: '0 0 10px currentColor' }}>
                                        {stats.todayEvents}
                                    </p>
                                    <div className="absolute inset-0 bg-neon-pink/20 blur-lg"></div>
                                </div>
                                <p className="mt-2 text-sm uppercase tracking-widest text-slate-700 dark:text-slate-400 font-display">Events</p>
                            </div>

                            {/* Todos */}
                            <div className="glass-effect p-6 rounded-2xl text-center flex flex-col items-center justify-center transform hover:-translate-y-1 transition-transform duration-300">
                                <div className="relative">
                                    <p className="font-display text-4xl md:text-5xl font-bold text-slate-900 dark:text-white">
                                        {stats.todoNotes}
                                    </p>
                                </div>
                                <p className="mt-2 text-sm uppercase tracking-widest text-slate-700 dark:text-slate-400 font-display">Todos</p>
                            </div>
                        </section>

                        {/* Chat Area */}
                        <section className="glass-effect rounded-2xl p-1 h-[60vh] min-h-[500px] overflow-hidden flex flex-col">
                            <ChatPanel />
                        </section>
                    </div>

                    {/* Right Column: Suggestions */}
                    <aside className="glass-effect rounded-2xl p-6 md:p-8 lg:h-[calc(60vh+136px)] min-h-[500px]">
                        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-6">Try asking:</h3>
                        <div className="space-y-4">
                            {[
                                "What emails do I have?",
                                "What's on my calendar today?",
                                "Summarize my unread emails",
                                "What meetings do I have this week?"
                            ].map((prompt, i) => (
                                <div
                                    key={i}
                                    className="block p-4 border border-transparent rounded-lg hover:border-neon-cyan/50 bg-background-light/50 dark:bg-surface-dark/50 hover:bg-neon-cyan/10 transition-all duration-300 group cursor-pointer"
                                >
                                    <p className="text-slate-700 dark:text-slate-300 group-hover:text-neon-cyan transition-colors">
                                        {prompt}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    )
}
