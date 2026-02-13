import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Lazy-load Supabase client to avoid crashing if env vars missing
let supabase: SupabaseClient | null = null

function getSupabase(): SupabaseClient | null {
    if (supabase) return supabase

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
        console.warn('⚠️ Supabase credentials not configured (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)')
        return null
    }

    supabase = createClient(supabaseUrl, supabaseKey)
    return supabase
}

export interface Mission {
    id: string
    title: string
    description: string
    status: 'pending' | 'in_progress' | 'completed' | 'failed'
    result?: string
    created_at: string
}

export async function createMission(userId: string, title: string, description: string): Promise<Mission | null> {
    try {
        const sb = getSupabase()
        if (!sb) return null

        const { data, error } = await sb
            .from('missions')
            .insert({
                user_id: userId,
                title,
                description,
                status: 'pending'
            })
            .select()
            .single()

        if (error) throw error
        return data
    } catch (error) {
        console.error('Error creating mission:', error)
        return null
    }
}

export async function getMissions(userId: string): Promise<Mission[]> {
    try {
        const sb = getSupabase()
        if (!sb) return []

        const { data, error } = await sb
            .from('missions')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(10)

        if (error) throw error
        return data || []
    } catch (error) {
        console.error('Error fetching missions:', error)
        return []
    }
}

export async function getLatestMission(userId: string): Promise<Mission | null> {
    try {
        const sb = getSupabase()
        if (!sb) return null

        const { data, error } = await sb
            .from('missions')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (error) throw error
        return data
    } catch (error) {
        // It's okay if no mission exists
        return null
    }
}
