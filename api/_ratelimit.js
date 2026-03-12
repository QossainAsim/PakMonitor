// /api/_ratelimit.js — Sliding window rate limiter for PakMonitor
// Uses Upstash Ratelimit with Redis backend
// Configurable per endpoint category

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

let redis = null;

function getRedis() {
    if (!redis) {
        const url = process.env.UPSTASH_REDIS_URL;
        const token = process.env.UPSTASH_REDIS_TOKEN;
        if (!url || !token) return null;
        redis = new Redis({ url, token });
    }
    return redis;
}

// Rate limit configurations per endpoint category
// Format: { requests per window, window duration }
const RATE_LIMITS = {
    news: { requests: 30, window: '1 m' },
    llm: { requests: 5, window: '1 m' },
    weather: { requests: 20, window: '1 m' },
    economy: { requests: 10, window: '1 m' },
    security: { requests: 10, window: '1 m' },
    border: { requests: 5, window: '1 m' },
};

// Cache ratelimit instances
const limiters = {};

/**
 * Get or create a rate limiter for a specific category
 * @param {string} category - One of: news, llm, weather, economy, security, border
 * @returns {Ratelimit|null}
 */
function getLimiter(category) {
    if (limiters[category]) return limiters[category];

    const client = getRedis();
    if (!client) return null;

    const config = RATE_LIMITS[category] || RATE_LIMITS.news;

    limiters[category] = new Ratelimit({
        redis: client,
        limiter: Ratelimit.slidingWindow(config.requests, config.window),
        prefix: `ratelimit:${category}`,
    });

    return limiters[category];
}

/**
 * Check rate limit for a request
 * @param {Request} req - The incoming request
 * @param {string} category - Endpoint category (news, llm, weather, etc.)
 * @returns {Promise<{success: boolean, limit: number, remaining: number, reset: number}>}
 */
export async function checkRateLimit(req, category = 'news') {
    try {
        const limiter = getLimiter(category);
        if (!limiter) {
            // If Redis unavailable, allow request but log warning
            return { success: true, limit: 0, remaining: 0, reset: 0 };
        }

        // Extract IP from request headers
        const ip = req.headers?.get?.('x-forwarded-for')
            || req.headers?.get?.('x-real-ip')
            || req.headers?.['x-forwarded-for']
            || req.headers?.['x-real-ip']
            || 'anonymous';

        const identifier = `${ip}`;
        const result = await limiter.limit(identifier);

        return {
            success: result.success,
            limit: result.limit,
            remaining: result.remaining,
            reset: result.reset,
        };
    } catch (err) {
        console.error(`[ratelimit] Error for category "${category}":`, err.message);
        // Fail open — allow request if rate limiter errors
        return { success: true, limit: 0, remaining: 0, reset: 0 };
    }
}

/**
 * Create rate limit headers for the response
 * @param {{ limit: number, remaining: number, reset: number }} result
 * @returns {Object} Headers object
 */
export function rateLimitHeaders(result) {
    return {
        'X-RateLimit-Limit': String(result.limit),
        'X-RateLimit-Remaining': String(result.remaining),
        'X-RateLimit-Reset': String(result.reset),
    };
}
