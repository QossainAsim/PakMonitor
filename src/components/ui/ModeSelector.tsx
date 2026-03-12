// src/components/ui/ModeSelector.tsx — 4-mode dashboard switcher
import { useMapStore, MODE_CONFIG, type DashboardMode } from '@/store/mapStore';

const MODES: DashboardMode[] = ['pakistan', 'security', 'economy', 'climate'];

export default function ModeSelector() {
    const activeMode = useMapStore((s) => s.mode);
    const setMode = useMapStore((s) => s.setMode);

    return (
        <div className="flex gap-1">
            {MODES.map((mode) => {
                const config = MODE_CONFIG[mode];
                const isActive = activeMode === mode;

                return (
                    <button
                        key={mode}
                        onClick={() => setMode(mode)}
                        className="relative px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wider
                       transition-all duration-300 cursor-pointer select-none
                       border border-transparent"
                        style={{
                            background: isActive
                                ? `${config.color}22`
                                : 'transparent',
                            color: isActive ? config.color : '#64748b',
                            borderColor: isActive ? `${config.color}44` : 'transparent',
                            textShadow: isActive ? `0 0 20px ${config.color}60` : 'none',
                        }}
                        title={`Switch to ${config.label} mode`}
                    >
                        <span className="mr-1">{config.icon}</span>
                        {config.label}
                        {isActive && (
                            <span
                                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 rounded-full"
                                style={{ background: config.color }}
                            />
                        )}
                    </button>
                );
            })}
        </div>
    );
}
