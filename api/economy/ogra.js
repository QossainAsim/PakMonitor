// /api/economy/ogra.js — OGRA fuel/gas prices scraper
import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'economy:ogra';
const CACHE_TTL = 21600; // 6 hours

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ prices: cached, source: 'ogra', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const response = await fetch('https://www.ogra.org.pk/natural-gas-prices', {
            headers: { 'User-Agent': 'PakMonitor/1.0' },
        });

        if (!response.ok) throw new Error(`OGRA returned ${response.status}`);
        const html = await response.text();

        // Parse price data from HTML tables
        const prices = {
            petrol: extractPrice(html, 'petrol|gasoline|ms'),
            diesel: extractPrice(html, 'diesel|hsd'),
            kerosene: extractPrice(html, 'kerosene|sko'),
            lpg: extractPrice(html, 'lpg|gas'),
            lastUpdated: extractDate(html),
            fetchedAt: new Date().toISOString(),
        };

        await cacheSet(CACHE_KEY, prices, CACHE_TTL);

        return new Response(JSON.stringify({ prices, source: 'ogra', cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch OGRA data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

function extractPrice(html, pattern) {
    const regex = new RegExp(`(?:${pattern})[\\s\\S]*?(\\d{2,3}\\.\\d{2})`, 'i');
    const match = html.match(regex);
    return match ? parseFloat(match[1]) : null;
}

function extractDate(html) {
    const match = html.match(/(?:effective|w\.e\.f|from)[\s:]*(\d{1,2}[\s/-]\w+[\s/-]\d{4})/i);
    return match ? match[1] : null;
}

export default withSecurity(handler, { category: 'economy' });
