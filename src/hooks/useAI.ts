// src/hooks/useAI.ts — Hook for AI summarization and threat classification
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAIStore } from '@/store/aiStore';
import { useNewsStore } from '@/store/newsStore';
import { useMapStore } from '@/store/mapStore';

export function useAI() {
    const { dailyBrief, briefProvider, briefMode, briefLoading, threatLevel, threatLoading,
        setDailyBrief, setBriefLoading, setThreatLevel, setThreatLoading } = useAIStore();
    const articles = useNewsStore(s => s.articles);
    const mode = useMapStore(s => s.mode);

    const fetchDailyBrief = useCallback(async () => {
        setBriefLoading(true);
        try {
            const headlines = articles.slice(0, 30).map(a => a.title);
            const res = await axios.post(`/api/ai/summarize?mode=${mode}`, { headlines });
            setDailyBrief(res.data?.summary || null, res.data?.provider);
        } catch {
            setDailyBrief(null);
        } finally {
            setBriefLoading(false);
        }
    }, [articles, mode, setDailyBrief, setBriefLoading]);

    const classifyThreats = useCallback(async () => {
        if (articles.length === 0) return;
        setThreatLoading(true);
        try {
            const headlines = articles.slice(0, 15).map(a => a.title);
            const res = await axios.post('/api/ai/classify', { headlines });
            if (res.data?.overallThreat) setThreatLevel(res.data.overallThreat);
        } catch { /* silent */ } finally {
            setThreatLoading(false);
        }
    }, [articles, setThreatLevel, setThreatLoading]);

    useEffect(() => {
        if (articles.length > 0) {
            fetchDailyBrief();
            classifyThreats();
        }
    }, [mode]); // Re-run when mode changes

    return {
        dailyBrief, briefProvider, briefMode, briefLoading, threatLevel, threatLoading,
        fetchDailyBrief, classifyThreats,
    };
}
