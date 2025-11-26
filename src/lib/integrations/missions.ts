import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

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
        const { data, error } = await supabase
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
        const { data, error } = await supabase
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
        const { data, error } = await supabase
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
