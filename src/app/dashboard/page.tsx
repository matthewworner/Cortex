import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { Sparkles, LogOut, Mail, Calendar, CheckSquare, Settings, Brain } from "lucide-react"
import Link from "next/link"
import { DashboardContent } from "@/components/dashboard/dashboard-content"
import { ConnectionsDropdown } from "@/components/dashboard/connections-dropdown"
import { healthParser } from "@/lib/integrations/apple-health-parser"

export default async function DashboardPage() {
    console.log('Dashboard page: Starting render')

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

    console.log('Dashboard page: Created supabase client')

    const { data: { user } } = await supabase.auth.getUser()

    console.log('Dashboard page: Auth user:', user?.id)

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

    const hasICloud = !!(process.env.ICLOUD_EMAIL && process.env.ICLOUD_APP_PASSWORD)
    const hasBear = !!process.env.BEAR_API_TOKEN
    const hasHealth = healthParser.isAvailable()

    // Build connection status
    const connections = [
        { app_type: 'apple_mail', name: 'iCloud Mail', status: hasICloud ? 'connected' : 'disconnected', description: 'Read and summarize' },
        { app_type: 'apple_calendar', name: 'iCloud Calendar', status: hasICloud ? 'connected' : 'disconnected', description: 'Manage schedule' },
        { app_type: 'apple_health', name: 'Apple Health', status: hasHealth ? 'connected' : 'disconnected', description: 'Biometric tracking' },
        { app_type: 'bear', name: 'Bear Notes', status: hasBear ? 'connected' : 'disconnected', description: 'Access notes' },
        { app_type: 'cursor', name: 'Cursor', status: 'connected', description: 'Codebase context' },
        { app_type: 'antigravity', name: 'Antigravity', status: 'connected', description: 'Agent capabilities' },
    ]

    const activeConnections = connections.filter(c => c.status === 'connected').length

    // Gather Health Data
    let healthStats = {
        hrv: null as number | null,
        sleep: null as number | null,
        rhr: null as number | null,
        lastSync: undefined as Date | undefined
    }

    // Load health stats from pre-built cache (instant)
    // Run `npm run health:cache` to refresh from the 600MB XML
    if (hasHealth) {
        try {
            const { getCachedHealthStats } = await import('@/lib/integrations/health-cache')
            const cached = getCachedHealthStats()
            healthStats.hrv = cached.hrv
            healthStats.sleep = cached.sleep
            healthStats.rhr = cached.rhr
            healthStats.lastSync = cached.lastSync
            if (cached.fromCache) {
                console.log('Dashboard page: Loaded health stats from cache')
            }
        } catch (error) {
            console.error('Error loading health cache:', error)
        }
    }

    // Fetch real stats from integrations
    let stats = {
        unreadEmails: 0,
        todayEvents: 0,
        todoNotes: 0
    }

    console.log('Dashboard page: Initializing stats (fast mode)')

    // TEMPORARY: Disabled for performance
    /*
    if (hasICloud) {
        console.log('Dashboard page: Fetching iCloud stats')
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
            console.log('Dashboard page: iCloud stats fetched', stats)
        } catch (error) {
            console.error('Error fetching stats:', error)
        }
    }

    if (hasBear) {
        console.log('Dashboard page: Fetching Bear stats')
        try {
            const { getBearIntegration } = await import('@/lib/integrations/bear')
            const bear = getBearIntegration(process.env.BEAR_API_TOKEN!)
            const todoNotes = await bear.getTodoNotes().catch(() => [])
            stats.todoNotes = todoNotes.length
            console.log('Dashboard page: Bear stats fetched', stats.todoNotes)
        } catch (error) {
            console.error('Error fetching Bear stats:', error)
        }
    }
    */

    // Generate real nudges from data
    let nudges: any[] = []
    /*
    console.log('Dashboard page: Generating nudges')
    try {
        const { generateNudges } = await import('@/lib/integrations/nudges')
        nudges = await generateNudges()
        console.log('Dashboard page: Nudges generated', nudges.length)
    } catch (error) {
        console.error('Error generating nudges:', error)
    }
    */

    console.log('Dashboard page: Render complete')

    return (
        <div className="min-h-screen flex flex-col p-4 sm:p-6 lg:p-8 bg-[#0a0f1f] text-slate-300 relative">
            {/* Background gradient blobs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-neon-cyan/10 rounded-full blur-3xl opacity-30 pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-neon-pink/10 rounded-full blur-3xl opacity-30 pointer-events-none"></div>

            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 relative z-10">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Sparkles className="text-neon-cyan w-8 h-8" style={{ filter: 'drop-shadow(0 0 8px currentColor)' }} />
                    <h1 className="font-display text-2xl font-bold text-white tracking-wider">AI Engine</h1>
                </div>
                <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
                    {/* Cortex Button */}
                    <Link
                        href="/cortex"
                        className="group flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/40 hover:border-neon-cyan/60 transition-all hover:shadow-glow-primary whitespace-nowrap"
                    >
                        <Brain className="w-5 h-5 text-neon-cyan group-hover:animate-pulse" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                        <span className="hidden sm:inline font-medium bg-clip-text text-transparent bg-gradient-to-r from-neon-cyan to-neon-purple">
                            The Cortex
                        </span>
                    </Link>

                    {/* Timeline Button */}
                    <Link
                        href="/timeline"
                        className="group flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-neon-pink/20 to-neon-cyan/20 border border-neon-pink/40 hover:border-neon-pink/60 transition-all hover:shadow-glow-secondary whitespace-nowrap"
                    >
                        <Calendar className="w-5 h-5 text-neon-pink group-hover:animate-pulse" style={{ filter: 'drop-shadow(0 0 6px currentColor)' }} />
                        <span className="hidden sm:inline font-medium bg-clip-text text-transparent bg-gradient-to-r from-neon-pink to-neon-cyan">
                            Timeline
                        </span>
                    </Link>

                    {/* Settings */}
                    <Link
                        href="/dashboard/settings"
                        className="flex items-center gap-2 text-slate-400 hover:text-neon-cyan transition-colors"
                    >
                        <Settings className="w-5 h-5" />
                        <span className="hidden sm:inline">Settings</span>
                    </Link>

                    {/* System Status & Connections */}
                    <ConnectionsDropdown connections={connections} activeCount={activeConnections} />

                    {/* Sign Out */}
                    <form action="/auth/signout" method="post">
                        <button className="flex items-center gap-2 text-slate-400 hover:text-neon-cyan transition-colors">
                            <LogOut className="w-5 h-5" />
                            <span className="hidden sm:inline">Sign Out</span>
                        </button>
                    </form>
                </div>
            </header>

            <DashboardContent
                connections={connections}
                activeConnections={activeConnections}
                stats={stats}
                healthStats={healthStats}
            />
        </div>
    )
}
