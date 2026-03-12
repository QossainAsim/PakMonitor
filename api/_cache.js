// /api/_cache.js — Redis cache wrapper for PakMonitor
// Uses Upstash Redis (serverless) for all caching operations
// All external API responses are cached to reduce costs and improve latency

import { Redis } from '@upstash/redis';

let redis = null;

function getRedis() {
    if (!redis) {
        const url = process.env.UPSTASH_REDIS_URL;
        const token = process.env.UPSTASH_REDIS_TOKEN;
        if (!url || !token) {
            console.warn('[cache] UPSTASH_REDIS_URL or UPSTASH_REDIS_TOKEN not set — caching disabled');
            return null;
        }
        redis = new Redis({ url, token });
    }
    return redis;
}

/**
 * Get a cached value by key
 * @param {string} key - Cache key
 * @returns {Promise<any|null>} - Parsed value or null if miss
 */
export async function cacheGet(key) {
    try {
        const client = getRedis();
        if (!client) return null;
        const value = await client.get(key);
        if (value === null || value === undefined) return null;
        // Upstash auto-deserializes JSON
        return value;
    } catch (err) {
        console.error(`[cache] GET error for key "${key}":`, err.message);
        return null;
    }
}

/**
 * Set a cached value with TTL
 * @param {string} key - Cache key
 * @param {any} value - Value to cache (will be JSON-serialized)
 * @param {number} ttlSeconds - Time-to-live in seconds
 * @returns {Promise<boolean>} - true if successful
 */
export async function cacheSet(key, value, ttlSeconds) {
    try {
        const client = getRedis();
        if (!client) return false;
        await client.set(key, JSON.stringify(value), { ex: ttlSeconds });
        return true;
    } catch (err) {
        console.error(`[cache] SET error for key "${key}":`, err.message);
        return false;
    }
}

/**
 * Delete a cached value
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - true if successful
 */
export async function cacheDel(key) {
    try {
        const client = getRedis();
        if (!client) return false;
        await client.del(key);
        return true;
    } catch (err) {
        console.error(`[cache] DEL error for key "${key}":`, err.message);
        return false;
    }
}

/**
 * Get raw Redis client for advanced operations (e.g. ACLED token storage)
 * @returns {Redis|null}
 */
export function getRedisClient() {
    return getRedis();
}
