// src/components/panels/EconomyPanel.tsx — Economy dashboard with charts
import { useEconomy } from '@/hooks/useEconomy';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

const CURRENCY_FLAGS: Record<string, string> = {
    'USD/PKR': '🇺🇸', 'GBP/PKR': '🇬🇧', 'EUR/PKR': '🇪🇺',
    'SAR/PKR': '🇸🇦', 'AED/PKR': '🇦🇪', 'CNY/PKR': '🇨🇳',
};

export default function EconomyPanel() {
    const { rates, psx, fuelPrices, inflation, loading, refetch } = useEconomy();

    return (
        <div className="flex flex-col h-full">
            <div className="p-3 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(30, 45, 64, 0.6)' }}>
                <div className="flex items-center gap-2">
                    <span className="text-lg">💹</span>
                    <h2 className="text-sm font-bold tracking-wide" style={{ color: '#e2e8f0' }}>ECONOMY</h2>
                </div>
                <button onClick={refetch} disabled={loading}
                    className="text-xs px-2 py-1 rounded cursor-pointer"
                    style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.05)' }}>
                    {loading ? '⟳...' : '↻'}
                </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
                {loading && !rates ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-2">
                        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                            style={{ borderColor: '#22c55e', borderTopColor: 'transparent' }} />
                    </div>
                ) : (
                    <>
                        {/* PSX KSE-100 */}
                        {psx && psx.value && (
                            <div className="rounded-lg p-3"
                                style={{ background: 'rgba(34, 197, 94, 0.06)', border: '1px solid rgba(34, 197, 94, 0.15)' }}>
                                <div className="flex items-center justify-between">
                                    <div className="text-[10px] font-semibold tracking-wider" style={{ color: '#64748b' }}>KSE-100 INDEX</div>
                                    <div className="text-[10px]" style={{ color: '#64748b' }}>PSX</div>
                                </div>
                                <div className="flex items-baseline gap-2 mt-1">
                                    <span className="text-xl font-bold" style={{ color: '#22c55e' }}>
                                        {psx.value?.toLocaleString()}
                                    </span>
                                    {psx.change !== null && (
                                        <span className="text-sm font-semibold"
                                            style={{ color: (psx.change || 0) >= 0 ? '#22c55e' : '#ef4444' }}>
                                            {(psx.change || 0) >= 0 ? '+' : ''}{psx.change?.toLocaleString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Exchange Rates */}
                        {rates?.conversions && (
                            <div>
                                <h3 className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: '#64748b' }}>
                                    EXCHANGE RATES (PKR)
                                </h3>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {Object.entries(rates.conversions).map(([pair, value]) => (
                                        <div key={pair} className="rounded-lg p-2 flex items-center justify-between"
                                            style={{ background: 'rgba(34, 197, 94, 0.04)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-sm">{CURRENCY_FLAGS[pair] || '💱'}</span>
                                                <span className="text-[10px] font-medium" style={{ color: '#94a3b8' }}>{pair}</span>
                                            </div>
                                            <span className="text-xs font-bold" style={{ color: '#e2e8f0' }}>
                                                {typeof value === 'number' ? value.toFixed(2) : '—'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Fuel Prices */}
                        {fuelPrices && (
                            <div>
                                <h3 className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: '#64748b' }}>
                                    FUEL PRICES (PKR/L)
                                </h3>
                                <div className="grid grid-cols-2 gap-1.5">
                                    {[
                                        { key: 'petrol', label: 'Petrol', icon: '⛽' },
                                        { key: 'diesel', label: 'Diesel', icon: '🛢️' },
                                        { key: 'kerosene', label: 'Kerosene', icon: '🕯️' },
                                        { key: 'lpg', label: 'LPG', icon: '🔥' },
                                    ].map(({ key, label, icon }) => (
                                        <div key={key} className="rounded-lg p-2 flex items-center justify-between"
                                            style={{ background: 'rgba(249, 115, 22, 0.04)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                            <span className="text-[10px]" style={{ color: '#94a3b8' }}>{icon} {label}</span>
                                            <span className="text-xs font-bold" style={{ color: '#fb923c' }}>
                                                {fuelPrices[key] ? `₨${fuelPrices[key]}` : '—'}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Inflation Chart */}
                        {inflation.length > 0 && (
                            <div>
                                <h3 className="text-[10px] font-semibold tracking-wider mb-2" style={{ color: '#64748b' }}>
                                    INFLATION TREND (CPI YoY %)
                                </h3>
                                <div className="rounded-lg p-2" style={{ background: 'rgba(26, 35, 50, 0.5)', border: '1px solid rgba(30, 45, 64, 0.4)' }}>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <AreaChart data={inflation}>
                                            <defs>
                                                <linearGradient id="inflationGrad" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#64748b' }} tickFormatter={d => d.substring(0, 7)} />
                                            <YAxis tick={{ fontSize: 9, fill: '#64748b' }} width={30} />
                                            <Tooltip
                                                contentStyle={{ background: '#1a2332', border: '1px solid #2d4a6f', borderRadius: '8px', fontSize: '11px' }}
                                                labelStyle={{ color: '#94a3b8' }}
                                            />
                                            <Area type="monotone" dataKey="value" stroke="#f59e0b" fill="url(#inflationGrad)" strokeWidth={2} />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
