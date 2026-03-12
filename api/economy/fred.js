// /api/economy/fred.js — FRED St. Louis Fed Pakistan inflation data
// NO API KEY NEEDED for basic CSV access

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'economy:fred';
const CACHE_TTL = 21600; // 6 hours

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ inflation: cached, source: 'fred', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const response = await fetch('https://fred.stlouisfed.org/graph/fredgraph.csv?id=PAKPCPIPCH');
        if (!response.ok) throw new Error(`FRED returned ${response.status}`);
        const csv = await response.text();

        const lines = csv.trim().split('\n').slice(1); // skip header
        const data = lines
            .map(line => {
                const [date, value] = line.split(',');
                return { date, value: value && value !== '.' ? parseFloat(value) : null };
            })
            .filter(d => d.value !== null)
            .slice(-24); // last 24 data points

        const inflation = {
            series: 'PAKPCPIPCH',
            description: 'Pakistan Consumer Price Inflation (Year-over-Year %)',
            data,
            latest: data.length > 0 ? data[data.length - 1] : null,
            fetchedAt: new Date().toISOString(),
        };

        await cacheSet(CACHE_KEY, inflation, CACHE_TTL);

        return new Response(JSON.stringify({ inflation, source: 'fred', cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch FRED data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'economy' });
