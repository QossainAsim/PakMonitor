// src/components/panels/NewsPanel.tsx — News feed sidebar panel
import { useState } from 'react';
import { useNews } from '@/hooks/useNews';
import { useNewsStore } from '@/store/newsStore';

const SOURCE_FILTERS = [
    { label: 'All', value: null },
    { label: 'GDELT', value: 'gdelt' },
    { label: 'RSS', value: 'rss' },
    { label: 'NewsAPI', value: 'newsapi' },
];

function timeAgo(dateStr: string): string {
    const now = Date.now();
    const then = new Date(dateStr).getTime();
    const diff = now - then;
    if (isNaN(diff) || diff < 0) return '';
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
}

function getToneColor(tone: number | null | undefined): string {
    if (tone === null || tone === undefined) return '#64748b';
    if (tone > 2) return '#22c55e';
    if (tone < -2) return '#ef4444';
    return '#f59e0b';
}

export default function NewsPanel() {
    const { articles, loading, error, refetch } = useNews();
    const { sourceFilter, setSourceFilter } = useNewsStore();
    const [expanded, setExpanded] = useState<string | null>(null);

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(30, 45, 64, 0.6)' }}>
                <div className="flex items-center gap-2">
                    <span className="text-lg">📰</span>
                    <h2 className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>NEWS FEED</h2>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono font-medium"
                        style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
                        {articles.length}
                    </span>
                </div>
                <button onClick={refetch} disabled={loading}
                    className="text-xs px-2 py-1 rounded transition-colors cursor-pointer"
                    style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.05)' }}>
                    {loading ? '⟳ Loading...' : '↻ Refresh'}
                </button>
            </div>

            {/* Source filters */}
            <div className="px-3 py-2 flex gap-1" style={{ borderBottom: '1px solid rgba(30, 45, 64, 0.4)' }}>
                {SOURCE_FILTERS.map(f => (
                    <button key={f.label} onClick={() => setSourceFilter(f.value)}
                        className="text-[10px] px-2 py-1 rounded-md font-medium transition-all cursor-pointer"
                        style={{
                            background: sourceFilter === f.value ? 'rgba(59, 130, 246, 0.15)' : 'transparent',
                            color: sourceFilter === f.value ? '#3b82f6' : '#64748b',
                            border: `1px solid ${sourceFilter === f.value ? 'rgba(59, 130, 246, 0.3)' : 'transparent'}`,
                        }}>
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Error */}
            {error && (
                <div className="mx-3 mt-2 p-2 rounded text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>
                    ⚠ {error}
                </div>
            )}

            {/* Articles list */}
            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
                {loading && articles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-2">
                        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#3b82f6', borderTopColor: 'transparent' }} />
                        <span className="text-xs" style={{ color: '#64748b' }}>Loading news feeds...</span>
                    </div>
                ) : articles.length === 0 ? (
                    <div className="text-center py-8 text-xs" style={{ color: '#64748b' }}>No articles found</div>
                ) : (
                    articles.slice(0, 100).map((article) => (
                        <article key={article.id}
                            className="rounded-lg p-2.5 transition-all duration-200 cursor-pointer animate-fade-in"
                            style={{
                                background: expanded === article.id ? 'rgba(59, 130, 246, 0.08)' : 'rgba(26, 35, 50, 0.5)',
                                border: `1px solid ${expanded === article.id ? 'rgba(59, 130, 246, 0.2)' : 'rgba(30, 45, 64, 0.4)'}`,
                            }}
                            onClick={() => setExpanded(expanded === article.id ? null : article.id)}
                            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(59, 130, 246, 0.08)'; }}
                            onMouseLeave={(e) => { if (expanded !== article.id) e.currentTarget.style.background = 'rgba(26, 35, 50, 0.5)'; }}
                        >
                            <div className="flex items-start justify-between gap-2">
                                <h3 className="text-xs font-medium leading-relaxed flex-1" style={{ color: '#e2e8f0' }}>
                                    {article.title}
                                </h3>
                                {article.tone !== undefined && article.tone !== null && (
                                    <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1"
                                        style={{ background: getToneColor(article.tone) }}
                                        title={`Tone: ${article.tone?.toFixed(1)}`} />
                                )}
                            </div>

                            <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-[10px] font-medium" style={{ color: '#3b82f6' }}>{article.source}</span>
                                <span className="text-[10px]" style={{ color: '#475569' }}>·</span>
                                <span className="text-[10px]" style={{ color: '#64748b' }}>{timeAgo(article.publishedAt)}</span>
                                <span className="text-[10px] px-1 rounded ml-auto"
                                    style={{ background: 'rgba(255,255,255,0.05)', color: '#475569' }}>
                                    {article.type}
                                </span>
                            </div>

                            {expanded === article.id && article.description && (
                                <div className="mt-2 pt-2" style={{ borderTop: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                    <p className="text-[11px] leading-relaxed" style={{ color: '#94a3b8' }}>
                                        {article.description}
                                    </p>
                                    <a href={article.url} target="_blank" rel="noopener noreferrer"
                                        className="inline-block mt-2 text-[10px] font-medium transition-colors"
                                        style={{ color: '#3b82f6' }}
                                        onClick={(e) => e.stopPropagation()}>
                                        Read full article →
                                    </a>
                                </div>
                            )}
                        </article>
                    ))
                )}
            </div>
        </div>
    );
}
