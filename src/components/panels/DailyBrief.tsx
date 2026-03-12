// src/components/panels/DailyBrief.tsx — AI-generated intelligence summary
import { useAI } from '@/hooks/useAI';
import { useMapStore, MODE_CONFIG } from '@/store/mapStore';

export default function DailyBrief() {
    const { dailyBrief, briefProvider, briefLoading, fetchDailyBrief } = useAI();
    const mode = useMapStore(s => s.mode);
    const modeConfig = MODE_CONFIG[mode];

    return (
        <div className="rounded-xl p-3 animate-fade-in"
            style={{ background: 'rgba(17, 24, 39, 0.8)', border: '1px solid rgba(30, 45, 64, 0.6)' }}>
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <span className="text-sm">🤖</span>
                    <h3 className="text-xs font-bold tracking-wider" style={{ color: modeConfig.color }}>
                        AI DAILY BRIEF
                    </h3>
                    {briefProvider && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-mono"
                            style={{ background: 'rgba(255,255,255,0.05)', color: '#64748b' }}>
                            {briefProvider}
                        </span>
                    )}
                </div>
                <button onClick={fetchDailyBrief} disabled={briefLoading}
                    className="text-[10px] px-2 py-1 rounded cursor-pointer transition-colors"
                    style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.05)' }}>
                    {briefLoading ? '⟳ Generating...' : '↻ Refresh'}
                </button>
            </div>

            {briefLoading && !dailyBrief ? (
                <div className="flex flex-col items-center py-6 gap-2">
                    <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                        style={{ borderColor: modeConfig.color, borderTopColor: 'transparent' }} />
                    <span className="text-[10px]" style={{ color: '#64748b' }}>Generating intelligence brief...</span>
                </div>
            ) : dailyBrief ? (
                <div className="text-xs leading-relaxed space-y-2" style={{ color: '#cbd5e1' }}>
                    {dailyBrief.split('\n\n').map((para, i) => (
                        <p key={i}>{para}</p>
                    ))}
                </div>
            ) : (
                <p className="text-xs py-4 text-center" style={{ color: '#64748b' }}>
                    Waiting for news data to generate brief...
                </p>
            )}
        </div>
    );
}
