import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

/* ── Design tokens ─────────────────────────────────────────────────── */
const C = {
    primary:  '#4CB8EF',
    primaryD: '#1a9fd4',
    primaryS: 'rgba(76,184,239,0.10)',
    primaryG: 'rgba(76,184,239,0.25)',
    green:    '#22c55e',
    greenS:   'rgba(34,197,94,0.10)',
    red:      '#ef4444',
    redS:     'rgba(239,68,68,0.08)',
    amber:    '#f59e0b',
    amberS:   'rgba(245,158,11,0.10)',
    purple:   '#8b5cf6',
    purpleS:  'rgba(139,92,246,0.10)',
    text:     '#0f172a',
    textMid:  '#334155',
    textMuted:'#64748b',
    border:   '#e2e8f0',
    bg:       '#f8fafc',
};

const ESTADOS = [
    'Pendiente', 'Confirmado', 'En Preparación',
    'Listo para Envío', 'Enviado',
    'Listo para Recoger', 'Entregado', 'Cancelado',
];

const ESTADOS_ENVIO  = ['Pendiente','Confirmado','En Preparación','Listo para Envío','Enviado','Entregado','Cancelado'];
const ESTADOS_RECOJO = ['Pendiente','Confirmado','En Preparación','Listo para Recoger','Entregado','Cancelado'];

const estadoConfig = {
    'Pendiente':          { color: C.amber,  bg: C.amberS,  icon: 'bi-clock-history' },
    'Confirmado':         { color: C.primary, bg: C.primaryS, icon: 'bi-check2-circle' },
    'En Preparación':     { color: C.purple, bg: C.purpleS, icon: 'bi-tools' },
    'Listo para Envío':   { color: C.primary, bg: C.primaryS, icon: 'bi-box-seam' },
    'Enviado':            { color: '#0ea5e9', bg: 'rgba(14,165,233,0.10)', icon: 'bi-truck' },
    'Listo para Recoger': { color: C.purple, bg: C.purpleS, icon: 'bi-shop' },
    'Entregado':          { color: C.green,  bg: C.greenS,  icon: 'bi-check-circle-fill' },
    'Cancelado':          { color: C.red,    bg: C.redS,    icon: 'bi-x-circle-fill' },
};

const tipoConfig = {
    'Envio':  { color: '#0ea5e9', bg: 'rgba(14,165,233,0.10)', icon: 'bi-truck', label: 'Envío' },
    'Recojo': { color: C.purple,  bg: C.purpleS,               icon: 'bi-shop',  label: 'Recojo' },
};

const origenConfig = {
    'App': { color: C.primaryD, bg: C.primaryS, icon: 'bi-phone', label: 'App' },
    'Web': { color: C.textMid,  bg: '#f1f5f9',  icon: 'bi-window', label: 'Web' },
};

const fmt = (n) => `S/ ${Number(n ?? 0).toFixed(2)}`;
const fmtDate = (d) => d
    ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';
const fotoUrl = (f) => !f ? '/img/no-image.jpg' : (f.startsWith('uploads/') ? `/${f}` : `/storage/${f}`);

/* ── Primitives ─────────────────────────────────────────────────────── */
function Toast({ msg, onClose }) {
    useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
    const ok = msg.type === 'success';
    return (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium"
            style={{ background: ok ? C.green : C.red, minWidth: 260 }}>
            <i className={`bi ${ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'} text-base`} />
            <span className="flex-1">{msg.text}</span>
            <button onClick={onClose} className="opacity-70 hover:opacity-100 bg-transparent border-none text-white cursor-pointer text-lg leading-none">×</button>
        </div>
    );
}

function EstadoBadge({ estado }) {
    const cfg = estadoConfig[estado] ?? { color: C.textMuted, bg: '#f1f5f9', icon: 'bi-circle' };
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap"
            style={{ background: cfg.bg, color: cfg.color }}>
            <i className={`bi ${cfg.icon}`} />{estado}
        </span>
    );
}

function TipoBadge({ tipo }) {
    const cfg = tipoConfig[tipo] ?? { color: C.textMuted, bg: '#f1f5f9', icon: 'bi-circle', label: tipo };
    return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: cfg.bg, color: cfg.color }}>
            <i className={`bi ${cfg.icon}`} />{cfg.label}
        </span>
    );
}

