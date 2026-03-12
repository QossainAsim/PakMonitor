// /api/economy/psx.js — PSX KSE-100 index data
// Server-side scrape of dps.psx.com.pk

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'economy:psx';
const CACHE_TTL = 300; // 5 minutes

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ psx: cached, source: 'psx', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const response = await fetch('https://dps.psx.com.pk/indices', {
            headers: { 'User-Agent': 'PakMonitor/1.0' },
        });

        if (!response.ok) throw new Error(`PSX returned ${response.status}`);
        const html = await response.text();

        // Parse KSE-100 data from HTML
        const kse100Match = html.match(/KSE[\s-]*100[^<]*<[^>]*>([^<]*)</i);
        const valueMatch = html.match(/KSE[\s\S]*?(\d{1,3}(?:,\d{3})*(?:\.\d+)?)/i);
        const changeMatch = html.match(/KSE[\s\S]*?([+-]?\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*\(/i);

        const psx = {
            index: 'KSE-100',
            value: valueMatch ? parseFloat(valueMatch[1].replace(/,/g, '')) : null,
            change: changeMatch ? parseFloat(changeMatch[1].replace(/,/g, '')) : null,
            timestamp: new Date().toISOString(),
            fetchedAt: new Date().toISOString(),
        };

        await cacheSet(CACHE_KEY, psx, CACHE_TTL);

        return new Response(JSON.stringify({ psx, source: 'psx', cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch PSX data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'economy' });
