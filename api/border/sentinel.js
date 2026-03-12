// /api/border/sentinel.js — Copernicus Sentinel satellite imagery
// OAuth + process API for border zone imagery

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const TOKEN_CACHE_KEY = 'copernicus:token';
const TOKEN_TTL = 3500; // just under 1 hour

const BORDER_ZONES = {
    durand: { name: 'Durand Line', bbox: [62.0, 28.0, 71.5, 36.0] },
    loc: { name: 'Line of Control', bbox: [73.5, 32.0, 77.0, 36.5] },
    iran: { name: 'Iran Border', bbox: [60.5, 25.0, 63.5, 31.0] },
    coast: { name: 'Coastal Zone', bbox: [61.0, 23.5, 67.5, 25.5] },
};

async function getCopernicusToken() {
    const cached = await cacheGet(TOKEN_CACHE_KEY);
    if (cached) return cached;

    const clientId = process.env.COPERNICUS_CLIENT_ID;
    const clientSecret = process.env.COPERNICUS_CLIENT_SECRET;
    if (!clientId || !clientSecret) throw new Error('Copernicus credentials not configured');

    const tokenUrl = 'https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token';
    const response = await fetch(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            client_id: clientId,
            client_secret: clientSecret,
            grant_type: 'client_credentials',
        }),
    });

    if (!response.ok) throw new Error(`Copernicus token failed: ${response.status}`);
    const data = await response.json();
    const token = data.access_token;

    await cacheSet(TOKEN_CACHE_KEY, token, TOKEN_TTL);
    return token;
}

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const zone = url.searchParams.get('zone') || 'durand';

    const zoneConfig = BORDER_ZONES[zone];
    if (!zoneConfig) {
        return new Response(JSON.stringify({ error: `Invalid zone. Valid: ${Object.keys(BORDER_ZONES).join(', ')}` }), {
            status: 400, headers: { 'Content-Type': 'application/json' },
        });
    }

    const cacheKey = `border:sentinel:${zone}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
        return new Response(JSON.stringify({ imagery: cached, zone: zoneConfig.name, cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const token = await getCopernicusToken();
        const [west, south, east, north] = zoneConfig.bbox;

        // Search for recent Sentinel-2 imagery
        const today = new Date().toISOString().split('T')[0];
        const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];

        const searchUrl = `https://catalogue.dataspace.copernicus.eu/odata/v1/Products?$filter=Collection/Name eq 'SENTINEL-2' and OData.CSC.Intersects(area=geography'SRID=4326;POLYGON((${west} ${south},${east} ${south},${east} ${north},${west} ${north},${west} ${south}))') and ContentDate/Start gt ${thirtyDaysAgo}T00:00:00.000Z and ContentDate/Start lt ${today}T23:59:59.999Z&$orderby=ContentDate/Start desc&$top=5`;

        const searchResponse = await fetch(searchUrl, {
            headers: { 'Authorization': `Bearer ${token}` },
        });

        let imagery = {
            zone: zoneConfig.name,
            bbox: zoneConfig.bbox,
            products: [],
            fetchedAt: new Date().toISOString(),
        };

        if (searchResponse.ok) {
            const searchData = await searchResponse.json();
            imagery.products = (searchData.value || []).map(p => ({
                id: p.Id,
                name: p.Name,
                date: p.ContentDate?.Start,
                cloudCover: p.CloudCover,
                size: p.ContentLength,
            }));
        }

        await cacheSet(cacheKey, imagery, 43200); // 12 hours

        return new Response(JSON.stringify({ imagery, zone: zoneConfig.name, cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch Sentinel data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'border' });
