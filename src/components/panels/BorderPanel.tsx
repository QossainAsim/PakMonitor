// src/components/panels/BorderPanel.tsx — Border & satellite intelligence panel
import { useBorder } from '@/hooks/useBorder';

const ZONES = [
    { id: 'durand', label: 'Durand Line', icon: '🏔️' },
    { id: 'loc', label: 'Line of Control', icon: '⚔️' },
    { id: 'iran', label: 'Iran Border', icon: '🏜️' },
    { id: 'coast', label: 'Coastal Zone', icon: '🌊' },
];

export default function BorderPanel() {
    const { aircraft, sentinelProducts, loading, activeZone, setActiveZone, fetchSentinel } = useBorder();

    return (
        <div className="flex flex-col h-full">
            <div className="p-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(30, 45, 64, 0.6)' }}>
                <div className="flex items-center gap-2">
                    <span className="text-lg">🛰️</span>
                    <h2 className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>BORDER INTEL</h2>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
                {/* Aircraft tracking */}
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <h3 className="text-[10px] font-semibold tracking-wider" style={{ color: '#eab308' }}>
                            ✈️ AIRCRAFT TRACKING
                        </h3>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-mono"
                            style={{ background: 'rgba(234, 179, 8, 0.15)', color: '#eab308' }}>
                            {aircraft.length} tracked
                        </span>
                    </div>

                    <div className="space-y-1 max-h-36 overflow-y-auto">
                        {aircraft.length === 0 ? (
                            <div className="text-[10px] text-center py-3" style={{ color: '#64748b' }}>
                                No aircraft detected in Pakistan airspace
                            </div>
                        ) : (
                            aircraft.slice(0, 15).map(a => (
                                <div key={a.icao24} className="rounded p-1.5 flex items-center justify-between"
                                    style={{ background: 'rgba(234, 179, 8, 0.04)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                    <div>
                                        <span className="text-[11px] font-mono font-medium" style={{ color: '#eab308' }}>
                                            {a.callsign || a.icao24}
                                        </span>
                                        <span className="text-[9px] ml-2" style={{ color: '#64748b' }}>
                                            {a.origin || '??'}
                                        </span>
                                    </div>
                                    <div className="text-[9px] flex gap-2" style={{ color: '#94a3b8' }}>
                                        <span>ALT {Math.round(a.altitude || 0)}m</span>
                                        <span>SPD {Math.round((a.velocity || 0) * 3.6)}km/h</span>
                                        <span>{Math.round(a.heading || 0)}°</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Satellite imagery zones */}
                <div>
                    <h3 className="text-[10px] font-semibold tracking-wider mb-1.5" style={{ color: '#a855f7' }}>
                        🛰️ SENTINEL IMAGERY
                    </h3>

                    <div className="flex gap-1 mb-2">
                        {ZONES.map(z => (
                            <button key={z.id}
                                onClick={() => { setActiveZone(z.id); fetchSentinel(z.id); }}
                                className="text-[9px] px-2 py-1 rounded-md font-medium transition-all cursor-pointer"
                                style={{
                                    background: activeZone === z.id ? 'rgba(168, 85, 247, 0.15)' : 'transparent',
                                    color: activeZone === z.id ? '#a855f7' : '#64748b',
                                    border: `1px solid ${activeZone === z.id ? 'rgba(168, 85, 247, 0.3)' : 'transparent'}`,
                                }}>
                                {z.icon} {z.label}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-4">
                            <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
                                style={{ borderColor: '#a855f7', borderTopColor: 'transparent' }} />
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {(sentinelProducts[activeZone] || []).length === 0 ? (
                                <div className="text-[10px] text-center py-3" style={{ color: '#64748b' }}>
                                    No recent imagery for this zone
                                </div>
                            ) : (
                                (sentinelProducts[activeZone] || []).map(p => (
                                    <div key={p.id} className="rounded p-2"
                                        style={{ background: 'rgba(168, 85, 247, 0.04)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                        <div className="text-[10px] font-medium" style={{ color: '#e2e8f0' }}>
                                            {p.name?.substring(0, 40)}...
                                        </div>
                                        <div className="flex gap-2 mt-0.5 text-[9px]" style={{ color: '#64748b' }}>
                                            <span>📅 {p.date?.substring(0, 10)}</span>
                                            {p.cloudCover !== undefined && <span>☁️ {p.cloudCover}%</span>}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>

                {/* Maritime monitoring */}
                <div>
                    <h3 className="text-[10px] font-semibold tracking-wider mb-1.5" style={{ color: '#14b8a6' }}>
                        🚢 MARITIME MONITORING
                    </h3>
                    <div className="rounded-lg p-2"
                        style={{ background: 'rgba(20, 184, 166, 0.04)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                        <div className="text-[10px]" style={{ color: '#94a3b8' }}>Arabian Sea — Pakistan Coast</div>
                        <div className="grid grid-cols-2 gap-1 mt-1.5">
                            {['Karachi Port', 'Port Qasim', 'Gwadar Port', 'Jiwani'].map(port => (
                                <div key={port} className="text-[9px] px-1.5 py-1 rounded flex items-center gap-1"
                                    style={{ background: 'rgba(20, 184, 166, 0.08)' }}>
                                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#14b8a6' }} />
                                    <span style={{ color: '#e2e8f0' }}>{port}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
