import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import Link from "next/link"
import { Sparkles, Mail, Calendar, FileText, Compass, Chrome, Plus, MessageSquare, Settings, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StartConversationButton } from "@/components/dashboard/start-conversation-button"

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

    // Fetch conversations
    const { data: conversations } = await supabase
        .from('conversations')
        .select('*')
        .eq('user_id', user?.id)
        .order('updated_at', { ascending: false })
        .limit(5)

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

    const apps = [
        { name: "Apple Mail", icon: Mail, type: "apple_mail", color: "from-everforest-blue to-everforest-aqua" },
        { name: "Apple Calendar", icon: Calendar, type: "apple_calendar", color: "from-everforest-red to-everforest-orange" },
        { name: "iCloud Drive", icon: FileText, type: "icloud_drive", color: "from-everforest-purple to-everforest-red" },
        { name: "Bear Notes", icon: FileText, type: "bear", color: "from-everforest-orange to-everforest-yellow" },
        { name: "Safari", icon: Compass, type: "safari", color: "from-everforest-blue to-everforest-aqua" },
        { name: "Chrome", icon: Chrome, type: "chrome", color: "from-everforest-green to-everforest-aqua" },
    ]

    const isConnected = (type: string) =>
        connections?.some(c => c.app_type === type && c.status === "connected")

    return (
        <div className="min-h-screen bg-background">
            {/* Navigation */}
            <nav className="glass-panel border-b border-border">
                <div className="container mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Sparkles className="w-6 h-6 text-primary" />
                            <span className="text-xl font-bold">Matthew's AI</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">
                                {displayEmail}
                            </span>
                            <form action="/auth/signout" method="post">
                                <Button variant="ghost" size="sm" type="submit">
                                    <LogOut className="w-4 h-4 mr-2" />
                                    Sign Out
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="container mx-auto px-6 py-8">
                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Welcome Section */}
                        <div className="glass-panel p-6 rounded-2xl">
                            <h1 className="text-3xl font-bold mb-2">
                                Welcome back, {displayName.split(" ")[0]}! 👋
                            </h1>
                            <p className="text-muted-foreground mb-4">
                                Press <kbd className="px-2 py-1 bg-white/10 rounded">Escape</kbd> anywhere to start chatting with your AI assistant
                            </p>
                            <StartConversationButton />
                        </div>

                        {/* App Connections */}
                        <div className="glass-panel p-6 rounded-2xl">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-semibold">Connected Apps</h2>
                                <Button variant="ghost" size="sm">
                                    <Settings className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4">
                                {apps.map((app) => {
                                    const connected = isConnected(app.type)
                                    const Icon = app.icon
                                    return (
                                        <div
                                            key={app.type}
                                            className="glass-panel p-4 rounded-xl border border-border hover:border-accent transition-colors"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-lg bg-gradient-to-r ${app.color}`}>
                                                        <Icon className="w-5 h-5 text-white" />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium">{app.name}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {connected ? "Connected" : "Not connected"}
                                                        </div>
                                                    </div>
                                                </div>
                                                {!connected && (
                                                    <Button variant="ghost" size="sm">
                                                        <Plus className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Recent Conversations */}
                        <div className="glass-panel p-6 rounded-2xl">
                            <h2 className="text-xl font-semibold mb-4">Recent Chats</h2>
                            {conversations && conversations.length > 0 ? (
                                <div className="space-y-2">
                                    {conversations.map((conv) => (
                                        <Link
                                            key={conv.id}
                                            href={`/dashboard/chat/${conv.id}`}
                                            className="block p-3 rounded-lg hover:bg-white/5 transition-colors"
                                        >
                                            <div className="font-medium truncate">
                                                {conv.title || "Untitled conversation"}
                                            </div>
                                            <div className="text-xs text-muted-foreground">
                                                {new Date(conv.updated_at).toLocaleDateString()}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    No conversations yet. Press Escape to start chatting!
                                </p>
                            )}
                        </div>

                        {/* Quick Stats */}
                        <div className="glass-panel p-6 rounded-2xl">
                            <h2 className="text-xl font-semibold mb-4">Quick Stats</h2>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Connected Apps</span>
                                    <span className="font-semibold">{connections?.filter(c => c.status === 'connected').length || 0}/6</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Unread Emails</span>
                                    <span className="font-semibold">{stats.unreadEmails}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Events Today</span>
                                    <span className="font-semibold">{stats.todayEvents}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Todo Notes</span>
                                    <span className="font-semibold">{stats.todoNotes}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Conversations</span>
                                    <span className="font-semibold">{conversations?.length || 0}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
