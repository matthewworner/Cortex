import type { Metadata } from "next"
import "./globals.css"
import { CommandPaletteProvider } from "@/components/providers/command-palette-provider"

export const metadata: Metadata = {
  title: "Matthew's AI",
  description: "Your personal AI assistant",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className="antialiased" suppressHydrationWarning>
        <CommandPaletteProvider>
          {children}
        </CommandPaletteProvider>
      </body>
    </html>
  )
}
