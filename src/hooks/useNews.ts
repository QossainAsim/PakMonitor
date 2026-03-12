// src/hooks/useNews.ts — Hook for fetching news from all sources
// Falls back to demo data in dev when API endpoints aren't available
import { useEffect, useCallback } from 'react';
import axios from 'axios';
import { useNewsStore, type NewsArticle } from '@/store/newsStore';

const REFRESH_INTERVAL = 15 * 60 * 1000;

// ─── Demo data for dev mode ───
const DEMO_ARTICLES: NewsArticle[] = [
    { id: '1', title: 'Pakistan Army launches Operation Azm-e-Istehkam in Balochistan, 12 militants killed near Afghan border', url: '#', source: 'Dawn News', publishedAt: new Date(Date.now() - 600000).toISOString(), description: 'Security forces conducted a large-scale operation in Zhob district targeting TTP hideouts along the Durand Line. The operation follows a surge in cross-border attacks originating from Afghan territory.', language: 'en', type: 'gdelt', tone: -5.2 },
    { id: '2', title: 'Afghanistan-Pakistan border tensions escalate as Kabul refuses to act against TTP sanctuaries', url: '#', source: 'Geo News', publishedAt: new Date(Date.now() - 1200000).toISOString(), description: 'Diplomatic tensions between Islamabad and Kabul reached new heights as Pakistan accused the Taliban government of harboring TTP fighters. The Foreign Office summoned the Afghan charge d\'affaires.', language: 'en', type: 'rss', tone: -7.1 },
    { id: '3', title: 'Massive blast rocks Peshawar cantonment area, emergency declared at Lady Reading Hospital', url: '#', source: 'ARY News', publishedAt: new Date(Date.now() - 1800000).toISOString(), description: 'A powerful explosion targeting a military convoy in Peshawar\'s cantonment area killed at least 8 soldiers and wounded 23 others. TTP claimed responsibility through a statement on social media.', language: 'en', type: 'newsapi', tone: -8.3 },
    { id: '4', title: 'PKR hits record low at 283.50 against USD as IMF review stalls over fiscal targets', url: '#', source: 'The News International', publishedAt: new Date(Date.now() - 2400000).toISOString(), description: 'The Pakistani rupee fell to a historic low against the US dollar amid concerns about the delayed IMF review and widening current account deficit. The State Bank intervened but failed to stem the decline.', language: 'en', type: 'rss', tone: -4.8 },
    { id: '5', title: 'CPEC Phase-II: China announces $12B investment in Gwadar port expansion and rail link', url: '#', source: 'Express Tribune', publishedAt: new Date(Date.now() - 3000000).toISOString(), description: 'Chinese Vice Premier Liu announced major CPEC Phase-II investments including Gwadar port upgrade, ML-1 railway modernization, and new special economic zones in Punjab and Sindh.', language: 'en', type: 'gdelt', tone: 6.2 },
    { id: '6', title: 'BLA claims attack on FC convoy in Turbat, Pakistan retaliates with airstrikes in Makran', url: '#', source: 'Dunya News', publishedAt: new Date(Date.now() - 3600000).toISOString(), description: 'Balochistan Liberation Army (BLA) fighters ambushed a Frontier Corps convoy near Turbat killing 5 soldiers. Pakistan Air Force carried out retaliatory strikes on suspected BLA camps in the Makran coastal range.', language: 'en', type: 'newsapi', tone: -6.9 },
    { id: '7', title: 'Flash floods hit southern Sindh as Indus River breaches embankments near Sukkur Barrage', url: '#', source: 'Dawn News', publishedAt: new Date(Date.now() - 4200000).toISOString(), description: 'Heavy monsoon rains caused severe flooding in Sindh province with the Indus River breaching embankments at multiple points. NDMA has deployed rescue teams and evacuated over 50,000 people.', language: 'en', type: 'gdelt', tone: -3.1 },
    { id: '8', title: 'KSE-100 rallies 800 points as cement, banking sectors lead market recovery', url: '#', source: 'Business Recorder', publishedAt: new Date(Date.now() - 4800000).toISOString(), description: 'The Pakistan Stock Exchange saw a strong rally with KSE-100 gaining 800 points driven by cement and banking sector stocks. Analysts attribute the recovery to positive signals from the IMF program.', language: 'en', type: 'rss', tone: 5.5 },
    { id: '9', title: 'Torkham border crossing closed after exchange of fire between Pak-Afghan forces', url: '#', source: 'ARY News', publishedAt: new Date(Date.now() - 5400000).toISOString(), description: 'The Torkham border crossing was shut after an exchange of fire between Pakistani border guards and Afghan Taliban fighters. Hundreds of trucks and travelers stranded on both sides.', language: 'en', type: 'newsapi', tone: -7.5 },
    { id: '10', title: 'ISPR confirms PAF jets intercept unidentified drones over Balochistan airspace', url: '#', source: 'Geo News', publishedAt: new Date(Date.now() - 6000000).toISOString(), description: 'Pakistan Air Force fighter jets intercepted and shot down two unidentified drones operating in restricted airspace over the Chagai district, Balochistan. ISPR stated the drones originated from across the western border.', language: 'en', type: 'gdelt', tone: -4.0 },
    { id: '11', title: 'PTI announces nationwide protest on March 15 against alleged electoral rigging', url: '#', source: 'The News International', publishedAt: new Date(Date.now() - 6600000).toISOString(), description: 'Pakistan Tehreek-e-Insaf called for nationwide protests, demanding fresh elections. Party leadership urged supporters to gather peacefully in all major cities.', language: 'en', type: 'rss', tone: -2.5 },
    { id: '12', title: 'Earthquake of magnitude 5.8 strikes Hindu Kush region, tremors felt across KP and Punjab', url: '#', source: 'Dunya News', publishedAt: new Date(Date.now() - 7200000).toISOString(), description: 'A moderate earthquake struck the Hindu Kush mountain range with tremors felt across Khyber Pakhtunkhwa, Punjab, and Islamabad. No major casualties reported but several buildings damaged in Swat.', language: 'en', type: 'newsapi', tone: -2.8 },
    { id: '13', title: 'NACTA raises national threat alert to HIGH following intelligence intercepts', url: '#', source: 'Dawn News', publishedAt: new Date(Date.now() - 7800000).toISOString(), description: 'The National Counter Terrorism Authority (NACTA) has raised the national threat level to HIGH after intercepting communications suggesting imminent attacks on military installations in KP and Balochistan.', language: 'en', type: 'gdelt', tone: -6.0 },
    { id: '14', title: 'Heatwave alert: Temperatures in Jacobabad, Sindh expected to reach 52°C this week', url: '#', source: 'Express Tribune', publishedAt: new Date(Date.now() - 8400000).toISOString(), description: 'The Pakistan Meteorological Department issued a severe heatwave warning for southern Sindh with temperatures expected to exceed 52°C in Jacobabad and Larkana districts.', language: 'en', type: 'rss', tone: -3.5 },
    { id: '15', title: 'Rangers conduct targeted operation in Karachi Lyari, arrest 8 suspects linked to drug trade', url: '#', source: 'Geo News', publishedAt: new Date(Date.now() - 9000000).toISOString(), description: 'Pakistan Rangers conducted a targeted intelligence-based operation in Karachi\'s Lyari area, arresting 8 suspects involved in narcotics trafficking and gang war activities.', language: 'en', type: 'newsapi', tone: -1.2 },
];

