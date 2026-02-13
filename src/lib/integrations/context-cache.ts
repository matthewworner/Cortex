// Context caching system for performance optimization
// Caches built context strings to avoid rebuilding on every request

interface CacheEntry {
    context: string
    timestamp: number
    userId: string
    ttl: number // Time to live in milliseconds
}

class ContextCache {
    private cache = new Map<string, CacheEntry>()
    private readonly DEFAULT_TTL = 5 * 60 * 1000 // 5 minutes

    /**
     * Get cached context if still valid
     */
    get(userId: string): string | null {
        const key = `context_${userId}`
        const entry = this.cache.get(key)

        if (!entry) {
            return null
        }

        // Check if expired
        if (Date.now() - entry.timestamp > entry.ttl) {
            this.cache.delete(key)
            return null
        }

        console.log(`📋 Using cached context (${entry.context.length} chars, ${Math.round((Date.now() - entry.timestamp) / 1000)}s old)`)
        return entry.context
    }

    /**
     * Store context in cache
     */
    set(userId: string, context: string, ttl: number = this.DEFAULT_TTL): void {
        const key = `context_${userId}`
        this.cache.set(key, {
            context,
            timestamp: Date.now(),
            userId,
            ttl
        })
        console.log(`💾 Cached context for user ${userId} (${context.length} chars, TTL: ${Math.round(ttl / 1000)}s)`)
    }

    /**
     * Clear cache for specific user
     */
    clear(userId: string): void {
        const key = `context_${userId}`
        this.cache.delete(key)
        console.log(`🗑️ Cleared context cache for user ${userId}`)
    }

    /**
     * Clear all expired entries
     */
    cleanup(): void {
        const now = Date.now()
        let cleared = 0

        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > entry.ttl) {
                this.cache.delete(key)
                cleared++
            }
        }

        if (cleared > 0) {
            console.log(`🧹 Cleaned up ${cleared} expired context cache entries`)
        }
    }

    /**
     * Get cache statistics
     */
    getStats(): { entries: number, totalSize: number } {
        let totalSize = 0
        for (const entry of this.cache.values()) {
            totalSize += entry.context.length
        }

        return {
            entries: this.cache.size,
            totalSize
        }
    }
}

// Export singleton instance
export const contextCache = new ContextCache()

// Auto-cleanup every 10 minutes
if (typeof globalThis !== 'undefined') {
    setInterval(() => {
        contextCache.cleanup()
    }, 10 * 60 * 1000)
}