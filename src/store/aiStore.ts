// src/store/aiStore.ts — AI state management
import { create } from 'zustand';

interface AIState {
    dailyBrief: string | null;
    briefProvider: string | null;
    briefMode: string;
    briefLoading: boolean;
    threatLevel: 'critical' | 'high' | 'medium' | 'low';
    threatLoading: boolean;

    setDailyBrief: (brief: string | null, provider?: string | null) => void;
    setBriefMode: (mode: string) => void;
    setBriefLoading: (loading: boolean) => void;
    setThreatLevel: (level: 'critical' | 'high' | 'medium' | 'low') => void;
    setThreatLoading: (loading: boolean) => void;
}

export const useAIStore = create<AIState>((set) => ({
    dailyBrief: null,
    briefProvider: null,
    briefMode: 'pakistan',
    briefLoading: false,
    threatLevel: 'low',
    threatLoading: false,

    setDailyBrief: (brief, provider = null) => set({ dailyBrief: brief, briefProvider: provider }),
    setBriefMode: (mode) => set({ briefMode: mode }),
    setBriefLoading: (loading) => set({ briefLoading: loading }),
    setThreatLevel: (level) => set({ threatLevel: level }),
    setThreatLoading: (loading) => set({ threatLoading: loading }),
}));
