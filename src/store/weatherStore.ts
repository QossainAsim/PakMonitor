// src/store/weatherStore.ts — Weather state management
import { create } from 'zustand';

export interface CityWeather {
    city: string;
    lat: number;
    lon: number;
    current: {
        temperature: number;
        humidity: number;
        windSpeed: number;
        weatherCode: number;
        weatherDescription: string;
        precipitation: number;
    };
    hourly?: {
        time: string[];
        temperature: number[];
    };
    cached?: boolean;
    fetchedAt?: string;
}

export interface DisasterEvent {
    id: string;
    title: string;
    categories: { id: string; title: string }[];
    geometry: { date: string; type: string; coordinates: number[] }[];
}

export interface ReliefWebDisaster {
    id: string;
    name: string;
    date: string;
    type: string;
    status: string;
}

interface WeatherState {
    cityWeather: CityWeather[];
    disasters: DisasterEvent[];
    reliefWebDisasters: ReliefWebDisaster[];
    loading: boolean;
    error: string | null;

    setCityWeather: (data: CityWeather[]) => void;
    setDisasters: (events: DisasterEvent[]) => void;
    setReliefWebDisasters: (disasters: ReliefWebDisaster[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useWeatherStore = create<WeatherState>((set) => ({
    cityWeather: [],
    disasters: [],
    reliefWebDisasters: [],
    loading: false,
    error: null,

    setCityWeather: (data) => set({ cityWeather: data }),
    setDisasters: (events) => set({ disasters: events }),
    setReliefWebDisasters: (disasters) => set({ reliefWebDisasters: disasters }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
