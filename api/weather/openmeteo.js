// /api/weather/openmeteo.js — Open-Meteo weather for all 9 Pakistan cities
// NO API KEY NEEDED — free public API
// Fetches all cities in parallel

import { withSecurity } from '../_security.js';
import { cacheGet, cacheSet } from '../_cache.js';

const CACHE_TTL = 1800; // 30 minutes

const CITIES = [
    { id: 'islamabad', lat: 33.6844, lon: 73.0479 },
    { id: 'lahore', lat: 31.5204, lon: 74.3587 },
    { id: 'karachi', lat: 24.8607, lon: 67.0011 },
    { id: 'peshawar', lat: 34.0151, lon: 71.5249 },
    { id: 'quetta', lat: 30.1798, lon: 66.9750 },
    { id: 'multan', lat: 30.1575, lon: 71.5249 },
    { id: 'faisalabad', lat: 31.4504, lon: 73.1350 },
    { id: 'gwadar', lat: 25.1264, lon: 62.3225 },
    { id: 'pattoki', lat: 31.0181, lon: 73.8572 },
];

// WMO weather codes → descriptions
const WEATHER_CODES = {
    0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
    45: 'Fog', 48: 'Depositing rime fog',
    51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
    61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
    71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
    80: 'Slight showers', 81: 'Moderate showers', 82: 'Violent showers',
    95: 'Thunderstorm', 96: 'Thunderstorm + hail', 99: 'Thunderstorm + heavy hail',
};

async function handler(req) {
    const url = new URL(req.url, 'http://localhost');
    const cityParam = url.searchParams.get('city');

    const citiesToFetch = cityParam
        ? CITIES.filter(c => c.id === cityParam.toLowerCase())
        : CITIES;

    if (citiesToFetch.length === 0) {
        return new Response(JSON.stringify({ error: 'Invalid city' }), {
            status: 400, headers: { 'Content-Type': 'application/json' },
        });
    }

    const results = await Promise.allSettled(
        citiesToFetch.map(async (city) => {
            const cacheKey = `weather:${city.id}`;
            const cached = await cacheGet(cacheKey);
            if (cached) return { ...cached, cached: true };

            const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,precipitation&hourly=temperature_2m&forecast_days=5&timezone=Asia/Karachi`;

            const response = await fetch(apiUrl);
            if (!response.ok) throw new Error(`Open-Meteo returned ${response.status}`);
            const data = await response.json();

            const weatherData = {
                city: city.id,
                lat: city.lat,
                lon: city.lon,
                current: {
                    temperature: data.current?.temperature_2m,
                    humidity: data.current?.relative_humidity_2m,
                    windSpeed: data.current?.wind_speed_10m,
                    weatherCode: data.current?.weather_code,
                    weatherDescription: WEATHER_CODES[data.current?.weather_code] || 'Unknown',
                    precipitation: data.current?.precipitation,
                },
                hourly: {
                    time: data.hourly?.time?.slice(0, 48) || [],
                    temperature: data.hourly?.temperature_2m?.slice(0, 48) || [],
                },
                fetchedAt: new Date().toISOString(),
            };

            await cacheSet(cacheKey, weatherData, CACHE_TTL);
            return { ...weatherData, cached: false };
        })
    );

    const weather = results
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value);

    const errors = results
        .filter(r => r.status === 'rejected')
        .map(r => r.reason?.message);

    return new Response(JSON.stringify({ weather, errors, count: weather.length }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
    });
}

export default withSecurity(handler, { category: 'weather', validateParams: ['city'] });