function OrigenBadge({ origen }) {
    const cfg = origenConfig[origen] ?? { color: C.textMuted, bg: '#f1f5f9', icon: 'bi-circle', label: origen ?? '—' };
    return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: cfg.bg, color: cfg.color }}>
            <i className={`bi ${cfg.icon}`} />{cfg.label}
        </span>
    );
}

function StatCard({ icon, label, value, color, bg, sub }) {
    return (
        <div className="bg-white rounded-2xl p-5 flex items-center gap-4"
            style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <i className={`bi ${icon} text-xl`} style={{ color }} />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider m-0 mb-0.5" style={{ color: C.textMuted }}>{label}</p>
                <p className="font-black text-2xl m-0 leading-tight" style={{ color }}>{value}</p>
                {sub && <p className="text-xs m-0 mt-0.5" style={{ color: C.textMuted }}>{sub}</p>}
            </div>
        </div>
    );
}

/* ── Modal Detalle ──────────────────────────────────────────────────── */
function ModalDetalle({ pedidoId, onClose, onEstadoChange }) {
    const [data, setData]       = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving]   = useState(false);
    const [nuevoEstado, setNuevo] = useState('');

    useEffect(() => {
        api.get(`/admin/pedidos/${pedidoId}`)
            .then(r => { setData(r.data); setNuevo(r.data.pedido.Estado); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [pedidoId]);

    const handleEstado = async () => {
        if (!nuevoEstado || nuevoEstado === data?.pedido?.Estado) return;
        setSaving(true);
        try {
            const r = await api.patch(`/admin/pedidos/${pedidoId}/estado`, { estado: nuevoEstado });
            if (r.data.success) {
                onEstadoChange();
                onClose();
            }
        } finally { setSaving(false); }
    };

    if (loading) return (
        <div className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center" style={{ backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-2xl p-12 shadow-2xl text-center">
                <i className="bi bi-hourglass-split text-3xl block mb-2" style={{ color: C.primary }} />
                <p className="text-sm" style={{ color: C.textMuted }}>Cargando pedido…</p>
            </div>
        </div>
    );

    if (!data) return null;
    const { pedido, detalles } = data;
    const estados = pedido.TipoEntrega === 'Envio' ? ESTADOS_ENVIO : ESTADOS_RECOJO;

    return (
        <div className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 flex-shrink-0"
                    style={{ borderBottom: `1px solid ${C.border}`, borderTop: `4px solid ${C.primary}` }}>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: C.primaryS }}>
                            <i className="bi bi-receipt text-lg" style={{ color: C.primary }} />
                        </div>
                        <div>
                            <h3 className="font-bold text-base m-0" style={{ color: C.text }}>
                                Pedido #{pedido.CodigoPedido}
                            </h3>
                            <p className="text-xs m-0" style={{ color: C.textMuted }}>{fmtDate(pedido.Fecha ?? pedido.CreatedAt)}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <EstadoBadge estado={pedido.Estado} />
                        <button onClick={onClose}
                            className="w-8 h-8 rounded-lg flex items-center justify-center border-none bg-transparent cursor-pointer text-lg hover:bg-[#f1f5f9] transition-colors"
                            style={{ color: C.textMuted }}>×</button>
                    </div>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">

                    {/* Info cliente */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2 rounded-xl p-4" style={{ background: C.bg, border: `1px solid ${C.border}` }}>
                            <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: C.textMuted }}>
                                <i className="bi bi-person-circle mr-1" />Datos del cliente
                            </p>
                            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                                {[
                                    ['Nombre',   pedido.NombreCliente],
                                    ['Email',    pedido.EmailCliente],
                                    ['Teléfono', pedido.TelefonoCliente],
                                    ['Entrega',  <TipoBadge tipo={pedido.TipoEntrega} />],
                                    ['Origen',   <OrigenBadge origen={pedido.Origen} />],
                                    ['Pago',     pedido.MetodoPago],
                                    pedido.DireccionEnvio ? ['Dirección', pedido.DireccionEnvio] : null,
                                    pedido.EnviadoAt ? ['Enviado', fmtDate(pedido.EnviadoAt)] : null,
                                    pedido.EntregadoAt ? ['Entregado', fmtDate(pedido.EntregadoAt)] : null,
                                ].filter(Boolean).map(([k, v]) => (
                                    <div key={k} className="flex gap-2">
                                        <span className="font-semibold flex-shrink-0" style={{ color: C.textMuted }}>{k}:</span>
                                        <span style={{ color: C.text }}>{v}</span>
                                    </div>
                                ))}
                            </div>
                            {pedido.Notas && (
                                <p className="text-xs mt-2 italic" style={{ color: C.textMuted }}>
                                    <i className="bi bi-chat-text mr-1" />{pedido.Notas}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Productos */}
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: C.textMuted }}>
                            <i className="bi bi-box-seam mr-1" />Productos ({detalles.length})
                        </p>
                        <div className="space-y-2">
                            {detalles.map(d => (
                                <div key={d.DetallePedidoWebId}
                                    className="flex items-center gap-3 p-3 rounded-xl"
                                    style={{ border: `1px solid ${C.border}` }}>
                                    <img src={fotoUrl(d.Foto)} alt={d.NombreProducto}
                                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                                        onError={e => { e.target.src = '/img/no-image.jpg'; }} />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-sm m-0 truncate" style={{ color: C.text }}>{d.NombreProducto}</p>
                                        {d.Marca && <p className="text-xs m-0" style={{ color: C.textMuted }}>{d.Marca}</p>}
                                    </div>
                                    <div className="text-right flex-shrink-0">
                                        <p className="text-xs m-0" style={{ color: C.textMuted }}>x{d.Cantidad} × {fmt(d.PrecioUnitario)}</p>
                                        <p className="font-bold text-sm m-0" style={{ color: C.text }}>{fmt(d.Subtotal)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Totales */}
                    <div className="rounded-xl p-4" style={{ background: C.primaryS, border: `1px solid rgba(76,184,239,0.20)` }}>
                        <div className="space-y-1.5 text-sm">
                            {[
                                { l: 'Subtotal',    v: fmt(pedido.Subtotal) },
                                { l: 'Envío',       v: Number(pedido.CostoEnvio) === 0 ? 'Gratis' : fmt(pedido.CostoEnvio) },
                            ].map(r => (
                                <div key={r.l} className="flex justify-between">
                                    <span style={{ color: C.textMuted }}>{r.l}</span>
                                    <span style={{ color: C.textMid }}>{r.v}</span>
                                </div>
                            ))}
                            <div className="flex justify-between font-black text-base pt-2" style={{ borderTop: `1px solid rgba(76,184,239,0.25)`, color: C.primaryD }}>
                                <span>Total</span>
                                <span>{fmt(pedido.MontoTotal)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Cambiar estado */}
                    <div className="rounded-xl p-4" style={{ background: C.bg, border: `1px solid ${C.border}` }}>
                        <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: C.textMuted }}>
                            <i className="bi bi-arrow-repeat mr-1" />Actualizar estado
                        </p>
                        <div className="flex gap-2">
                            <select value={nuevoEstado} onChange={e => setNuevo(e.target.value)}
                                className="flex-1 px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                                style={{ borderColor: C.border, color: C.text }}>
                                {estados.map(e => (
                                    <option key={e} value={e}>{e}</option>
                                ))}
                            </select>
                            <button onClick={handleEstado}
                                disabled={saving || nuevoEstado === pedido.Estado}
                                className="px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer disabled:opacity-50 transition-all flex items-center gap-2"
                                style={{ background: `linear-gradient(135deg,${C.primary},${C.primaryD})` }}>
                                {saving ? <><i className="bi bi-hourglass-split" />Guardando…</> : <><i className="bi bi-save-fill" />Actualizar</>}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ── Main component ─────────────────────────────────────────────────── */
export default function PedidosWeb() {
    const location = useLocation();
    const tipoRuta = location.pathname.includes('pedidos-envio')
        ? 'Envio'
        : location.pathname.includes('pedidos-recojo')
            ? 'Recojo'
            : '';
    const tipoBloqueado = Boolean(tipoRuta);
    const titulo = tipoRuta === 'Envio'
        ? 'Pedidos para envío'
        : tipoRuta === 'Recojo'
            ? 'Pedidos para recojo'
            : 'Pedidos Web';

    const [lista, setLista]         = useState([]);
    const [stats, setStats]         = useState({});
    const [meta, setMeta]           = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage]           = useState(1);
    const [search, setSearch]       = useState('');
    const [filtroEstado, setFiltroE] = useState('');
    const [filtroTipo, setFiltroT]  = useState(tipoRuta);
    const [filtroOrigen, setFiltroO] = useState('');
    const [loading, setLoading]     = useState(true);
    const [detallePedidoId, setDetalle] = useState(null);
    const [toast, setToast]         = useState(null);

    const showToast = (type, text) => setToast({ type, text });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/pedidos', {
                params: { page, search, estado: filtroEstado, tipo: filtroTipo, origen: filtroOrigen },
            });
            setLista(data.data ?? []);
            setStats(data.stats ?? {});
            setMeta({ current_page: data.current_page ?? 1, last_page: data.last_page ?? 1, total: data.total ?? 0 });
        } finally { setLoading(false); }
    }, [page, search, filtroEstado, filtroTipo, filtroOrigen]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setFiltroT(tipoRuta); }, [tipoRuta]);
    useEffect(() => { setPage(1); }, [search, filtroEstado, filtroTipo, filtroOrigen]);

    return (
        <AdminLayout title={titulo} icon="bi bi-globe">
            {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
            {detallePedidoId && (
                <ModalDetalle
                    pedidoId={detallePedidoId}
                    onClose={() => setDetalle(null)}
                    onEstadoChange={() => { showToast('success', 'Estado actualizado.'); load(); }}
                />
            )}

            {/* ── Stats ── */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                <StatCard icon="bi-globe"          label="Total"       value={stats.total ?? 0}      color={C.primary} bg={C.primaryS} />
                <StatCard icon="bi-clock-history"  label="Pendientes"  value={stats.pendientes ?? 0} color={C.amber}   bg={C.amberS}
                    sub={stats.pendientes > 0 ? '¡Atención!' : undefined} />
                <StatCard icon="bi-gear-fill"      label="En proceso"  value={stats.enProceso ?? 0}  color={C.purple}  bg={C.purpleS} />
                <StatCard icon="bi-check-circle"   label="Entregados"  value={stats.entregados ?? 0} color={C.green}   bg={C.greenS}  />
                <StatCard icon="bi-x-circle"       label="Cancelados"  value={stats.cancelados ?? 0} color={C.red}     bg={C.redS}    />
                <StatCard icon="bi-cash-stack"     label="Facturado"   value={`S/ ${Number(stats.totalVentas ?? 0).toFixed(0)}`} color={C.primaryD} bg={C.primaryS} />
            </div>

            {/* ── Toolbar ── */}
            <div className="flex items-center gap-3 mb-5 flex-wrap">
                {/* Search */}
                <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 flex-1 min-w-[200px] max-w-sm"
                    style={{ border: `1px solid ${C.border}` }}>
                    <i className="bi bi-search text-sm" style={{ color: C.textMuted }} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Código, cliente, email…"
                        className="flex-1 border-none outline-none text-sm bg-transparent" style={{ color: C.text }} />
                    {search && <button onClick={() => setSearch('')} className="bg-transparent border-none cursor-pointer text-sm" style={{ color: C.textMuted }}>×</button>}
                </div>

                {/* Filtro Estado */}
                <select value={filtroEstado} onChange={e => setFiltroE(e.target.value)}
                    className="px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                    style={{ borderColor: C.border, color: C.textMid }}>
                    <option value="">Todos los estados</option>
                    {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>

                {/* Filtro Tipo */}
                <select value={filtroTipo} onChange={e => setFiltroT(e.target.value)}
                    disabled={tipoBloqueado}
                    className="px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                    style={{ borderColor: C.border, color: C.textMid }}>
                    <option value="">Envío y recojo</option>
                    <option value="Envio">Solo envío</option>
                    <option value="Recojo">Solo recojo</option>
                </select>

                {/* Filtro Origen */}
                <select value={filtroOrigen} onChange={e => setFiltroO(e.target.value)}
                    className="px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                    style={{ borderColor: C.border, color: C.textMid }}>
                    <option value="">App y Web</option>
                    <option value="App">Solo app</option>
                    <option value="Web">Solo web</option>
                </select>
            </div>

            {/* ── Table ── */}
            <div className="bg-white rounded-2xl overflow-hidden"
                style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                                {['Pedido', 'Cliente', 'Fecha', 'Entrega', 'Origen', 'Pago', 'Total', 'Estado', ''].map(h => (
                                    <th key={h} className="px-4 py-3.5 text-left whitespace-nowrap"
                                        style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.textMuted }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={9} className="py-14 text-center">
                                    <i className="bi bi-hourglass-split text-2xl block mb-2" style={{ color: C.primary }} />
                                    <span className="text-sm" style={{ color: C.textMuted }}>Cargando pedidos…</span>
                                </td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={9} className="py-16 text-center">
                                    <i className="bi bi-inbox text-4xl block mb-2 opacity-20" style={{ color: C.textMuted }} />
                                    <p className="text-sm m-0" style={{ color: C.textMuted }}>No hay pedidos registrados</p>
                                </td></tr>
                            ) : lista.map(p => (
                                <tr key={p.PedidoWebId}
                                    className="transition-colors cursor-pointer"
                                    style={{ borderBottom: '1px solid #f1f5f9' }}
                                    onMouseEnter={e => e.currentTarget.style.background = C.primaryS}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                    onClick={() => setDetalle(p.PedidoWebId)}>
                                    <td className="px-4 py-3.5">
                                        <p className="font-mono text-xs font-bold m-0" style={{ color: C.primaryD }}>
                                            {p.CodigoPedido}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <p className="font-semibold text-sm m-0 whitespace-nowrap" style={{ color: C.text }}>
                                            {p.NombreCliente}
                                        </p>
                                        <p className="text-xs m-0" style={{ color: C.textMuted }}>{p.TelefonoCliente}</p>
                                    </td>
                                    <td className="px-4 py-3.5 text-xs whitespace-nowrap" style={{ color: C.textMuted }}>
                                        {fmtDate(p.Fecha ?? p.CreatedAt)}
                                    </td>
                                    <td className="px-4 py-3.5"><TipoBadge tipo={p.TipoEntrega} /></td>
                                    <td className="px-4 py-3.5"><OrigenBadge origen={p.Origen} /></td>
                                    <td className="px-4 py-3.5">
                                        <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                                            style={{ background: '#f1f5f9', color: C.textMid }}>
                                            {p.MetodoPago ?? '—'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5 font-bold text-sm whitespace-nowrap" style={{ color: C.text }}>
                                        {fmt(p.MontoTotal)}
                                    </td>
                                    <td className="px-4 py-3.5"><EstadoBadge estado={p.Estado} /></td>
                                    <td className="px-4 py-3.5">
                                        <button
                                            onClick={e => { e.stopPropagation(); setDetalle(p.PedidoWebId); }}
                                            className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                            style={{ background: C.primaryS, color: C.primary }}
                                            title="Ver detalle">
                                            <i className="bi bi-eye text-sm" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {meta.last_page > 1 && (
                    <div className="flex items-center justify-between px-5 py-4" style={{ borderTop: `1px solid ${C.border}` }}>
                        <p className="text-xs m-0" style={{ color: C.textMuted }}>
                            Página {meta.current_page} de {meta.last_page} — {meta.total} pedidos
                        </p>
                        <div className="flex gap-2">
                            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer disabled:opacity-40 bg-white"
                                style={{ border: `1px solid ${C.border}`, color: C.textMid }}>
                                <i className="bi bi-chevron-left" /> Anterior
                            </button>
                            <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}
                                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer disabled:opacity-40 bg-white"
                                style={{ border: `1px solid ${C.border}`, color: C.textMid }}>
                                Siguiente <i className="bi bi-chevron-right" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Hint: click row */}
            <p className="text-xs mt-3 text-center" style={{ color: C.textMuted }}>
                <i className="bi bi-hand-index mr-1" />Haz clic en cualquier fila para ver el detalle y cambiar el estado
            </p>
        </AdminLayout>
    );
}
