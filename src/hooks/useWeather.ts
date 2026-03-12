// src/hooks/useWeather.ts — Hook for fetching weather data
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useWeatherStore } from '@/store/weatherStore';

const REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes

export function useWeather() {
    const store = useWeatherStore();

    const fetchWeather = useCallback(async () => {
        store.setLoading(true);
        store.setError(null);
        try {
            const [weatherRes, eonetRes, reliefRes] = await Promise.allSettled([
                axios.get('/api/weather/openmeteo'),
                axios.get('/api/weather/eonet'),
                axios.get('/api/weather/reliefweb'),
            ]);

            if (weatherRes.status === 'fulfilled') store.setCityWeather(weatherRes.value?.data?.weather || []);
            if (eonetRes.status === 'fulfilled') store.setDisasters(eonetRes.value?.data?.events || []);
            if (reliefRes.status === 'fulfilled') store.setReliefWebDisasters(reliefRes.value?.data?.disasters || []);
        } catch (err) {
            store.setError(err instanceof Error ? err.message : 'Failed to fetch weather');
        } finally {
            store.setLoading(false);
        }
    }, [store]);

    useEffect(() => {
        fetchWeather();
        const interval = setInterval(fetchWeather, REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchWeather]);

    return { ...store, refetch: fetchWeather };
}