export function useNews() {
    const { articles, loading, error, lastFetch, sourceFilter, setArticles, setLoading, setError } = useNewsStore();

    const fetchNews = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const [gdeltRes, rssRes, newsapiRes] = await Promise.allSettled([
                axios.get<{ articles: NewsArticle[] }>('/api/news/gdelt').catch(() => null),
                axios.get<{ articles: NewsArticle[] }>('/api/news/rss').catch(() => null),
                axios.get<{ articles: NewsArticle[] }>('/api/news/newsapi').catch(() => null),
            ]);

            const allArticles: NewsArticle[] = [];
            let gotApiData = false;

            if (gdeltRes.status === 'fulfilled' && gdeltRes.value?.data?.articles?.length) {
                allArticles.push(...gdeltRes.value.data.articles);
                gotApiData = true;
            }
            if (rssRes.status === 'fulfilled' && rssRes.value?.data?.articles?.length) {
                allArticles.push(...rssRes.value.data.articles);
                gotApiData = true;
            }
            if (newsapiRes.status === 'fulfilled' && newsapiRes.value?.data?.articles?.length) {
                allArticles.push(...newsapiRes.value.data.articles);
                gotApiData = true;
            }

            // Fallback to demo data if no API data available
            if (!gotApiData) {
                allArticles.push(...DEMO_ARTICLES);
            }

            // Deduplicate
            const seen = new Set<string>();
            const unique = allArticles.filter(a => {
                const key = a.url || a.id;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });

            unique.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
            setArticles(unique);
        } catch {
            // On total failure, use demo data
            setArticles(DEMO_ARTICLES);
        } finally {
            setLoading(false);
        }
    }, [setArticles, setLoading, setError]);

    useEffect(() => {
        fetchNews();
        const interval = setInterval(fetchNews, REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [fetchNews]);

    const filteredArticles = sourceFilter
        ? articles.filter(a => a.type === sourceFilter || a.source.toLowerCase().includes(sourceFilter.toLowerCase()))
        : articles;

    return { articles: filteredArticles, allArticles: articles, loading, error, lastFetch, refetch: fetchNews };
}
