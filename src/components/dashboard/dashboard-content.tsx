'use client'

import { useState } from "react"
import { motion, type Variants } from "framer-motion"
import { MessageCircle } from "lucide-react"
import { ChatPanel } from "@/components/dashboard/chat-panel"
import { MobileChatPanel } from "@/components/dashboard/mobile-chat-panel"
import { SmartNudges } from "@/components/dashboard/smart-nudges"
import { ConnectionsDropdown } from "@/components/dashboard/connections-dropdown"
import { NavTabs } from "@/components/dashboard/nav-tabs"
import { TodaySummary } from "@/components/dashboard/today-summary"
import { PatternInsights } from "@/components/dashboard/pattern-insights"
import { BiometricHUD } from "@/components/dashboard/biometric-hud"
import { MorningBriefingCard } from "@/components/dashboard/morning-briefing"

const slideRightSpring: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 100, damping: 20 } }
}

const customStaggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
}

interface DashboardContentProps {
  connections: any[]
  activeConnections: number
  stats: {
    unreadEmails: number
    todayEvents: number
    todoNotes: number
  }
  healthStats: {
    hrv: number | null
    sleep: number | null
    rhr: number | null
    lastSync: Date | undefined
  }
}

export function DashboardContent({
  connections,
  activeConnections,
  stats,
  healthStats
}: DashboardContentProps) {
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false)

  return (
    <div className="intelligence-canvas flex flex-col min-h-screen">
      {/* Navigation Tabs */}
      <NavTabs
        emailCount={stats.unreadEmails}
        eventCount={stats.todayEvents}
        todoCount={stats.todoNotes}
      />

      {/* Orchestrated Content with Staggered Animations */}
      <motion.div
        variants={customStaggerContainer}
        initial="hidden"
        animate="visible"
        className="flex-grow relative z-10"
      >
        {/* Morning Briefing - The Intelligence Hero */}
        <motion.div variants={slideRightSpring} className="intelligence-briefing mb-8">
          <MorningBriefingCard />
        </motion.div>

        {/* Compact Metrics Row */}
        <motion.div variants={slideRightSpring} className="mb-8">
          <BiometricHUD
            hrv={healthStats.hrv}
            sleepHours={healthStats.sleep}
            restingHeartRate={healthStats.rhr}
            lastSync={healthStats.lastSync}
          />
        </motion.div>

        {/* Responsive Grid for Additional Components */}
        <motion.div variants={slideRightSpring} className="flex flex-col lg:grid lg:grid-cols-2 xl:grid-cols-3 gap-11 md:gap-6 mb-8">
          <div className="intelligence-card w-full">
            <TodaySummary />
          </div>

          <div className="intelligence-card w-full">
            <PatternInsights />
          </div>

          <div className="intelligence-card w-full lg:col-span-2 xl:col-span-1">
            <SmartNudges />
          </div>
        </motion.div>
      </motion.div>

      {/* Persistent Chat Footer - Desktop Only */}
      <div className="mt-auto relative z-10 hidden md:block">
        <div className="intelligence-card">
          <ChatPanel />
        </div>
      </div>

      {/* Mobile Chat Trigger */}
      <div className="md:hidden fixed bottom-6 right-6 z-50">
        <button
          onClick={() => setIsMobileChatOpen(true)}
          className="w-14 h-14 bg-neon-cyan rounded-full shadow-glow-primary hover:bg-cyan-500 transition-colors flex items-center justify-center"
        >
          <MessageCircle className="w-6 h-6 text-background-dark" />
        </button>
      </div>

      {/* Mobile Chat Panel */}
      <MobileChatPanel
        isOpen={isMobileChatOpen}
        onClose={() => setIsMobileChatOpen(false)}
      />
    </div>
  )
}