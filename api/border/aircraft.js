// /api/border/aircraft.js — OpenSky ADS-B aircraft tracking
// Pakistan airspace bounding box: lat 23-37, lon 60-77

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'border:aircraft';
const CACHE_TTL = 120; // 2 minutes (fast-moving data)

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ aircraft: cached, source: 'opensky', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const clientId = process.env.OPENSKY_CLIENT_ID;
        const clientSecret = process.env.OPENSKY_CLIENT_SECRET;

        const url = 'https://opensky-network.org/api/states/all?lamin=23&lomin=60&lamax=37&lomax=77';
        const headers = {};
        if (clientId && clientSecret) {
            headers['Authorization'] = 'Basic ' + btoa(`${clientId}:${clientSecret}`);
        }

        const response = await fetch(url, { headers });
        if (!response.ok) throw new Error(`OpenSky returned ${response.status}`);
        const data = await response.json();

        const aircraft = (data.states || []).map(state => ({
            icao24: state[0],
            callsign: (state[1] || '').trim(),
            origin: state[2],
            timePosition: state[3],
            longitude: state[5],
            latitude: state[6],
            altitude: state[7], // barometric altitude in meters
            onGround: state[8],
            velocity: state[9], // m/s
            heading: state[10],
            verticalRate: state[11],
            squawk: state[14],
        })).filter(a => a.latitude && a.longitude);

        await cacheSet(CACHE_KEY, aircraft, CACHE_TTL);

        return new Response(JSON.stringify({ aircraft, source: 'opensky', cached: false, count: aircraft.length }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch aircraft data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'border' });
