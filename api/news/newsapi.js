// /api/news/newsapi.js — NewsAPI.org endpoint for Pakistan news
// Requires NEWS_API_KEY environment variable

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY_PREFIX = 'news:newsapi';
const CACHE_TTL = 900; // 15 minutes

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const query = url.searchParams.get('q') || 'pakistan';
    const page = url.searchParams.get('page') || '1';
    const cacheKey = `${CACHE_KEY_PREFIX}:${query}:${page}`;

    const cached = await cacheGet(cacheKey);
    if (cached) {
        return new Response(JSON.stringify({ articles: cached, source: 'newsapi', cached: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const apiKey = process.env.NEWS_API_KEY;
    if (!apiKey) {
        return new Response(JSON.stringify({ error: 'NEWS_API_KEY not configured' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const newsUrl = `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=50&page=${page}`;

    try {
        const response = await fetch(newsUrl, {
            headers: { 'X-Api-Key': apiKey },
        });

        if (!response.ok) {
            const errText = await response.text().catch(() => '');
            return new Response(JSON.stringify({ error: 'NewsAPI error', status: response.status, detail: errText }), {
                status: 502,
                headers: { 'Content-Type': 'application/json' },
            });
        }

        const data = await response.json();
        const articles = (data.articles || []).map(art => ({
            id: art.url,
            title: art.title || '',
            url: art.url || '',
            source: art.source?.name || '',
            author: art.author || '',
            publishedAt: art.publishedAt || '',
            description: (art.description || '').substring(0, 300),
            image: art.urlToImage || '',
            language: 'en',
            type: 'newsapi',
        }));

        await cacheSet(cacheKey, articles, CACHE_TTL);

        return new Response(JSON.stringify({
            articles, source: 'newsapi', cached: false,
            count: articles.length, totalResults: data.totalResults
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        console.error('[newsapi] Fetch error:', err.message);
        return new Response(JSON.stringify({ error: 'Failed to fetch news', detail: err.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'news' });
