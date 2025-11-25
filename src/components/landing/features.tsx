"use client"

import { motion } from "framer-motion"
import { Mail, Calendar, FileText, Chrome, Compass } from "lucide-react"

const features = [
    {
        icon: Mail,
        title: "Every Email",
        description: "Read, respond, and manage your Apple Mail effortlessly",
        items: ["Summarize threads", "Draft responses", "Find attachments"]
    },
    {
        icon: Calendar,
        title: "Every Event",
        description: "Stay on top of your Apple Calendar schedule",
        items: ["Check availability", "Schedule meetings", "Get reminders"]
    },
    {
        icon: FileText,
        title: "Every Task",
        description: "Manage your Bear notes and tasks seamlessly",
        items: ["Create todos", "Search notes", "Tag organization"]
    },
    {
        icon: Compass,
        title: "Personal Context",
        description: "Safari browsing integrated for personal assistance",
        items: ["Smart bookmarks", "Research history", "Context awareness"]
    },
    {
        icon: Chrome,
        title: "Work Context",
        description: "Chrome browsing for work-related intelligence",
        items: ["Work projects", "Team resources", "Separate context"]
    }
]

export default function Features() {
    return (
        <section id="features" className="py-20 px-4 bg-background">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    className="text-center mb-16"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <h2 className="text-4xl md:text-5xl font-bold mb-4">
                        Connects across your apps
                    </h2>
                    <p className="text-xl text-muted-foreground">
                        and helps you before you ask
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            className="group relative p-8 rounded-2xl border border-border bg-card hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/20"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            whileHover={{ y: -5 }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

                            <div className="relative">
                                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                                    <feature.icon className="w-7 h-7 text-primary" />
                                </div>

                                <h3 className="text-2xl font-semibold mb-2">{feature.title}</h3>
                                <p className="text-muted-foreground mb-4">{feature.description}</p>

                                <ul className="space-y-2">
                                    {feature.items.map((item) => (
                                        <li key={item} className="flex items-center text-sm text-muted-foreground">
                                            <div className="w-1.5 h-1.5 rounded-full bg-primary mr-2" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Hit Escape Section */}
                <motion.div
                    className="mt-24 text-center"
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="inline-block px-8 py-4 rounded-2xl glass-dark border border-white/20">
                        <p className="text-sm text-muted-foreground mb-2">Access anywhere, anytime</p>
                        <h3 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
                            hit escape
                        </h3>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
