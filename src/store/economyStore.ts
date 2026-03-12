// src/store/economyStore.ts — Economy state management
import { create } from 'zustand';

export interface ExchangeRates {
    base: string;
    pkr: number;
    conversions: Record<string, number>;
    timestamp?: number;
}

export interface PSXData {
    index: string;
    value: number | null;
    change: number | null;
    timestamp: string;
}

export interface InflationPoint {
    date: string;
    value: number;
}

interface EconomyState {
    rates: ExchangeRates | null;
    psx: PSXData | null;
    fuelPrices: Record<string, number | null> | null;
    inflation: InflationPoint[];
    loading: boolean;
    error: string | null;

    setRates: (rates: ExchangeRates) => void;
    setPsx: (psx: PSXData) => void;
    setFuelPrices: (prices: Record<string, number | null>) => void;
    setInflation: (data: InflationPoint[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useEconomyStore = create<EconomyState>((set) => ({
    rates: null,
    psx: null,
    fuelPrices: null,
    inflation: [],
    loading: false,
    error: null,

    setRates: (rates) => set({ rates }),
    setPsx: (psx) => set({ psx }),
    setFuelPrices: (prices) => set({ fuelPrices: prices }),
    setInflation: (data) => set({ inflation: data }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
