// src/hooks/useSecurity.ts — Hook for fetching security data
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useSecurityStore } from '@/store/securityStore';

const REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes

export function useSecurity() {
    const store = useSecurityStore();

    const fetchSecurity = useCallback(async () => {
        store.setLoading(true);
        try {
            const [acledRes, gdeltRes] = await Promise.allSettled([
                axios.get('/api/security/acled'),
                axios.get('/api/security/gdelt-events'),
            ]);

            if (acledRes.status === 'fulfilled') store.setACLEDEvents(acledRes.value?.data?.events || []);
            if (gdeltRes.status === 'fulfilled') store.setGDELTEvents(gdeltRes.value?.data?.events || []);
        } catch (err) {
            store.setError(err instanceof Error ? err.message : 'Failed to fetch security data');
        } finally {
            store.setLoading(false);
        }
    }, [store]);

    useEffect(() => {
        fetchSecurity();
        const interval = setInterval(fetchSecurity, REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchSecurity]);

    return { ...store, refetch: fetchSecurity };
}
