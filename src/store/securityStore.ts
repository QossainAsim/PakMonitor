// src/store/securityStore.ts — Security state management
import { create } from 'zustand';

export interface ACLEDEvent {
    id: string;
    eventDate: string;
    eventType: string;
    subEventType: string;
    actor1: string;
    actor2: string;
    location: string;
    latitude: number | null;
    longitude: number | null;
    fatalities: number;
    notes: string;
    admin1?: string;
    admin2?: string;
}

export interface SecurityEvent {
    id: string;
    title: string;
    url: string;
    source: string;
    date: string;
    tone: number | null;
}

interface SecurityState {
    acledEvents: ACLEDEvent[];
    gdeltEvents: SecurityEvent[];
    loading: boolean;
    error: string | null;

    setACLEDEvents: (events: ACLEDEvent[]) => void;
    setGDELTEvents: (events: SecurityEvent[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
}

export const useSecurityStore = create<SecurityState>((set) => ({
    acledEvents: [],
    gdeltEvents: [],
    loading: false,
    error: null,

    setACLEDEvents: (events) => set({ acledEvents: events }),
    setGDELTEvents: (events) => set({ gdeltEvents: events }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
}));
