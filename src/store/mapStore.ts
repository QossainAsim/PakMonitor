// src/store/mapStore.ts — Central state management for map and dashboard
import { create } from 'zustand';

// ─── Types ───
export type DashboardMode = 'pakistan' | 'security' | 'economy' | 'climate';

export type MapLayer =
    | 'news'
    | 'security'
    | 'weather'
    | 'disaster'
    | 'economy'
    | 'aircraft'
    | 'border'
    | 'vessel';

export interface CityInfo {
    id: string;
    name: string;
    lat: number;
    lon: number;
    province: string;
}

export interface LayerConfig {
    id: MapLayer;
    label: string;
    color: string;
    icon: string;
}

// ─── City Data ───
export const CITIES: CityInfo[] = [
    { id: 'islamabad', name: 'Islamabad', lat: 33.6844, lon: 73.0479, province: 'ICT' },
    { id: 'lahore', name: 'Lahore', lat: 31.5204, lon: 74.3587, province: 'Punjab' },
    { id: 'karachi', name: 'Karachi', lat: 24.8607, lon: 67.0011, province: 'Sindh' },
    { id: 'peshawar', name: 'Peshawar', lat: 34.0151, lon: 71.5249, province: 'KP' },
    { id: 'quetta', name: 'Quetta', lat: 30.1798, lon: 66.9750, province: 'Balochistan' },
    { id: 'multan', name: 'Multan', lat: 30.1575, lon: 71.5249, province: 'Punjab' },
    { id: 'faisalabad', name: 'Faisalabad', lat: 31.4504, lon: 73.1350, province: 'Punjab' },
    { id: 'gwadar', name: 'Gwadar', lat: 25.1264, lon: 62.3225, province: 'Balochistan' },
    { id: 'pattoki', name: 'Pattoki', lat: 31.0181, lon: 73.8572, province: 'Punjab' },
];

// ─── Layer Definitions ───
export const LAYERS: LayerConfig[] = [
    { id: 'news', label: 'News', color: '#3b82f6', icon: '📰' },
    { id: 'security', label: 'Security', color: '#ef4444', icon: '🔴' },
    { id: 'weather', label: 'Weather', color: '#06b6d4', icon: '🌤️' },
    { id: 'disaster', label: 'Disasters', color: '#f97316', icon: '⚠️' },
    { id: 'economy', label: 'Economy', color: '#22c55e', icon: '📈' },
    { id: 'aircraft', label: 'Aircraft', color: '#eab308', icon: '✈️' },
    { id: 'border', label: 'Border/Sentinel', color: '#a855f7', icon: '🛰️' },
    { id: 'vessel', label: 'Vessels', color: '#14b8a6', icon: '🚢' },
];

// ─── Mode → Default Active Layers ───
export const MODE_LAYERS: Record<DashboardMode, MapLayer[]> = {
    pakistan: ['news', 'security', 'weather', 'disaster', 'economy', 'aircraft', 'border', 'vessel'],
    security: ['security', 'aircraft', 'border'],
    economy: ['economy'],
    climate: ['weather', 'disaster'],
};

// ─── Mode Config ───
export const MODE_CONFIG: Record<DashboardMode, { label: string; color: string; icon: string }> = {
    pakistan: { label: 'PAKISTAN', color: '#00c853', icon: '🇵🇰' },
    security: { label: 'SECURITY', color: '#ef4444', icon: '🛡️' },
    economy: { label: 'ECONOMY', color: '#22c55e', icon: '💹' },
    climate: { label: 'CLIMATE', color: '#06b6d4', icon: '🌊' },
};

// ─── Pakistan Center ───
export const PAKISTAN_CENTER: [number, number] = [30.3753, 69.3451];
export const PAKISTAN_ZOOM = 6;

// ─── Store ───
interface MapState {
    mode: DashboardMode;
    selectedCity: CityInfo | null;
    activeLayers: MapLayer[];
    center: [number, number];
    zoom: number;
    sidebarOpen: boolean;

    setMode: (mode: DashboardMode) => void;
    selectCity: (city: CityInfo | null) => void;
    toggleLayer: (layer: MapLayer) => void;
    setCenter: (center: [number, number]) => void;
    setZoom: (zoom: number) => void;
    toggleSidebar: () => void;
    resetView: () => void;
}

export const useMapStore = create<MapState>((set) => ({
    mode: 'pakistan',
    selectedCity: null,
    activeLayers: [...MODE_LAYERS.pakistan],
    center: PAKISTAN_CENTER,
    zoom: PAKISTAN_ZOOM,
    sidebarOpen: true,

    setMode: (mode) =>
        set({
            mode,
            activeLayers: [...MODE_LAYERS[mode]],
        }),

    selectCity: (city) =>
        set({
            selectedCity: city,
            center: city ? [city.lat, city.lon] : PAKISTAN_CENTER,
            zoom: city ? 12 : PAKISTAN_ZOOM,
        }),

    toggleLayer: (layer) =>
        set((state) => ({
            activeLayers: state.activeLayers.includes(layer)
                ? state.activeLayers.filter((l) => l !== layer)
                : [...state.activeLayers, layer],
        })),

    setCenter: (center) => set({ center }),
    setZoom: (zoom) => set({ zoom }),
    toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    resetView: () => set({ center: PAKISTAN_CENTER, zoom: PAKISTAN_ZOOM, selectedCity: null }),
}));
