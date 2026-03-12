// src/hooks/useEconomy.ts — Hook for fetching economy data
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useEconomyStore } from '@/store/economyStore';

const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

export function useEconomy() {
    const store = useEconomyStore();

    const fetchEconomy = useCallback(async () => {
        store.setLoading(true);
        try {
            const [ratesRes, psxRes, ograRes, fredRes] = await Promise.allSettled([
                axios.get('/api/economy/rates'),
                axios.get('/api/economy/psx'),
                axios.get('/api/economy/ogra'),
                axios.get('/api/economy/fred'),
            ]);

            if (ratesRes.status === 'fulfilled') store.setRates(ratesRes.value?.data?.rates);
            if (psxRes.status === 'fulfilled') store.setPsx(psxRes.value?.data?.psx);
            if (ograRes.status === 'fulfilled') store.setFuelPrices(ograRes.value?.data?.prices);
            if (fredRes.status === 'fulfilled') store.setInflation(fredRes.value?.data?.inflation?.data || []);
        } catch (err) {
            store.setError(err instanceof Error ? err.message : 'Failed to fetch economy data');
        } finally {
            store.setLoading(false);
        }
    }, [store]);

    useEffect(() => {
        fetchEconomy();
        const interval = setInterval(fetchEconomy, REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchEconomy]);

    return { ...store, refetch: fetchEconomy };
}
