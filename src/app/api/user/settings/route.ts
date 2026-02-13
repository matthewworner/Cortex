import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

interface UserSettings {
    ai_model: string
    data_sharing: boolean
    analytics: boolean
    notifications: boolean
    theme: 'light' | 'dark' | 'system'
}

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient()

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get user settings (stored in user metadata or separate table)
        // For now, we'll use user metadata, but in production you might want a separate settings table
        const { data: userData, error: userDataError } = await supabase
            .from('users')
            .select('full_name')
            .eq('id', user.id)
            .single()

        if (userDataError && userDataError.code !== 'PGRST116') {
            console.error('Error fetching user data:', userDataError)
        }

        // Default settings
        const defaultSettings: UserSettings = {
            ai_model: 'deepseek/deepseek-chat',
            data_sharing: false,
            analytics: true,
            notifications: true,
            theme: 'dark'
        }

        // In a real implementation, you'd store settings in a separate table or user metadata
        // For now, return defaults
        const settings = defaultSettings

        return NextResponse.json({ settings })
    } catch (error) {
        console.error('Settings API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        const supabase = await createClient()
        const settings: UserSettings = await request.json()

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Validate settings
        const validThemes = ['light', 'dark', 'system']
        const validModels = [
            'deepseek/deepseek-chat',
            'anthropic/claude-3-haiku',
            'openai/gpt-4o-mini',
            'meta-llama/llama-3.1-8b-instruct'
        ]

        if (!validThemes.includes(settings.theme)) {
            return NextResponse.json({ error: 'Invalid theme' }, { status: 400 })
        }

        if (!validModels.includes(settings.ai_model)) {
            return NextResponse.json({ error: 'Invalid AI model' }, { status: 400 })
        }

        // In a real implementation, you'd store settings in a separate table
        // For now, we'll just acknowledge the update
        console.log('Settings updated for user:', user.id, settings)

        return NextResponse.json({ settings })
    } catch (error) {
        console.error('Update settings API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}