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
        <div className="min-h-screen bg-background flex flex-col">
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

            {/* Main Content - Full Height */}
            <div className="flex-1 container mx-auto px-6 py-6">
                <div className="grid lg:grid-cols-[1fr,450px] gap-6 h-full">
                    {/* Quick Stats - Compact */}
                    <div className="flex flex-col gap-6">
                        <div className="glass-panel p-6 rounded-2xl">
                            <div className="grid grid-cols-4 gap-6">
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-primary">{connections?.filter(c => c.status === 'connected').length || 0}/6</div>
                                    <div className="text-sm text-muted-foreground mt-1">Apps</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-everforest-blue">{stats.unreadEmails}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Emails</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-everforest-orange">{stats.todayEvents}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Events</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-3xl font-bold text-everforest-green">{stats.todoNotes}</div>
                                    <div className="text-sm text-muted-foreground mt-1">Todos</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Chat Panel - Full Height */}
                    <div className="glass-panel rounded-2xl overflow-hidden h-full">
                        <ChatPanel />
                    </div>
                </div>
            </div>
        </div>
    )
}
