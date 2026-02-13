'use client'

import UnifiedTimeline from '@/components/unified-timeline'

export default function TimelinePage() {
    return (
        <div className="min-h-screen bg-black text-white">
            <div className="max-w-6xl mx-auto p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2">
                        <span className="text-neon-cyan">Unified</span>{' '}
                        <span className="text-neon-pink">Timeline</span>
                    </h1>
                    <p className="text-white/60">
                        All your activities merged chronologically
                    </p>
                </div>

                {/* Timeline Component */}
                <UnifiedTimeline />
            </div>
        </div>
    )
}
