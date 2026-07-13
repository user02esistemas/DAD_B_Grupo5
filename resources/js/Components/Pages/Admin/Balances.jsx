import { useState, useEffect, useCallback, useMemo } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const C = {
    blue: '#0ea5e9',
    blueSoft: 'rgba(14,165,233,0.10)',
    green: '#16a34a',
    greenSoft: 'rgba(22,163,74,0.10)',
    amber: '#f59e0b',
    amberSoft: 'rgba(245,158,11,0.12)',
    red: '#ef4444',
    redSoft: 'rgba(239,68,68,0.10)',
    violet: '#7c3aed',
    violetSoft: 'rgba(124,58,237,0.10)',
    ink: '#0f172a',
    muted: '#64748b',
    line: '#e2e8f0',
    soft: '#f8fafc',
};

const fmt = (n) => `S/ ${Number(n ?? 0).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})}`;

const compact = (n) => Number(n ?? 0).toLocaleString('es-PE', {
    notation: 'compact',
    maximumFractionDigits: 1,
});

const moneyCompact = (n) => `S/ ${compact(n)}`;

const monthShort = (name) => String(name ?? '').slice(0, 3);

function Panel({ title, subtitle, action, children, className = '' }) {
    return (
        <section
            className={`bg-white rounded-lg overflow-hidden ${className}`}
            style={{ border: `1px solid ${C.line}`, boxShadow: '0 12px 30px rgba(15,23,42,0.06)' }}
        >
            {(title || subtitle || action) && (
                <div className="px-5 py-4 flex items-start justify-between gap-4" style={{ borderBottom: `1px solid ${C.line}` }}>
                    <div className="min-w-0">
                        {title && <h3 className="text-base font-black m-0" style={{ color: C.ink }}>{title}</h3>}
                        {subtitle && <p className="text-xs font-semibold m-0 mt-1" style={{ color: C.muted }}>{subtitle}</p>}
                    </div>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}

function MetricCard({ icon, label, value, color, bg, trend }) {
    return (
        <article
            className="bg-white rounded-lg p-4 flex items-center gap-3 min-w-0"
            style={{ border: `1px solid ${C.line}`, boxShadow: '0 10px 24px rgba(15,23,42,0.05)' }}
        >
            <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <i className={`bi ${icon} text-xl`} style={{ color }} />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-black uppercase m-0 mb-1" style={{ color: C.muted, letterSpacing: '0.06em' }}>
                    {label}
                </p>
                <p className="text-lg lg:text-xl font-black m-0 truncate" style={{ color: C.ink }}>
                    {value}
                </p>
                {trend && (
                    <p className="text-xs font-bold m-0 mt-1" style={{ color: trend.color }}>
                        <i className={`bi ${trend.icon} mr-1`} />
                        {trend.text}
                    </p>
                )}
            </div>
        </article>
    );
}

function EmptyChart() {
    return (
        <div className="h-72 flex flex-col items-center justify-center text-center px-4">
            <i className="bi bi-bar-chart text-3xl mb-2" style={{ color: C.muted }} />
            <p className="text-sm font-bold m-0" style={{ color: C.ink }}>Sin movimiento financiero</p>
            <p className="text-xs m-0 mt-1" style={{ color: C.muted }}>No hay datos para el año seleccionado.</p>
        </div>
    );
}

function CashFlowChart({ meses }) {
    const width = 760;
    const height = 300;
    const pad = { top: 24, right: 24, bottom: 42, left: 62 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;
    const values = meses.flatMap((m) => [m.ventas, m.utilidad]);
    const max = Math.max(0, ...values);
    const min = Math.min(0, ...values);
    const range = max - min || 1;
    const zeroY = pad.top + ((max - 0) / range) * chartH;
    const hasData = meses.some((m) => m.ventas || m.compras || m.pagosTrabajadores);

    const x = (i) => pad.left + (meses.length <= 1 ? chartW / 2 : (i / (meses.length - 1)) * chartW);
    const y = (value) => pad.top + ((max - value) / range) * chartH;
    const pathFor = (key) => meses.map((m, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(m[key])}`).join(' ');
    const utilityPath = `${pathFor('utilidad')} L ${x(meses.length - 1)} ${zeroY} L ${x(0)} ${zeroY} Z`;

    if (!hasData) return <EmptyChart />;

    return (
        <div className="px-3 pb-4 overflow-x-auto">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[620px]" role="img" aria-label="Grafica de ventas y utilidad mensual">
                <defs>
                    <linearGradient id="utilityFill" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor={C.green} stopOpacity="0.18" />
                        <stop offset="100%" stopColor={C.green} stopOpacity="0.02" />
                    </linearGradient>
                </defs>

                {[0, 1, 2, 3, 4].map((step) => {
                    const yy = pad.top + (step / 4) * chartH;
                    const value = max - (step / 4) * range;
                    return (
                        <g key={step}>
                            <line x1={pad.left} x2={width - pad.right} y1={yy} y2={yy} stroke={C.line} strokeDasharray="4 6" />
                            <text x={pad.left - 10} y={yy + 4} textAnchor="end" fontSize="11" fill={C.muted}>
                                {moneyCompact(value)}
                            </text>
                        </g>
                    );
                })}

                <line x1={pad.left} x2={width - pad.right} y1={zeroY} y2={zeroY} stroke="#94a3b8" strokeWidth="1.5" />
                <path d={utilityPath} fill="url(#utilityFill)" />
                <path d={pathFor('ventas')} fill="none" stroke={C.blue} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                <path d={pathFor('utilidad')} fill="none" stroke={C.green} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

                {meses.map((m, i) => (
                    <g key={m.mes}>
                        <circle cx={x(i)} cy={y(m.ventas)} r="4.5" fill="#fff" stroke={C.blue} strokeWidth="3">
                            <title>{`${m.nombre} ventas: ${fmt(m.ventas)}`}</title>
                        </circle>
                        <circle cx={x(i)} cy={y(m.utilidad)} r="4.5" fill="#fff" stroke={m.utilidad >= 0 ? C.green : C.red} strokeWidth="3">
                            <title>{`${m.nombre} utilidad: ${fmt(m.utilidad)}`}</title>
                        </circle>
                        <text x={x(i)} y={height - 16} textAnchor="middle" fontSize="11" fontWeight="700" fill={C.muted}>
                            {monthShort(m.nombre)}
                        </text>
                    </g>
                ))}
            </svg>
        </div>
    );
}

function IncomeExpenseBars({ meses }) {
    const width = 760;
    const height = 300;
    const pad = { top: 24, right: 22, bottom: 42, left: 58 };
    const chartW = width - pad.left - pad.right;
    const chartH = height - pad.top - pad.bottom;
    const max = Math.max(1, ...meses.flatMap((m) => [m.ventas, m.egresos]));
    const band = chartW / Math.max(meses.length, 1);
    const barW = Math.min(18, Math.max(8, band * 0.28));
    const hasData = meses.some((m) => m.ventas || m.egresos);

    if (!hasData) return <EmptyChart />;

    return (
        <div className="px-3 pb-4 overflow-x-auto">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[620px]" role="img" aria-label="Grafica de ingresos y egresos">
                {[0, 1, 2, 3, 4].map((step) => {
                    const yy = pad.top + (step / 4) * chartH;
                    const value = max - (step / 4) * max;
                    return (
                        <g key={step}>
                            <line x1={pad.left} x2={width - pad.right} y1={yy} y2={yy} stroke={C.line} strokeDasharray="4 6" />
                            <text x={pad.left - 10} y={yy + 4} textAnchor="end" fontSize="11" fill={C.muted}>
                                {moneyCompact(value)}
                            </text>
                        </g>
                    );
                })}

                {meses.map((m, i) => {
                    const center = pad.left + band * i + band / 2;
                    const ventasH = (m.ventas / max) * chartH;
                    const egresosH = (m.egresos / max) * chartH;
                    return (
                        <g key={m.mes}>
                            <rect
                                x={center - barW - 3}
                                y={pad.top + chartH - ventasH}
                                width={barW}
                                height={ventasH}
                                rx="4"
                                fill={C.blue}
                            >
                                <title>{`${m.nombre} ingresos: ${fmt(m.ventas)}`}</title>
                            </rect>
                            <rect
                                x={center + 3}
                                y={pad.top + chartH - egresosH}
                                width={barW}
                                height={egresosH}
                                rx="4"
                                fill={C.red}
                            >
                                <title>{`${m.nombre} egresos: ${fmt(m.egresos)}`}</title>
                            </rect>
                            <text x={center} y={height - 16} textAnchor="middle" fontSize="11" fontWeight="700" fill={C.muted}>
                                {monthShort(m.nombre)}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

function Donut({ compras = 0, pagos = 0 }) {
    const total = Number(compras) + Number(pagos);
    const r = 42;
    const cx = 56;
    const cy = 56;
    const circumference = 2 * Math.PI * r;
    const compraPct = total > 0 ? compras / total : 0;
    const pagoPct = total > 0 ? pagos / total : 0;

    return (
        <div className="p-5 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-4 items-center">
            <svg viewBox="0 0 112 112" className="w-32 h-32 mx-auto" role="img" aria-label="Distribucion de egresos">
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="#e5e7eb" strokeWidth="14" />
                {total > 0 && (
                    <>
                        <circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="none"
                            stroke={C.amber}
                            strokeWidth="14"
                            strokeDasharray={`${circumference * compraPct} ${circumference}`}
                            strokeLinecap="round"
                            transform={`rotate(-90 ${cx} ${cy})`}
                        />
                        <circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="none"
                            stroke={C.violet}
                            strokeWidth="14"
                            strokeDasharray={`${circumference * pagoPct} ${circumference}`}
                            strokeDashoffset={-circumference * compraPct}
                            strokeLinecap="round"
                            transform={`rotate(-90 ${cx} ${cy})`}
                        />
                    </>
                )}
                <text x={cx} y={cy - 2} textAnchor="middle" fontSize="13" fontWeight="900" fill={C.ink}>
                    {total > 0 ? `${Math.round(compraPct * 100)}%` : '0%'}
                </text>
                <text x={cx} y={cy + 15} textAnchor="middle" fontSize="9" fontWeight="700" fill={C.muted}>
                    compras
                </text>
            </svg>

            <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: C.amber }} />
                        <span className="text-sm font-bold truncate" style={{ color: C.ink }}>Compras</span>
                    </div>
                    <span className="text-sm font-black" style={{ color: C.amber }}>{fmt(compras)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: C.violet }} />
                        <span className="text-sm font-bold truncate" style={{ color: C.ink }}>Trabajadores</span>
                    </div>
                    <span className="text-sm font-black" style={{ color: C.violet }}>{fmt(pagos)}</span>
                </div>
                <div className="pt-3" style={{ borderTop: `1px solid ${C.line}` }}>
                    <p className="text-xs font-black uppercase m-0 mb-1" style={{ color: C.muted, letterSpacing: '0.06em' }}>Total egresos</p>
                    <p className="text-xl font-black m-0" style={{ color: C.ink }}>{fmt(total)}</p>
                </div>
            </div>
        </div>
    );
}

function MonthlyStrip({ meses }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {meses.map((m) => {
                const positive = Number(m.utilidad) >= 0;
                const hasData = m.ventas || m.compras || m.pagosTrabajadores;
                return (
                    <article
                        key={m.mes}
                        className="bg-white rounded-lg p-4"
                        style={{
                            border: `1px solid ${C.line}`,
                            opacity: hasData ? 1 : 0.55,
                        }}
                    >
                        <div className="flex items-center justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2 min-w-0">
                                <span
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                                    style={{ background: C.blueSoft, color: C.blue }}
                                >
                                    {m.mes}
                                </span>
                                <h4 className="text-sm font-black m-0 truncate" style={{ color: C.ink }}>{m.nombre}</h4>
                            </div>
                            <span
                                className="px-2.5 py-1 rounded-lg text-xs font-black"
                                style={{ background: positive ? C.greenSoft : C.redSoft, color: positive ? C.green : C.red }}
                            >
                                {fmt(m.utilidad)}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                            <div>
                                <p className="font-black m-0" style={{ color: C.blue }}>{moneyCompact(m.ventas)}</p>
                                <p className="m-0" style={{ color: C.muted }}>Ventas</p>
                            </div>
                            <div>
                                <p className="font-black m-0" style={{ color: C.amber }}>{moneyCompact(m.compras)}</p>
                                <p className="m-0" style={{ color: C.muted }}>Compras</p>
                            </div>
                            <div>
                                <p className="font-black m-0" style={{ color: C.violet }}>{moneyCompact(m.pagosTrabajadores)}</p>
                                <p className="m-0" style={{ color: C.muted }}>Pagos</p>
                            </div>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

function Legend({ items }) {
    return (
        <div className="flex items-center gap-4 flex-wrap">
            {items.map((item) => (
                <span key={item.label} className="inline-flex items-center gap-2 text-xs font-bold" style={{ color: C.muted }}>
                    <span className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                    {item.label}
                </span>
            ))}
        </div>
    );
}

export default function Balances() {
    const [data, setData] = useState(null);
    const [anio, setAnio] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data: res } = await api.get('/admin/balances', { params: { anio } });
            setData(res);
        } finally {
            setLoading(false);
        }
    }, [anio]);

    useEffect(() => { load(); }, [load]);

    const totales = data?.totales ?? {};
    const meses = data?.meses ?? [];
    const anios = data?.aniosDisponibles ?? [new Date().getFullYear()];

    const ratio = useMemo(() => {
        const ventas = Number(totales.ventas ?? 0);
        const utilidad = Number(totales.utilidad ?? 0);
        return ventas > 0 ? (utilidad / ventas) * 100 : 0;
    }, [totales]);

    const bestMonth = useMemo(() => {
        if (!meses.length) return null;
        return [...meses].sort((a, b) => Number(b.utilidad) - Number(a.utilidad))[0];
    }, [meses]);

    return (
        <AdminLayout title="Balance Financiero" icon="bi bi-bar-chart-line">
            <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
                <div>
                    <p className="text-sm font-semibold m-0" style={{ color: C.muted }}>
                        Ingresos, egresos y utilidad neta por mes
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <i className="bi bi-calendar3 text-sm" style={{ color: C.muted }} />
                    <select
                        value={anio}
                        onChange={(e) => setAnio(Number(e.target.value))}
                        className="px-4 py-2.5 border rounded-lg text-sm outline-none bg-white cursor-pointer font-black"
                        style={{ borderColor: C.line, color: C.ink }}
                    >
                        {anios.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
                <MetricCard icon="bi-graph-up-arrow" label="Ventas" value={fmt(totales.ventas)} color={C.blue} bg={C.blueSoft} />
                <MetricCard icon="bi-bag-check" label="Compras" value={fmt(totales.compras)} color={C.amber} bg={C.amberSoft} />
                <MetricCard icon="bi-people-fill" label="Planilla" value={fmt(totales.pagosTrabajadores)} color={C.violet} bg={C.violetSoft} />
                <MetricCard
                    icon={Number(totales.utilidad ?? 0) >= 0 ? 'bi-arrow-up-right-circle-fill' : 'bi-arrow-down-right-circle-fill'}
                    label="Utilidad neta"
                    value={fmt(totales.utilidad)}
                    color={Number(totales.utilidad ?? 0) >= 0 ? C.green : C.red}
                    bg={Number(totales.utilidad ?? 0) >= 0 ? C.greenSoft : C.redSoft}
                    trend={{
                        icon: Number(totales.utilidad ?? 0) >= 0 ? 'bi-percent' : 'bi-exclamation-circle',
                        text: `${ratio.toFixed(1)}% margen`,
                        color: Number(totales.utilidad ?? 0) >= 0 ? C.green : C.red,
                    }}
                />
            </div>

            {loading ? (
                <Panel>
                    <div className="h-80 flex flex-col items-center justify-center text-center">
                        <i className="bi bi-hourglass-split text-3xl mb-2" style={{ color: C.blue }} />
                        <p className="text-sm font-bold m-0" style={{ color: C.muted }}>Calculando balance...</p>
                    </div>
                </Panel>
            ) : (
                <>
                    <div className="grid grid-cols-1 2xl:grid-cols-[1.45fr_1fr] gap-5 mb-5">
                        <Panel
                            title={`Flujo financiero ${anio}`}
                            subtitle={bestMonth ? `Mejor mes: ${bestMonth.nombre} (${fmt(bestMonth.utilidad)})` : 'Sin meses registrados'}
                            action={<Legend items={[{ color: C.blue, label: 'Ventas' }, { color: C.green, label: 'Utilidad' }]} />}
                        >
                            <CashFlowChart meses={meses} />
                        </Panel>

                        <Panel
                            title="Composicion de egresos"
                            subtitle="Compras aceptadas y pagos registrados"
                        >
                            <Donut compras={totales.compras} pagos={totales.pagosTrabajadores} />
                        </Panel>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_1fr] gap-5 mb-5">
                        <Panel
                            title="Ingresos vs egresos"
                            subtitle="Comparativo mensual"
                            action={<Legend items={[{ color: C.blue, label: 'Ingresos' }, { color: C.red, label: 'Egresos' }]} />}
                        >
                            <IncomeExpenseBars meses={meses} />
                        </Panel>

                        <Panel title="Totales del periodo" subtitle={`Resumen anual ${anio}`}>
                            <div className="p-5 space-y-3">
                                {[
                                    { label: 'Ventas', value: totales.ventas, color: C.blue, icon: 'bi-graph-up-arrow' },
                                    { label: 'Compras', value: totales.compras, color: C.amber, icon: 'bi-bag-check' },
                                    { label: 'Pagos trabajadores', value: totales.pagosTrabajadores, color: C.violet, icon: 'bi-people-fill' },
                                    { label: 'Egresos', value: totales.egresos, color: C.red, icon: 'bi-arrow-down-circle' },
                                    { label: 'Utilidad', value: totales.utilidad, color: Number(totales.utilidad ?? 0) >= 0 ? C.green : C.red, icon: 'bi-bank' },
                                ].map((row) => (
                                    <div key={row.label} className="flex items-center justify-between gap-3 py-2" style={{ borderBottom: `1px solid ${C.line}` }}>
                                        <div className="flex items-center gap-2 min-w-0">
                                            <i className={`bi ${row.icon}`} style={{ color: row.color }} />
                                            <span className="text-sm font-bold truncate" style={{ color: C.ink }}>{row.label}</span>
                                        </div>
                                        <span className="text-sm font-black whitespace-nowrap" style={{ color: row.color }}>{fmt(row.value)}</span>
                                    </div>
                                ))}
                            </div>
                        </Panel>
                    </div>

                    <Panel title="Detalle mensual" subtitle="Lectura rapida por cada mes">
                        <div className="p-4">
                            <MonthlyStrip meses={meses} />
                        </div>
                    </Panel>
                </>
            )}
        </AdminLayout>
    );
}
