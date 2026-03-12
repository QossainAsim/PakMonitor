// src/components/ui/Header.tsx — Top navigation bar
import { useState, useEffect } from 'react';
import ModeSelector from './ModeSelector';
import CitySelector from './CitySelector';
import ThreatLevel from './ThreatLevel';
import { useMapStore, MODE_CONFIG } from '@/store/mapStore';
import LayerControl from '../map/LayerControl';

export default function Header() {
    const mode = useMapStore((s) => s.mode);
    const modeConfig = MODE_CONFIG[mode];
    const [time, setTime] = useState('');
    const [layerPanelOpen, setLayerPanelOpen] = useState(false);

    // Live PKT clock (UTC+5)
    useEffect(() => {
        function updateClock() {
            const now = new Date();
            const pkt = new Date(now.getTime() + (5 * 60 * 60 * 1000) + (now.getTimezoneOffset() * 60 * 1000));
            const hours = pkt.getHours().toString().padStart(2, '0');
            const minutes = pkt.getMinutes().toString().padStart(2, '0');
            const seconds = pkt.getSeconds().toString().padStart(2, '0');
            setTime(`${hours}:${minutes}:${seconds}`);
        }
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    return (
        <>
            <header
                className="flex items-center justify-between px-4 py-2 z-50 relative"
                style={{
                    background: 'rgba(10, 14, 23, 0.95)',
                    borderBottom: '1px solid rgba(30, 45, 64, 0.6)',
                    backdropFilter: 'blur(12px)',
                }}
            >
                {/* Logo + Branding */}
                <div className="flex items-center gap-3">
                    <div
                        className="flex items-center gap-2 select-none cursor-pointer"
                        onClick={() => window.location.reload()}
                    >
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                            style={{
                                background: 'linear-gradient(135deg, #00c853 0%, #01411c 100%)',
                                color: '#fff',
                                boxShadow: '0 0 16px rgba(0, 200, 83, 0.3)',
                            }}
                        >
                            PM
                        </div>
                        <div>
                            <h1 className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>
                                PAK<span style={{ color: '#00c853' }}>MONITOR</span>
                            </h1>
                            <p className="text-[10px] tracking-widest font-medium" style={{ color: '#64748b' }}>
                                INTELLIGENCE DASHBOARD
                            </p>
                        </div>
                    </div>

                    {/* Live indicator */}
                    <div className="flex items-center gap-1.5 ml-4">
                        <div
                            className="w-2 h-2 rounded-full live-pulse"
                            style={{ background: modeConfig.color }}
                        />
                        <span className="text-[10px] font-semibold tracking-widest" style={{ color: modeConfig.color }}>
                            LIVE
                        </span>
                    </div>
                </div>

                {/* Center: Mode Selector */}
                <div className="absolute left-1/2 -translate-x-1/2">
                    <ModeSelector />
                </div>

                {/* Right: Controls */}
                <div className="flex items-center gap-2">
                    <ThreatLevel />
                    {/* Layer toggle button */}
                    <button
                        onClick={() => setLayerPanelOpen(!layerPanelOpen)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium
                       transition-all duration-200 cursor-pointer"
                        style={{
                            background: layerPanelOpen ? 'rgba(59, 130, 246, 0.15)' : 'rgba(26, 35, 50, 0.9)',
                            color: layerPanelOpen ? '#3b82f6' : '#94a3b8',
                            border: `1px solid ${layerPanelOpen ? 'rgba(59, 130, 246, 0.3)' : 'rgba(30, 45, 64, 0.8)'}`,
                        }}
                    >
                        <span>🗂️</span> Layers
                    </button>

                    <CitySelector />

                    {/* PKT Clock */}
                    <div
                        className="px-3 py-1.5 rounded-lg text-xs font-mono font-medium"
                        style={{
                            background: 'rgba(26, 35, 50, 0.9)',
                            color: '#94a3b8',
                            border: '1px solid rgba(30, 45, 64, 0.8)',
                        }}
                    >
                        <span style={{ color: '#64748b', fontSize: '10px', marginRight: '4px' }}>PKT</span>
                        {time}
                    </div>
                </div>
            </header>

            {/* Layer Control Panel (overlay) */}
            {layerPanelOpen && (
                <div className="absolute top-12 right-4 z-50 animate-fade-in">
                    <LayerControl onClose={() => setLayerPanelOpen(false)} />
                </div>
            )}
        </>
    );
}
