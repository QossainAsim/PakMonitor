// src/App.tsx — Main application layout with mode-based panel switching
import { useCallback } from 'react';
import Header from './components/ui/Header';
import PakMap from './components/map/PakMap';
import NewsPanel from './components/panels/NewsPanel';
import WeatherPanel from './components/panels/WeatherPanel';
import EconomyPanel from './components/panels/EconomyPanel';
import SecurityPanel from './components/panels/SecurityPanel';
import BorderPanel from './components/panels/BorderPanel';
import DailyBrief from './components/panels/DailyBrief';
import { useMapStore, MODE_CONFIG, type DashboardMode } from './store/mapStore';

// Mode → which panel to show in sidebar
const MODE_PANELS: Record<DashboardMode, React.FC> = {
    pakistan: NewsPanel,
    security: SecurityPanel,
    economy: EconomyPanel,
    climate: WeatherPanel,
};

// Mode → which secondary panels to show
const SECONDARY_PANELS: Record<DashboardMode, React.FC[]> = {
    pakistan: [],
    security: [BorderPanel],
    economy: [],
    climate: [],
};

export default function App() {
    const mode = useMapStore((s) => s.mode);
    const sidebarOpen = useMapStore((s) => s.sidebarOpen);
    const modeConfig = MODE_CONFIG[mode];

    const PrimaryPanel = MODE_PANELS[mode];
    const secondaryPanels = SECONDARY_PANELS[mode];

    const toggleSidebar = useMapStore(useCallback((s) => s.toggleSidebar, []));

    return (
        <div className="h-screen w-screen flex flex-col overflow-hidden" style={{ background: '#0a0e17' }}>
            {/* Header */}
            <Header />

            {/* Main Content Area */}
            <div className="flex-1 flex overflow-hidden relative">
                {/* Map (fills remaining space) */}
                <div className="flex-1 relative">
                    <PakMap />

                    {/* Mode indicator watermark */}
                    <div
                        className="absolute bottom-10 left-4 z-[5] pointer-events-none select-none"
                        style={{
                            color: `${modeConfig.color}12`,
                            fontSize: '4rem',
                            fontWeight: 900,
                            letterSpacing: '0.05em',
                            lineHeight: 1,
                            textTransform: 'uppercase',
                        }}
                    >
                        {modeConfig.label}
                    </div>

                    {/* AI Daily Brief overlay (bottom-left) */}
                    <div className="absolute bottom-10 left-4 z-10 w-80 max-h-48 overflow-y-auto hidden lg:block"
                        style={{ opacity: 0.95 }}>
                        <DailyBrief />
                    </div>

                    {/* Sidebar toggle button (when closed) */}
                    {!sidebarOpen && (
                        <button
                            onClick={toggleSidebar}
                            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-lg flex items-center justify-center
                         transition-all cursor-pointer"
                            style={{
                                background: 'rgba(17, 24, 39, 0.95)',
                                border: '1px solid rgba(30, 45, 64, 0.6)',
                                color: '#94a3b8',
                            }}
                        >
                            ◀
                        </button>
                    )}
                </div>

                {/* Sidebar Panel */}
                {sidebarOpen && (
                    <div
                        className="w-80 xl:w-96 flex flex-col overflow-hidden animate-slide-right flex-shrink-0"
                        style={{
                            background: 'rgba(10, 14, 23, 0.98)',
                            borderLeft: '1px solid rgba(30, 45, 64, 0.6)',
                        }}
                    >
                        {/* Close button */}
                        <button
                            onClick={toggleSidebar}
                            className="absolute top-1 right-1 z-20 w-6 h-6 rounded flex items-center justify-center
                         text-xs cursor-pointer transition-colors"
                            style={{ color: '#64748b' }}
                            onMouseEnter={(e) => { e.currentTarget.style.color = '#e2e8f0'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.color = '#64748b'; }}
                        >
                            ✕
                        </button>

                        {/* Primary panel (mode-based) */}
                        <div className={`flex-1 overflow-hidden ${secondaryPanels.length > 0 ? 'max-h-[60%]' : ''}`}>
                            <PrimaryPanel />
                        </div>

                        {/* Secondary panels */}
                        {secondaryPanels.map((Panel, i) => (
                            <div key={i} className="flex-1 overflow-hidden border-t"
                                style={{ borderColor: 'rgba(30, 45, 64, 0.6)' }}>
                                <Panel />
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Bottom status bar */}
            <div
                className="flex items-center justify-between px-4 py-1 z-10 flex-shrink-0"
                style={{
                    background: 'rgba(10, 14, 23, 0.95)',
                    borderTop: '1px solid rgba(30, 45, 64, 0.4)',
                }}
            >
                <div className="flex items-center gap-4 text-[10px]" style={{ color: '#64748b' }}>
                    <span>
                        <span className="inline-block w-1.5 h-1.5 rounded-full mr-1" style={{ background: '#22c55e' }} />
                        SYSTEMS NOMINAL
                    </span>
                    <span>MODE: {modeConfig.label}</span>
                    <span>COVERAGE: PAK NATIONAL</span>
                </div>
                <div className="flex items-center gap-4 text-[10px]" style={{ color: '#64748b' }}>
                    <span>CACHE: UPSTASH REDIS</span>
                    <span>LLM: GROQ (llama-3.1-8b)</span>
                    <span className="font-mono">v1.0.0</span>
                </div>
            </div>
        </div>
    );
}
