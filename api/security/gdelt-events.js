// /api/security/gdelt-events.js — GDELT conflict/security event feed
// NO API KEY NEEDED

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'security:gdelt';
const CACHE_TTL = 1800; // 30 minutes

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ events: cached, source: 'gdelt-security', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const query = 'pakistan attack OR blast OR explosion OR protest OR clash OR militant OR terror';
        const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&maxrecords=50&format=json`;

        const response = await fetch(url);
        if (!response.ok) throw new Error(`GDELT returned ${response.status}`);
        const data = await response.json();

        const events = (data.articles || []).map(art => ({
            id: art.url,
            title: art.title || '',
            url: art.url || '',
            source: art.domain || '',
            date: art.seendate || '',
            tone: art.tone ? parseFloat(art.tone) : null,
            image: art.socialimage || '',
            language: art.language || 'English',
        }));

        await cacheSet(CACHE_KEY, events, CACHE_TTL);

        return new Response(JSON.stringify({ events, source: 'gdelt-security', cached: false, count: events.length }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch GDELT security events', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'security' });
