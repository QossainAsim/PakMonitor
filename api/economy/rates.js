// /api/economy/rates.js — OpenExchangeRates PKR exchange rates
import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_KEY = 'economy:rates';
const CACHE_TTL = 300; // 5 minutes

async function handler() {
    const cached = await cacheGet(CACHE_KEY);
    if (cached) {
        return new Response(JSON.stringify({ rates: cached, source: 'openexchangerates', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    const appId = process.env.OPENEXCHANGERATES_APP_ID;
    if (!appId) {
        return new Response(JSON.stringify({ error: 'OPENEXCHANGERATES_APP_ID not configured' }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const url = `https://openexchangerates.org/api/latest.json?app_id=${appId}&symbols=PKR,USD,SAR,AED,GBP,EUR,CNY`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`OXR returned ${response.status}`);
        const data = await response.json();

        const usdToPkr = data.rates?.PKR || 0;
        const rates = {
            base: 'USD',
            timestamp: data.timestamp,
            pkr: usdToPkr,
            conversions: {
                'USD/PKR': usdToPkr,
                'GBP/PKR': usdToPkr / (data.rates?.GBP || 1),
                'EUR/PKR': usdToPkr / (data.rates?.EUR || 1),
                'SAR/PKR': usdToPkr / (data.rates?.SAR || 1),
                'AED/PKR': usdToPkr / (data.rates?.AED || 1),
                'CNY/PKR': usdToPkr / (data.rates?.CNY || 1),
            },
            raw: data.rates,
            fetchedAt: new Date().toISOString(),
        };

        await cacheSet(CACHE_KEY, rates, CACHE_TTL);

        return new Response(JSON.stringify({ rates, source: 'openexchangerates', cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch rates', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'economy' });
