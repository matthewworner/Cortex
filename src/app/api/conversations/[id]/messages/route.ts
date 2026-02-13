import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const supabase = await createClient()
        const { id: conversationId } = await params
        const { role, content } = await request.json()

        // Validate input
        if (!role || !content) {
            return NextResponse.json({ error: 'Role and content are required' }, { status: 400 })
        }

        if (!['user', 'assistant', 'system'].includes(role)) {
            return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
        }

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Verify conversation ownership
        const { data: conversation, error: convError } = await supabase
            .from('conversations')
            .select('id')
            .eq('id', conversationId)
            .eq('user_id', user.id)
            .single()

        if (convError || !conversation) {
            return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
        }

        // Add message
        const { data: message, error: msgError } = await supabase
            .from('messages')
            .insert({
                conversation_id: conversationId,
                role,
                content
            })
            .select()
            .single()

        if (msgError) {
            console.error('Error creating message:', msgError)
            return NextResponse.json({ error: 'Failed to create message' }, { status: 500 })
        }

        // Update conversation's updated_at timestamp
        await supabase
            .from('conversations')
            .update({ updated_at: new Date().toISOString() })
            .eq('id', conversationId)

        return NextResponse.json({ message })
    } catch (error) {
        console.error('Create message API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}