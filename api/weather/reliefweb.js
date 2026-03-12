// /api/weather/reliefweb.js — ReliefWeb disaster data for Pakistan
// NO API KEY NEEDED — public API

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'weather:reliefweb';
const CACHE_TTL = 3600; // 1 hour

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ disasters: cached, source: 'reliefweb', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const rwUrl = 'https://api.reliefweb.int/v1/disasters?appname=pakmonitor&filter[field]=country.iso3&filter[value]=PAK&limit=20&fields[include][]=name&fields[include][]=date&fields[include][]=type&fields[include][]=status&fields[include][]=description&sort[]=date:desc';
        const response = await fetch(rwUrl);
        if (!response.ok) throw new Error(`ReliefWeb returned ${response.status}`);
        const data = await response.json();

        const disasters = (data.data || []).map(item => ({
            id: item.id,
            name: item.fields?.name || '',
            date: item.fields?.date?.created || '',
            type: item.fields?.type?.[0]?.name || 'Unknown',
            status: item.fields?.status || '',
            description: (item.fields?.description || '').substring(0, 500),
        }));

        await cacheSet(CACHE_KEY, disasters, CACHE_TTL);

        return new Response(JSON.stringify({ disasters, source: 'reliefweb', cached: false, count: disasters.length }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch ReliefWeb data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'weather' });
