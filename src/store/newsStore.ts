// src/store/newsStore.ts — News state management
import { create } from 'zustand';

export interface NewsArticle {
    id: string;
    title: string;
    url: string;
    source: string;
    author?: string;
    publishedAt: string;
    description?: string;
    image?: string;
    language: string;
    type: 'gdelt' | 'rss' | 'newsapi';
    tone?: number | null;
}

interface NewsState {
    articles: NewsArticle[];
    loading: boolean;
    error: string | null;
    lastFetch: number | null;
    sourceFilter: string | null;

    setArticles: (articles: NewsArticle[]) => void;
    addArticles: (articles: NewsArticle[]) => void;
    setLoading: (loading: boolean) => void;
    setError: (error: string | null) => void;
    setSourceFilter: (source: string | null) => void;
}

export const useNewsStore = create<NewsState>((set) => ({
    articles: [],
    loading: false,
    error: null,
    lastFetch: null,
    sourceFilter: null,

    setArticles: (articles) => set({ articles, lastFetch: Date.now(), error: null }),
    addArticles: (newArticles) => set((state) => {
        const existingIds = new Set(state.articles.map(a => a.id));
        const unique = newArticles.filter(a => !existingIds.has(a.id));
        return {
            articles: [...state.articles, ...unique].sort((a, b) =>
                new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
            )
        };
    }),
    setLoading: (loading) => set({ loading }),
    setError: (error) => set({ error }),
    setSourceFilter: (sourceFilter) => set({ sourceFilter }),
}));
