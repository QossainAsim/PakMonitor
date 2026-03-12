// src/components/ui/CitySelector.tsx — 9-city dropdown selector
import { useState, useRef, useEffect } from 'react';
import { useMapStore, CITIES, type CityInfo } from '@/store/mapStore';

export default function CitySelector() {
    const selectedCity = useMapStore((s) => s.selectedCity);
    const selectCity = useMapStore((s) => s.selectCity);
    const resetView = useMapStore((s) => s.resetView);
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    // Close dropdown on outside click
    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    function handleSelect(city: CityInfo | null) {
        if (city) {
            selectCity(city);
        } else {
            resetView();
        }
        setOpen(false);
    }

    return (
        <div ref={ref} className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm
                   transition-all duration-200 cursor-pointer select-none"
                style={{
                    background: 'rgba(26, 35, 50, 0.9)',
                    color: selectedCity ? '#e2e8f0' : '#94a3b8',
                    border: '1px solid rgba(30, 45, 64, 0.8)',
                }}
            >
                <span className="text-base">📍</span>
                <span className="font-medium">
                    {selectedCity ? selectedCity.name : 'All Pakistan'}
                </span>
                <svg
                    className="w-3 h-3 transition-transform duration-200"
                    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {open && (
                <div
                    className="absolute top-full mt-1 right-0 w-56 rounded-lg overflow-hidden
                     shadow-2xl animate-fade-in z-50"
                    style={{
                        background: 'rgba(17, 24, 39, 0.97)',
                        border: '1px solid rgba(30, 45, 64, 0.8)',
                        backdropFilter: 'blur(12px)',
                    }}
                >
                    {/* All Pakistan option */}
                    <button
                        onClick={() => handleSelect(null)}
                        className="w-full text-left px-3 py-2 text-sm flex items-center gap-2
                       transition-colors duration-150 cursor-pointer"
                        style={{
                            color: !selectedCity ? '#00c853' : '#94a3b8',
                            background: !selectedCity ? 'rgba(0, 200, 83, 0.1)' : 'transparent',
                        }}
                        onMouseEnter={(e) => { if (selectedCity) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                        onMouseLeave={(e) => { if (selectedCity) e.currentTarget.style.background = 'transparent'; }}
                    >
                        <span>🇵🇰</span>
                        <span className="font-medium">All Pakistan</span>
                    </button>

                    <div style={{ height: '1px', background: 'rgba(30, 45, 64, 0.6)', margin: '0 8px' }} />

                    {/* City list */}
                    {CITIES.map((city) => {
                        const isActive = selectedCity?.id === city.id;
                        return (
                            <button
                                key={city.id}
                                onClick={() => handleSelect(city)}
                                className="w-full text-left px-3 py-2 text-sm flex items-center justify-between
                           transition-colors duration-150 cursor-pointer"
                                style={{
                                    color: isActive ? '#00c853' : '#e2e8f0',
                                    background: isActive ? 'rgba(0, 200, 83, 0.1)' : 'transparent',
                                }}
                                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
                                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                            >
                                <span className="font-medium">{city.name}</span>
                                <span className="text-xs" style={{ color: '#64748b' }}>{city.province}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
