"use client"

import { Button } from "@/components/ui/button"
import { MessageSquare } from "lucide-react"

export function StartConversationButton() {
    const handleClick = () => {
        // Dispatch Escape key event to trigger the command palette
        const event = new KeyboardEvent('keydown', {
            key: 'Escape',
            code: 'Escape',
            keyCode: 27,
            which: 27,
            bubbles: true,
            cancelable: true
        })
        window.dispatchEvent(event)
    }

    return (
        <Button className="gap-2" onClick={handleClick}>
            <MessageSquare className="w-4 h-4" />
            Start a conversation
        </Button>
    )
}
