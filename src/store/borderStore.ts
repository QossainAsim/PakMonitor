// src/store/borderStore.ts — Border intelligence state management
import { create } from 'zustand';

export interface Aircraft {
    icao24: string;
    callsign: string;
    origin: string;
    latitude: number;
    longitude: number;
    altitude: number;
    velocity: number;
    heading: number;
    onGround: boolean;
}

export interface SentinelProduct {
    id: string;
    name: string;
    date: string;
    cloudCover: number;
}

interface BorderState {
    aircraft: Aircraft[];
    sentinelProducts: Record<string, SentinelProduct[]>;
    vesselData: unknown;
    loading: boolean;
    activeZone: string;
    error: string | null;

    setAircraft: (aircraft: Aircraft[]) => void;
    setSentinelProducts: (zone: string, products: SentinelProduct[]) => void;
    setVesselData: (data: unknown) => void;
    setLoading: (loading: boolean) => void;
    setActiveZone: (zone: string) => void;
    setError: (error: string | null) => void;
}

export const useBorderStore = create<BorderState>((set) => ({
    aircraft: [],
    sentinelProducts: {},
    vesselData: null,
    loading: false,
    activeZone: 'durand',
    error: null,

    setAircraft: (aircraft) => set({ aircraft }),
    setSentinelProducts: (zone, products) => set((s) => ({
        sentinelProducts: { ...s.sentinelProducts, [zone]: products }
    })),
    setVesselData: (data) => set({ vesselData: data }),
    setLoading: (loading) => set({ loading }),
    setActiveZone: (zone) => set({ activeZone: zone }),
    setError: (error) => set({ error }),
}));
