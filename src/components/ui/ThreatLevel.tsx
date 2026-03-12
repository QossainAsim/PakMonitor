// src/components/ui/ThreatLevel.tsx — National threat level indicator
import { useAI } from '@/hooks/useAI';

const THREAT_CONFIG = {
    critical: { label: 'CRITICAL', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)', pulse: true },
    high: { label: 'HIGH', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)', pulse: true },
    medium: { label: 'MEDIUM', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.10)', pulse: false },
    low: { label: 'LOW', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.10)', pulse: false },
};

export default function ThreatLevel() {
    const { threatLevel, threatLoading } = useAI();
    const config = THREAT_CONFIG[threatLevel];

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-500"
            style={{ background: config.bg, border: `1px solid ${config.color}33` }}>
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${config.pulse ? 'live-pulse' : ''}`}
                style={{ background: config.color }} />
            <div>
                <div className="text-[9px] tracking-widest font-semibold" style={{ color: '#64748b' }}>
                    THREAT
                </div>
                <div className="text-xs font-bold tracking-wider" style={{ color: config.color }}>
                    {threatLoading ? '...' : config.label}
                </div>
            </div>
        </div>
    );
}
