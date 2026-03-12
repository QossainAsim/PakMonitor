// src/components/map/LayerControl.tsx — Toggleable map layer panel
import { useMapStore, LAYERS, type MapLayer } from '@/store/mapStore';

interface LayerControlProps {
    onClose: () => void;
}

export default function LayerControl({ onClose }: LayerControlProps) {
    const activeLayers = useMapStore((s) => s.activeLayers);
    const toggleLayer = useMapStore((s) => s.toggleLayer);
    const mode = useMapStore((s) => s.mode);

    return (
        <div
            className="glass-card p-3 w-52 shadow-2xl"
            style={{
                background: 'rgba(17, 24, 39, 0.97)',
                border: '1px solid rgba(30, 45, 64, 0.8)',
            }}
        >
            <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold tracking-wider" style={{ color: '#94a3b8' }}>
                    MAP LAYERS
                </h3>
                <button
                    onClick={onClose}
                    className="text-lg leading-none cursor-pointer transition-colors duration-150"
                    style={{ color: '#64748b' }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = '#e2e8f0'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = '#64748b'; }}
                >
                    ×
                </button>
            </div>

            <div className="text-[10px] mb-2 font-medium" style={{ color: '#64748b' }}>
                Mode: <span className="uppercase">{mode}</span>
            </div>

            <div className="flex flex-col gap-0.5">
                {LAYERS.map((layer) => {
                    const isActive = activeLayers.includes(layer.id);
                    return (
                        <button
                            key={layer.id}
                            onClick={() => toggleLayer(layer.id as MapLayer)}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-md text-xs
                         transition-all duration-200 cursor-pointer text-left w-full"
                            style={{
                                background: isActive ? `${layer.color}15` : 'transparent',
                                color: isActive ? '#e2e8f0' : '#64748b',
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = isActive ? `${layer.color}20` : 'rgba(255,255,255,0.03)'; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = isActive ? `${layer.color}15` : 'transparent'; }}
                        >
                            {/* Color dot indicator */}
                            <div
                                className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-all duration-200"
                                style={{
                                    background: isActive ? layer.color : '#374151',
                                    boxShadow: isActive ? `0 0 6px ${layer.color}80` : 'none',
                                }}
                            />
                            <span className="font-medium">{layer.icon} {layer.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
