// /api/security/acled.js — ACLED conflict data with OAuth token management
// 2-step OAuth: get token → fetch Pakistan events
// Token cached in Redis for 23 hours

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const ACLED_TOKEN_KEY = 'acled:token';
const ACLED_TOKEN_TTL = 82800; // 23 hours
const DATA_CACHE_KEY = 'security:acled';
const DATA_CACHE_TTL = 3600; // 1 hour

async function getACLEDToken() {
    // Check cached token first
    const cached = await cacheGet(ACLED_TOKEN_KEY);
    if (cached) return cached;

    const email = process.env.ACLED_EMAIL;
    const password = process.env.ACLED_PASSWORD;
    if (!email || !password) throw new Error('ACLED credentials not configured');

    // Step 1: Get OAuth token
    const tokenResponse = await fetch('https://acleddata.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            username: email,
            password: password,
            grant_type: 'password',
            client_id: 'acled',
        }),
    });

    if (!tokenResponse.ok) {
        const errText = await tokenResponse.text().catch(() => '');
        throw new Error(`ACLED token request failed: ${tokenResponse.status} ${errText}`);
    }

    const tokenData = await tokenResponse.json();
    const token = tokenData.access_token;
    if (!token) throw new Error('No access_token in ACLED response');

    // Cache token
    await cacheSet(ACLED_TOKEN_KEY, token, ACLED_TOKEN_TTL);
    return token;
}

async function handler() {
    // Check data cache first
    const cached = await cacheGet(DATA_CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ events: cached, source: 'acled', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const token = await getACLEDToken();

        // Step 2: Fetch Pakistan events
        const dataUrl = 'https://acleddata.com/api/acled/read?_format=json&country=Pakistan&limit=100';
        const response = await fetch(dataUrl, {
            headers: { 'Authorization': `Bearer ${token}` },
        });

        if (!response.ok) throw new Error(`ACLED data request failed: ${response.status}`);
        const data = await response.json();

        const events = (data.data || []).map(event => ({
            id: event.data_id || `${event.event_date}-${event.location}`,
            eventDate: event.event_date,
            eventType: event.event_type,
            subEventType: event.sub_event_type,
            actor1: event.actor1,
            actor2: event.actor2,
            location: event.location,
            latitude: parseFloat(event.latitude) || null,
            longitude: parseFloat(event.longitude) || null,
            fatalities: parseInt(event.fatalities) || 0,
            notes: event.notes || '',
            source: event.source,
            admin1: event.admin1,
            admin2: event.admin2,
        }));

        await cacheSet(DATA_CACHE_KEY, events, DATA_CACHE_TTL);

        return new Response(JSON.stringify({ events, source: 'acled', cached: false, count: events.length }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        console.error('[acled] Error:', err.message);
        return new Response(JSON.stringify({ error: 'Failed to fetch ACLED data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'security' });
