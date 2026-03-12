// src/components/panels/SecurityPanel.tsx — Security intelligence feed
import { useSecurity } from '@/hooks/useSecurity';

const EVENT_TYPE_COLORS: Record<string, string> = {
    'Battles': '#ef4444',
    'Violence against civilians': '#dc2626',
    'Explosions/Remote violence': '#f97316',
    'Protests': '#eab308',
    'Riots': '#f59e0b',
    'Strategic developments': '#3b82f6',
};

function getFatalitySize(fatalities: number): string {
    if (fatalities >= 10) return '🔴🔴🔴';
    if (fatalities >= 5) return '🔴🔴';
    if (fatalities >= 1) return '🔴';
    return '⚪';
}

export default function SecurityPanel() {
    const { acledEvents, gdeltEvents, loading, refetch } = useSecurity();

    return (
        <div className="flex flex-col h-full">
            <div className="p-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(30, 45, 64, 0.6)' }}>
                <div className="flex items-center gap-2">
                    <span className="text-lg">🛡️</span>
                    <h2 className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>SECURITY</h2>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
                        style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
                        {acledEvents.length + gdeltEvents.length}
                    </span>
                </div>
                <button onClick={refetch} disabled={loading}
                    className="text-xs px-2 py-1 rounded cursor-pointer"
                    style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.05)' }}>
                    {loading ? '⟳...' : '↻'}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
                {loading && acledEvents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-2">
                        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                            style={{ borderColor: '#ef4444', borderTopColor: 'transparent' }} />
                    </div>
                ) : (
                    <>
                        {/* ACLED events */}
                        {acledEvents.length > 0 && (
                            <div>
                                <h3 className="text-[10px] font-semibold tracking-wider mb-1.5" style={{ color: '#ef4444' }}>
                                    ACLED CONFLICT EVENTS
                                </h3>
                                {acledEvents.slice(0, 30).map(event => (
                                    <div key={event.id} className="rounded-lg p-2 mb-1.5 animate-fade-in"
                                        style={{
                                            background: 'rgba(239, 68, 68, 0.05)',
                                            border: `1px solid ${(EVENT_TYPE_COLORS[event.eventType] || '#ef4444')}22`,
                                        }}>
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <div className="text-[10px] font-semibold px-1.5 py-0.5 rounded inline-block mb-1"
                                                    style={{
                                                        background: `${EVENT_TYPE_COLORS[event.eventType] || '#ef4444'}20`,
                                                        color: EVENT_TYPE_COLORS[event.eventType] || '#ef4444',
                                                    }}>
                                                    {event.eventType}
                                                </div>
                                                <div className="text-xs font-medium" style={{ color: '#e2e8f0' }}>
                                                    {event.location}
                                                    {event.admin1 && <span style={{ color: '#64748b' }}>, {event.admin1}</span>}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-[10px]">{getFatalitySize(event.fatalities)}</div>
                                                {event.fatalities > 0 && (
                                                    <div className="text-[10px] font-bold" style={{ color: '#ef4444' }}>
                                                        {event.fatalities} killed
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        {event.notes && (
                                            <p className="text-[10px] mt-1 leading-relaxed" style={{ color: '#94a3b8' }}>
                                                {event.notes.substring(0, 200)}
                                            </p>
                                        )}
                                        <div className="flex gap-2 mt-1 text-[9px]" style={{ color: '#64748b' }}>
                                            <span>{event.eventDate}</span>
                                            {event.actor1 && <span>· {event.actor1}</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* GDELT security events */}
                        {gdeltEvents.length > 0 && (
                            <div>
                                <h3 className="text-[10px] font-semibold tracking-wider mb-1.5" style={{ color: '#f97316' }}>
                                    SECURITY NEWS
                                </h3>
                                {gdeltEvents.slice(0, 20).map(event => (
                                    <div key={event.id} className="rounded-lg p-2 mb-1"
                                        style={{ background: 'rgba(249, 115, 22, 0.04)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                        <a href={event.url} target="_blank" rel="noopener noreferrer"
                                            className="text-xs font-medium block" style={{ color: '#e2e8f0' }}>
                                            {event.title}
                                        </a>
                                        <div className="flex gap-2 mt-0.5 text-[10px]" style={{ color: '#64748b' }}>
                                            <span>{event.source}</span>
                                            {event.tone !== null && (
                                                <span style={{ color: event.tone < -2 ? '#ef4444' : event.tone > 2 ? '#22c55e' : '#f59e0b' }}>
                                                    Tone: {event.tone.toFixed(1)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
