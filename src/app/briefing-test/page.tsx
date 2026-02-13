'use client'

import { MorningBriefingCard } from '@/components/dashboard/morning-briefing'

export default function BriefingTestPage() {
    return (
        <div className="min-h-screen bg-[#0a0f1f] p-8">
            <h1 className="text-2xl text-white mb-8 font-bold">Morning Briefing Test</h1>
            <MorningBriefingCard />
        </div>
    )
}
