// /api/news/rss.js — RSS feed aggregator for Pakistani news
// Parses XML server-side from multiple Pakistani news outlets
// NO API KEY NEEDED

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_TTL = 900; // 15 minutes

// Working RSS feeds
const RSS_FEEDS = [
    { url: 'https://www.thenews.com.pk/rss/1/8', source: 'The News International', lang: 'en' },
    { url: 'https://arynews.tv/feed/', source: 'ARY News', lang: 'en' },
    { url: 'https://dunyanews.tv/index.php/en/rss', source: 'Dunya News', lang: 'en' },
    { url: 'https://jang.com.pk/rss', source: 'Daily Jang', lang: 'ur' },
    { url: 'https://express.pk/feed', source: 'Express News', lang: 'ur' },
];

// Simple XML parser for RSS (no dependencies needed)
function parseRSSItems(xml, source, lang) {
    const items = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match;

    while ((match = itemRegex.exec(xml)) !== null) {
        const itemXml = match[1];
        const title = extractTag(itemXml, 'title');
        const link = extractTag(itemXml, 'link');
        const pubDate = extractTag(itemXml, 'pubDate');
        const description = extractTag(itemXml, 'description');
        const enclosure = extractAttribute(itemXml, 'enclosure', 'url');
        const mediaContent = extractAttribute(itemXml, 'media:content', 'url');

        if (title) {
            items.push({
                id: link || `${source}:${title}`,
                title: cleanHtml(title),
                url: link || '',
                source,
                publishedAt: pubDate || new Date().toISOString(),
                description: cleanHtml(description || '').substring(0, 300),
                image: enclosure || mediaContent || '',
                language: lang,
                type: 'rss',
            });
        }
    }

    return items;
}

function extractTag(xml, tag) {
    const cdataMatch = xml.match(new RegExp(`<${tag}>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`, 'i'));
    if (cdataMatch) return cdataMatch[1].trim();
    const match = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'));
    return match ? match[1].trim() : '';
}

function extractAttribute(xml, tag, attr) {
    const match = xml.match(new RegExp(`<${tag}[^>]*${attr}="([^"]*)"`, 'i'));
    return match ? match[1] : '';
}

function cleanHtml(str) {
    return str.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#039;/g, "'").trim();
}

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const sourceFilter = url.searchParams.get('source') || '';

    const cacheKey = `news:rss:${sourceFilter || 'all'}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
        return new Response(JSON.stringify({ articles: cached, source: 'rss', cached: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });
    }

    const feeds = sourceFilter
        ? RSS_FEEDS.filter(f => f.source.toLowerCase().includes(sourceFilter.toLowerCase()))
        : RSS_FEEDS;

    const results = await Promise.allSettled(
        feeds.map(async (feed) => {
            const feedCacheKey = `news:rss:${feed.source}`;
            const feedCached = await cacheGet(feedCacheKey);
            if (feedCached) return feedCached;

            try {
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 8000);
                const response = await fetch(feed.url, {
                    signal: controller.signal,
                    headers: { 'User-Agent': 'PakMonitor/1.0' },
                });
                clearTimeout(timeout);

                if (!response.ok) return [];
                const xml = await response.text();
                const items = parseRSSItems(xml, feed.source, feed.lang);
                await cacheSet(feedCacheKey, items, CACHE_TTL);
                return items;
            } catch (err) {
                console.warn(`[rss] Failed to fetch ${feed.source}:`, err.message);
                return [];
            }
        })
    );

    const articles = results
        .filter(r => r.status === 'fulfilled')
        .flatMap(r => r.value)
        .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    await cacheSet(cacheKey, articles, CACHE_TTL);

    return new Response(JSON.stringify({ articles, source: 'rss', cached: false, count: articles.length }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
    });
}

export default withSecurity(handler, { category: 'news' });
