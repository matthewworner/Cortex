import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function DELETE(request: NextRequest) {
    try {
        const supabase = await createClient()

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Delete user data in the correct order (respecting foreign key constraints)
        // Note: Supabase RLS and foreign key constraints will handle cascading deletes

        // 1. Delete conversations (this will cascade to messages)
        const { error: conversationsError } = await supabase
            .from('conversations')
            .delete()
            .eq('user_id', user.id)

        if (conversationsError) {
            console.error('Error deleting conversations:', conversationsError)
            // Continue with deletion
        }

        // 3. Delete app connections
        const { error: connectionsError } = await supabase
            .from('app_connections')
            .delete()
            .eq('user_id', user.id)

        if (connectionsError) {
            console.error('Error deleting connections:', connectionsError)
        }

        // 4. Delete cached data
        const { error: cacheError } = await supabase
            .from('app_data_cache')
            .delete()
            .eq('user_id', user.id)

        if (cacheError) {
            console.error('Error deleting cache:', cacheError)
        }

        // 5. Delete user profile
        const { error: profileError } = await supabase
            .from('users')
            .delete()
            .eq('id', user.id)

        if (profileError) {
            console.error('Error deleting profile:', profileError)
        }

        // 6. Delete the auth user (this will cascade delete everything else)
        const { error: authError } = await supabase.auth.admin.deleteUser(user.id)

        if (authError) {
            console.error('Error deleting auth user:', authError)
            return NextResponse.json({ error: 'Failed to delete account' }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Delete account API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}