// /api/news/gdelt.js — GDELT Project news feed for Pakistan
// NO API KEY NEEDED — public API

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY_PREFIX = 'news:gdelt';
const CACHE_TTL = 900; // 15 minutes

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const query = url.searchParams.get('q') || '';
    const cacheKey = `${CACHE_KEY_PREFIX}:${query || 'default'}`;

    // Check cache
    const cached = await cacheGet(cacheKey);
    if (cached) {
        return new Response(JSON.stringify({ articles: cached, source: 'gdelt', cached: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    // GDELT v2 correct operators: sourcecountry, sourcelang — NO site: or domain:
    const baseQuery = query
        ? `${query} sourcecountry:PK`
        : `Pakistan sourcecountry:PK`;

    const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(baseQuery)}&mode=artlist&maxrecords=75&format=json&sort=DateDesc`;

    try {
        const response = await fetch(gdeltUrl);
        const text = await response.text();

        // Guard against non-JSON responses
        if (!text || !text.trim().startsWith('{')) {
            console.error('[gdelt] Non-JSON response:', text.slice(0, 150));
            return new Response(JSON.stringify({ articles: [], source: 'gdelt', cached: false, count: 0 }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        const data = JSON.parse(text);
        const articles = (data.articles || []).map(art => ({
            id: art.url,
            title: art.title || '',
            url: art.url || '',
            source: art.domain || art.source || '',
            publishedAt: art.seendate || '',
            image: art.socialimage || '',
            language: art.language || 'English',
            tone: art.tone ? parseFloat(art.tone) : null,
            type: 'gdelt',
        }));

        await cacheSet(cacheKey, articles, CACHE_TTL);

        return new Response(JSON.stringify({ articles, source: 'gdelt', cached: false, count: articles.length }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        console.error('[gdelt] Fetch error:', err.message);
        return new Response(JSON.stringify({ error: 'Failed to fetch GDELT data', detail: err.message, articles: [], count: 0 }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'news' });