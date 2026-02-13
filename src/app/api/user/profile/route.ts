import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
    try {
        const supabase = await createClient()

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Get user profile
        const { data: profile, error: profileError } = await supabase
            .from('users')
            .select('*')
            .eq('id', user.id)
            .single()

        if (profileError && profileError.code !== 'PGRST116') { // PGRST116 is "not found"
            console.error('Error fetching profile:', profileError)
            return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 })
        }

        // Return user data (merge auth user with profile)
        const userData = {
            id: user.id,
            email: user.email,
            full_name: profile?.full_name || null,
            avatar_url: profile?.avatar_url || null,
            created_at: profile?.created_at || user.created_at
        }

        return NextResponse.json({ user: userData })
    } catch (error) {
        console.error('Profile API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        const supabase = await createClient()
        const { full_name, email } = await request.json()

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Update user profile
        const { data: profile, error: profileError } = await supabase
            .from('users')
            .upsert({
                id: user.id,
                email: email || user.email,
                full_name,
                updated_at: new Date().toISOString()
            })
            .select()
            .single()

        if (profileError) {
            console.error('Error updating profile:', profileError)
            return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
        }

        return NextResponse.json({ user: profile })
    } catch (error) {
        console.error('Update profile API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}