"use client"

import { useState, useEffect } from "react"
import CommandPalette from "@/components/dashboard/command-palette"

export function CommandPaletteProvider({
    children,
}: {
    children: React.ReactNode
}) {
    const [isPaletteOpen, setIsPaletteOpen] = useState(false)

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !isPaletteOpen) {
                e.preventDefault()
                setIsPaletteOpen(true)
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isPaletteOpen])

    return (
        <>
            {children}
            <CommandPalette isOpen={isPaletteOpen} onClose={() => setIsPaletteOpen(false)} />
        </>
    )
}
