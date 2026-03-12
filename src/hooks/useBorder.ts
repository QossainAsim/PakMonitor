// src/hooks/useBorder.ts — Hook for fetching border intelligence data
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useBorderStore } from '@/store/borderStore';

const AIRCRAFT_REFRESH = 2 * 60 * 1000; // 2 minutes

export function useBorder() {
    const store = useBorderStore();

    const fetchAircraft = useCallback(async () => {
        try {
            const res = await axios.get('/api/border/aircraft');
            store.setAircraft(res.data?.aircraft || []);
        } catch { /* silent */ }
    }, [store]);

    const fetchSentinel = useCallback(async (zone: string) => {
        store.setLoading(true);
        try {
            const res = await axios.get(`/api/border/sentinel?zone=${zone}`);
            store.setSentinelProducts(zone, res.data?.imagery?.products || []);
        } catch (err) {
            store.setError(err instanceof Error ? err.message : 'Failed to fetch Sentinel data');
        } finally {
            store.setLoading(false);
        }
    }, [store]);

    const fetchVessels = useCallback(async () => {
        try {
            const res = await axios.get('/api/border/vessels');
            store.setVesselData(res.data?.vessels || null);
        } catch { /* silent */ }
    }, [store]);

    useEffect(() => {
        fetchAircraft();
        fetchSentinel(store.activeZone);
        fetchVessels();
        const interval = setInterval(fetchAircraft, AIRCRAFT_REFRESH);
        return () => clearInterval(interval);
    }, [fetchAircraft, fetchSentinel, fetchVessels, store.activeZone]);

    return { ...store, fetchAircraft, fetchSentinel, fetchVessels };
}
