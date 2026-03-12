// /api/weather/eonet.js — NASA EONET natural disaster events
// NO API KEY NEEDED — public API
// Pakistan bounding box: lon 60-77, lat 23-37

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'weather:eonet';
const CACHE_TTL = 3600; // 1 hour

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ events: cached, source: 'eonet', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const eonetUrl = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&bbox=60,23,77,37';
        const response = await fetch(eonetUrl);
        if (!response.ok) throw new Error(`EONET returned ${response.status}`);
        const data = await response.json();

        const events = (data.events || []).map(event => ({
            id: event.id,
            title: event.title,
            description: event.description || '',
            categories: event.categories?.map(c => ({ id: c.id, title: c.title })) || [],
            sources: event.sources?.map(s => ({ id: s.id, url: s.url })) || [],
            geometry: event.geometry?.map(g => ({
                date: g.date,
                type: g.type,
                coordinates: g.coordinates,
            })) || [],
            closed: event.closed,
        }));

        await cacheSet(CACHE_KEY, events, CACHE_TTL);

        return new Response(JSON.stringify({ events, source: 'eonet', cached: false, count: events.length }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch EONET data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'weather' });
