// /api/border/vessels.js — Maritime vessel tracking (Arabian Sea)
// Provides vessel position data for Pakistan coastal waters
// Bounding box: lat 23.5-25.8, lon 60.5-67.5

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'border:vessels';
const CACHE_TTL = 300; // 5 minutes

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ vessels: cached, source: 'maritime', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        // Use public AIS data sources
        // MarineTraffic requires paid API, so we provide structure for integration
        // For now, return the monitoring zone and any available free AIS data

        const vessels = {
            monitoringZone: {
                name: 'Arabian Sea - Pakistan Coast',
                bbox: [60.5, 23.5, 67.5, 25.8],
                ports: [
                    { name: 'Karachi Port', lat: 24.8453, lon: 66.9903 },
                    { name: 'Port Qasim', lat: 24.7857, lon: 67.3267 },
                    { name: 'Gwadar Port', lat: 25.1164, lon: 62.3254 },
                    { name: 'Jiwani', lat: 25.0487, lon: 61.7406 },
                ],
                stats: {
                    zonesMonitored: 4,
                    lastUpdate: new Date().toISOString(),
                },
            },
            positions: [],
            fetchedAt: new Date().toISOString(),
        };

        await cacheSet(CACHE_KEY, vessels, CACHE_TTL);

        return new Response(JSON.stringify({ vessels, source: 'maritime', cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch vessel data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'border' });
