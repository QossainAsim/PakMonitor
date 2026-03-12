// src/components/panels/WeatherPanel.tsx — Weather cards + disaster alerts
import { useWeather } from '@/hooks/useWeather';

const WEATHER_ICONS: Record<string, string> = {
    'Clear sky': '☀️', 'Mainly clear': '🌤️', 'Partly cloudy': '⛅',
    'Overcast': '☁️', 'Fog': '🌫️', 'Light drizzle': '🌦️',
    'Moderate drizzle': '🌧️', 'Slight rain': '🌧️', 'Moderate rain': '🌧️',
    'Heavy rain': '⛈️', 'Slight showers': '🌦️', 'Moderate showers': '🌧️',
    'Violent showers': '⛈️', 'Thunderstorm': '⛈️', 'Slight snow': '❄️',
};

const CITY_NAMES: Record<string, string> = {
    islamabad: 'Islamabad', lahore: 'Lahore', karachi: 'Karachi',
    peshawar: 'Peshawar', quetta: 'Quetta', multan: 'Multan',
    faisalabad: 'Faisalabad', gwadar: 'Gwadar', pattoki: 'Pattoki',
};

export default function WeatherPanel() {
    const { cityWeather, disasters, reliefWebDisasters, loading, refetch } = useWeather();

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(30, 45, 64, 0.6)' }}>
                <div className="flex items-center gap-2">
                    <span className="text-lg">🌤️</span>
                    <h2 className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>WEATHER</h2>
                </div>
                <button onClick={refetch} disabled={loading}
                    className="text-xs px-2 py-1 rounded cursor-pointer"
                    style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.05)' }}>
                    {loading ? '⟳...' : '↻'}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
                {/* City weather cards */}
                {loading && cityWeather.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-2">
                        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                            style={{ borderColor: '#06b6d4', borderTopColor: 'transparent' }} />
                        <span className="text-xs" style={{ color: '#64748b' }}>Loading weather...</span>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-2">
                            {cityWeather.map(w => (
                                <div key={w.city} className="rounded-lg p-2.5 transition-all duration-200"
                                    style={{ background: 'rgba(6, 182, 212, 0.06)', border: '1px solid rgba(6, 182, 212, 0.15)' }}>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-xs font-semibold" style={{ color: '#e2e8f0' }}>
                                                {CITY_NAMES[w.city] || w.city}
                                            </div>
                                            <div className="text-[10px] mt-0.5" style={{ color: '#64748b' }}>
                                                {w.current.weatherDescription}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">{WEATHER_ICONS[w.current.weatherDescription] || '🌡️'}</span>
                                            <span className="text-lg font-bold" style={{ color: '#06b6d4' }}>
                                                {Math.round(w.current.temperature)}°
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 mt-1.5 text-[10px]" style={{ color: '#94a3b8' }}>
                                        <span>💧 {w.current.humidity}%</span>
                                        <span>💨 {w.current.windSpeed} km/h</span>
                                        {w.current.precipitation > 0 && <span>🌧️ {w.current.precipitation}mm</span>}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Disaster alerts */}
                        {(disasters.length > 0 || reliefWebDisasters.length > 0) && (
                            <div>
                                <h3 className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: '#f97316' }}>
                                    ⚠ DISASTER ALERTS
                                </h3>
                                {disasters.map(d => (
                                    <div key={d.id} className="rounded-lg p-2 mb-1.5"
                                        style={{ background: 'rgba(249, 115, 22, 0.08)', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                                        <div className="text-xs font-medium" style={{ color: '#f97316' }}>{d.title}</div>
                                        <div className="text-[10px] mt-0.5" style={{ color: '#64748b' }}>
                                            {d.categories.map(c => c.title).join(', ')}
                                        </div>
                                    </div>
                                ))}
                                {reliefWebDisasters.map(d => (
                                    <div key={d.id} className="rounded-lg p-2 mb-1.5"
                                        style={{ background: 'rgba(249, 115, 22, 0.06)', border: '1px solid rgba(249, 115, 22, 0.15)' }}>
                                        <div className="text-xs font-medium" style={{ color: '#fb923c' }}>{d.name}</div>
                                        <div className="flex gap-2 mt-0.5 text-[10px]" style={{ color: '#64748b' }}>
                                            <span>{d.type}</span>
                                            <span>·</span>
                                            <span>{d.status}</span>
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
