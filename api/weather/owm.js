// /api/weather/owm.js — OpenWeatherMap current weather
// Requires OPENWEATHER_API_KEY

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_TTL = 1800; // 30 minutes

const VALID_CITIES = ['islamabad', 'lahore', 'karachi', 'peshawar', 'quetta', 'multan', 'faisalabad', 'gwadar', 'pattoki'];

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const city = url.searchParams.get('city')?.toLowerCase();

    if (!city || !VALID_CITIES.includes(city)) {
        return new Response(JSON.stringify({ error: 'Invalid or missing city parameter' }), {
            status: 400, headers: { 'Content-Type': 'application/json' },
        });
    }

    const cacheKey = `weather:owm:${city}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
        return new Response(JSON.stringify({ weather: cached, source: 'owm', cached: true }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
        return new Response(JSON.stringify({ error: 'OPENWEATHER_API_KEY not configured' }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }

    try {
        const owmUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)},PK&appid=${apiKey}&units=metric`;
        const response = await fetch(owmUrl);
        if (!response.ok) throw new Error(`OWM returned ${response.status}`);
        const data = await response.json();

        const weather = {
            city,
            temperature: data.main?.temp,
            feelsLike: data.main?.feels_like,
            tempMin: data.main?.temp_min,
            tempMax: data.main?.temp_max,
            humidity: data.main?.humidity,
            pressure: data.main?.pressure,
            windSpeed: data.wind?.speed,
            windDeg: data.wind?.deg,
            description: data.weather?.[0]?.description || '',
            icon: data.weather?.[0]?.icon || '',
            visibility: data.visibility,
            clouds: data.clouds?.all,
            sunrise: data.sys?.sunrise,
            sunset: data.sys?.sunset,
            fetchedAt: new Date().toISOString(),
        };

        await cacheSet(cacheKey, weather, CACHE_TTL);

        return new Response(JSON.stringify({ weather, source: 'owm', cached: false }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
        });
    } catch (err) {
        return new Response(JSON.stringify({ error: 'Failed to fetch OWM data', detail: err.message }), {
            status: 500, headers: { 'Content-Type': 'application/json' },
        });
    }
}

export default withSecurity(handler, { category: 'weather', validateParams: ['city'] });
