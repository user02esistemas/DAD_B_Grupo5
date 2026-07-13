import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

/* ── Design tokens ─────────────────────────────────────────────────── */
const C = {
    primary:     '#4CB8EF',
    primaryD:    '#1a9fd4',
    primaryS:    'rgba(76,184,239,0.10)',
    primaryG:    'rgba(76,184,239,0.25)',
    green:       '#22c55e',
    greenS:      'rgba(34,197,94,0.10)',
    red:         '#ef4444',
    redS:        'rgba(239,68,68,0.08)',
    amber:       '#f59e0b',
    amberS:      'rgba(245,158,11,0.10)',
    text:        '#0f172a',
    textMid:     '#334155',
    textMuted:   '#64748b',
    border:      '#e2e8f0',
    bg:          '#f8fafc',
};

const EMPTY = {
    nombre: '', apellido: '', numero_documento: '',
    email: '', telefono: '', direccion: '', fecha_nacimiento: '',
};

const FICHA_SECTIONS = [
    { id: 'datos', label: 'Datos del cliente', icon: 'bi-person-vcard' },
    { id: 'ventas', label: 'Historial de ventas', icon: 'bi-receipt' },
    { id: 'cotizaciones', label: 'Cotizaciones', icon: 'bi-file-earmark-text' },
    { id: 'seguimientos', label: 'Seguimientos', icon: 'bi-telephone-forward' },
    { id: 'tareas', label: 'Tareas', icon: 'bi-check2-square' },
    { id: 'notas', label: 'Notas', icon: 'bi-journal-text' },
    { id: 'oportunidades', label: 'Oportunidades', icon: 'bi-graph-up-arrow' },
];

const money = value => new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value ?? 0));
const shortDate = value => value ? new Date(value).toLocaleDateString('es-PE') : '-';

/* ── Shared primitives ─────────────────────────────────────────────── */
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

function Confirm({ msg, onConfirm, onCancel }) {
    return (
        <div className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
                <div className="text-center mb-5">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                        style={{ background: msg.danger ? C.redS : C.amberS }}>
                        <i className="bi bi-exclamation-triangle-fill text-2xl"
                            style={{ color: msg.danger ? C.red : C.amber }} />
                    </div>
                    <h3 className="font-bold text-base mb-1" style={{ color: C.text }}>{msg.title}</h3>
                    <p className="text-sm" style={{ color: C.textMuted }}>{msg.text}</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white hover:bg-[#f1f5f9] transition-colors"
                        style={{ border: `1px solid ${C.border}`, color: C.textMuted }}>Cancelar</button>
                    <button onClick={onConfirm}
                        className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer border-none transition-all"
                        style={{ background: msg.danger ? C.red : C.primary }}>
                        {msg.btn ?? 'Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, color, bg }) {
    return (
        <div className="bg-white rounded-2xl p-5 flex items-center gap-4"
            style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: bg }}>
                <i className={`bi ${icon} text-xl`} style={{ color }} />
            </div>
            <div>
                <p className="text-xs font-bold uppercase tracking-wider m-0" style={{ color: C.textMuted }}>{label}</p>
                <p className="font-black text-2xl m-0 leading-tight" style={{ color }}>{value}</p>
            </div>
        </div>
    );
}

function EstadoBadge({ estado }) {
    const ok = estado === 'Activo';
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
            style={{ background: ok ? C.greenS : C.redS, color: ok ? C.green : C.red }}>
            {ok && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.green }} />}
            {estado}
        </span>
    );
}

function Field({ label, required, children }) {
    return (
        <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: C.textMid }}>
                {label}{required && <span style={{ color: C.red }}> *</span>}
            </label>
            {children}
        </div>
    );
}

/* ── Main component ─────────────────────────────────────────────────── */
export default function Clientes() {
    const [lista, setLista]       = useState([]);
    const [meta, setMeta]         = useState({ current_page: 1, last_page: 1, total: 0, totalActivos: 0, totalInactivos: 0 });
    const [search, setSearch]     = useState('');
    const [page, setPage]         = useState(1);
    const [loading, setLoading]   = useState(true);
    const [modal, setModal]       = useState(false);
    const [editId, setEditId]     = useState(null);
    const [form, setForm]         = useState(EMPTY);
    const [saving, setSaving]     = useState(false);
    const [toast, setToast]       = useState(null);
    const [confirm, setConfirm]   = useState(null);
    const [ficha, setFicha]       = useState(null);
    const [fichaLoading, setFichaLoading] = useState(false);
    const [fichaTab, setFichaTab] = useState('datos');

    const showToast = (type, text) => setToast({ type, text });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/clientes', { params: { search, page } });
            setLista(data.data ?? []);
            setMeta({
                current_page:   data.current_page ?? 1,
                last_page:      data.last_page ?? 1,
                total:          data.total ?? 0,
                totalActivos:   data.totalActivos ?? 0,
                totalInactivos: data.totalInactivos ?? 0,
            });
        } finally { setLoading(false); }
    }, [search, page]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setPage(1); }, [search]);

    const openCreate = () => { setEditId(null); setForm(EMPTY); setModal(true); };
    const openEdit = (c) => {
        setEditId(c.ClienteId);
        setForm({
            nombre:           c.Nombre ?? '',
            apellido:         c.Apellido ?? '',
            numero_documento: c.NumeroDocumento ?? '',
            email:            c.Email ?? '',
            telefono:         c.Telefono ?? '',
            direccion:        c.Direccion ?? '',
            fecha_nacimiento: c.FechaNacimiento ? c.FechaNacimiento.slice(0, 10) : '',
        });
        setModal(true);
    };

    const openFicha = async (cliente) => {
        setFicha({ cliente, ventas: [], resumen: {} });
        setFichaTab('datos');
        setFichaLoading(true);
        try {
            const { data } = await api.get(`/admin/clientes/${cliente.ClienteId}`);
            setFicha(data);
        } catch {
            showToast('error', 'No se pudo cargar la ficha del cliente.');
            setFicha(null);
        } finally {
            setFichaLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = editId
                ? await api.put(`/admin/clientes/${editId}`, form)
                : await api.post('/admin/clientes', form);
            if (data.success) { setModal(false); showToast('success', data.message); load(); }
            else showToast('error', data.message);
        } finally { setSaving(false); }
    };

    const handleToggle = (c) => {
        const off = c.Estado === 'Activo';
        setConfirm({
            title:  off ? '¿Desactivar cliente?' : '¿Activar cliente?',
            text:   off ? 'No aparecerá en ventas activas.' : 'Volverá a estar disponible.',
            btn:    off ? 'Sí, desactivar' : 'Sí, activar',
            danger: off,
            onConfirm: async () => {
                setConfirm(null);
                const { data } = await api.patch(`/admin/clientes/${c.ClienteId}/estado`);
                if (data.success) { showToast('success', off ? 'Cliente desactivado.' : 'Cliente activado.'); load(); }
            },
        });
    };

    const inp = `w-full px-3 py-2.5 border rounded-xl text-sm outline-none transition-colors bg-white`;
    const inpStyle = { borderColor: C.border, color: C.text };
    const inpFocus = { '--tw-ring-color': C.primaryG };

    return (
        <AdminLayout title="Clientes" icon="bi bi-people-fill">
            {toast   && <Toast   msg={toast}   onClose={() => setToast(null)} />}
            {confirm && <Confirm msg={confirm} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

            {/* ── Stats ── */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <StatCard icon="bi-people"         label="Total Clientes" value={meta.total}          color={C.primary} bg={C.primaryS} />
                <StatCard icon="bi-person-check"   label="Activos"        value={meta.totalActivos}   color={C.green}   bg={C.greenS}   />
                <StatCard icon="bi-person-x"       label="Inactivos"      value={meta.totalInactivos} color={C.red}     bg={C.redS}     />
            </div>

            {/* ── Toolbar ── */}
            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 flex-1 min-w-[200px] max-w-sm"
                    style={{ border: `1px solid ${C.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <i className="bi bi-search text-sm" style={{ color: C.textMuted }} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por nombre, DNI, email…"
                        className="flex-1 border-none outline-none text-sm bg-transparent" style={{ color: C.text }} />
                    {search && (
                        <button onClick={() => setSearch('')} className="bg-transparent border-none cursor-pointer text-sm" style={{ color: C.textMuted }}>×</button>
                    )}
                </div>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.primaryD})`, boxShadow: `0 4px 14px ${C.primaryG}` }}>
                    <i className="bi bi-plus-circle-fill" /> Nuevo Cliente
                </button>
            </div>

            {/* ── Table ── */}
            <div className="bg-white rounded-2xl overflow-hidden"
                style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                                {['Cliente', 'DNI', 'Correo', 'Teléfono', 'Dirección', 'Estado', ''].map(h => (
                                    <th key={h} className="px-5 py-3.5 text-left whitespace-nowrap"
                                        style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.textMuted }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={7} className="py-14 text-center">
                                    <i className="bi bi-hourglass-split text-2xl block mb-2" style={{ color: C.primary }} />
                                    <span className="text-sm" style={{ color: C.textMuted }}>Cargando clientes…</span>
                                </td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={7} className="py-16 text-center">
                                    <i className="bi bi-people text-4xl block mb-2 opacity-20" style={{ color: C.textMuted }} />
                                    <p className="text-sm m-0" style={{ color: C.textMuted }}>No hay clientes registrados</p>
                                </td></tr>
                            ) : lista.map(c => (
                                <tr key={c.ClienteId}
                                    className="transition-colors"
                                    style={{ borderBottom: `1px solid #f1f5f9` }}
                                    onMouseEnter={e => e.currentTarget.style.background = C.primaryS}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
                                                style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.primaryD})` }}>
                                                {(c.Nombre?.[0] ?? '?').toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-semibold m-0 text-sm" style={{ color: C.text }}>{c.Nombre} {c.Apellido}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 font-mono text-sm" style={{ color: C.textMid }}>{c.NumeroDocumento}</td>
                                    <td className="px-5 py-3.5 text-sm" style={{ color: C.textMid }}>{c.Email}</td>
                                    <td className="px-5 py-3.5 text-sm" style={{ color: C.textMid }}>{c.Telefono}</td>
                                    <td className="px-5 py-3.5 text-sm max-w-[180px] truncate" style={{ color: C.textMuted }} title={c.Direccion}>{c.Direccion}</td>
                                    <td className="px-5 py-3.5"><EstadoBadge estado={c.Estado} /></td>
                                    <td className="px-5 py-3.5">
                                        <div className="flex items-center gap-1.5">
                                            <button onClick={() => openFicha(c)} title="Ver ficha"
                                                className="h-8 px-2.5 rounded-lg flex items-center justify-center gap-1.5 border-none cursor-pointer transition-colors text-xs font-bold whitespace-nowrap"
                                                style={{ background: C.amberS, color: C.amber }}>
                                                <i className="bi bi-person-vcard text-sm" /> Ver ficha
                                            </button>
                                            {c.Estado === 'Activo' && (
                                                <button onClick={() => openEdit(c)} title="Editar"
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                    style={{ background: C.primaryS, color: C.primary }}
                                                    onMouseEnter={e => e.currentTarget.style.background = C.primaryG}
                                                    onMouseLeave={e => e.currentTarget.style.background = C.primaryS}>
                                                    <i className="bi bi-pencil text-sm" />
                                                </button>
                                            )}
                                            <button onClick={() => handleToggle(c)}
                                                title={c.Estado === 'Activo' ? 'Desactivar' : 'Activar'}
                                                className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                style={{ background: c.Estado === 'Activo' ? C.redS : C.greenS, color: c.Estado === 'Activo' ? C.red : C.green }}>
                                                <i className={`bi ${c.Estado === 'Activo' ? 'bi-slash-circle' : 'bi-arrow-counterclockwise'} text-sm`} />
                                            </button>
                                        </div>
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
                            Página {meta.current_page} de {meta.last_page} — {meta.total} registros
                        </p>
                        <div className="flex gap-2">
                            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer disabled:opacity-40 transition-colors bg-white"
                                style={{ border: `1px solid ${C.border}`, color: C.textMid }}>
                                <i className="bi bi-chevron-left" /> Anterior
                            </button>
                            <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}
                                className="px-3 py-1.5 rounded-lg border text-xs cursor-pointer disabled:opacity-40 transition-colors bg-white"
                                style={{ border: `1px solid ${C.border}`, color: C.textMid }}>
                                Siguiente <i className="bi bi-chevron-right" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {ficha && (
                <div className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)' }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden" style={{ maxHeight: '92vh' }}>
                        <div className="flex items-center justify-between px-6 py-4"
                            style={{ borderBottom: `1px solid ${C.border}`, borderTop: `4px solid ${C.primary}` }}>
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-black"
                                    style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.primaryD})` }}>
                                    {(ficha.cliente?.Nombre?.[0] ?? '?').toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-base m-0 truncate" style={{ color: C.text }}>
                                        Ficha de {ficha.cliente?.Nombre} {ficha.cliente?.Apellido}
                                    </h3>
                                    <p className="text-xs m-0" style={{ color: C.textMuted }}>
                                        Información comercial e historial del cliente
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setFicha(null)} aria-label="Cerrar ficha"
                                className="w-9 h-9 rounded-lg flex items-center justify-center border-none bg-transparent cursor-pointer text-xl hover:bg-[#f1f5f9]"
                                style={{ color: C.textMuted }}>×</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-[230px_1fr] overflow-hidden" style={{ minHeight: 500, maxHeight: 'calc(92vh - 78px)' }}>
                            <aside className="p-3 overflow-y-auto" style={{ background: C.bg, borderRight: `1px solid ${C.border}` }}>
                                {FICHA_SECTIONS.map(section => (
                                    <button key={section.id} onClick={() => setFichaTab(section.id)}
                                        className="w-full flex items-center gap-2.5 px-3 py-2.5 mb-1 rounded-xl border-none text-left text-sm cursor-pointer transition-colors"
                                        style={{
                                            background: fichaTab === section.id ? C.primaryS : 'transparent',
                                            color: fichaTab === section.id ? C.primaryD : C.textMid,
                                            fontWeight: fichaTab === section.id ? 700 : 500,
                                        }}>
                                        <i className={`bi ${section.icon}`} /> {section.label}
                                    </button>
                                ))}
                            </aside>

                            <section className="p-6 overflow-y-auto">
                                {fichaLoading ? (
                                    <div className="h-full flex flex-col items-center justify-center" style={{ color: C.textMuted }}>
                                        <i className="bi bi-hourglass-split text-3xl mb-3" style={{ color: C.primary }} />
                                        <span className="text-sm">Cargando ficha...</span>
                                    </div>
                                ) : fichaTab === 'datos' ? (
                                    <div>
                                        <div className="flex items-center justify-between gap-3 mb-5">
                                            <div>
                                                <h4 className="font-bold text-lg m-0" style={{ color: C.text }}>Datos del cliente</h4>
                                                <p className="text-sm m-0" style={{ color: C.textMuted }}>Información principal y resumen comercial.</p>
                                            </div>
                                            <EstadoBadge estado={ficha.cliente?.Estado} />
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                                            {[
                                                ['DNI', ficha.cliente?.NumeroDocumento, 'bi-person-badge'],
                                                ['Teléfono', ficha.cliente?.Telefono, 'bi-telephone'],
                                                ['Correo', ficha.cliente?.Email, 'bi-envelope'],
                                                ['Nacimiento', shortDate(ficha.cliente?.FechaNacimiento), 'bi-calendar3'],
                                                ['Dirección', ficha.cliente?.Direccion, 'bi-geo-alt'],
                                            ].map(([label, value, icon]) => (
                                                <div key={label} className="rounded-xl p-3" style={{ border: `1px solid ${C.border}`, background: C.bg }}>
                                                    <p className="text-xs font-bold uppercase tracking-wide m-0 mb-1" style={{ color: C.textMuted }}>
                                                        <i className={`bi ${icon} mr-1.5`} />{label}
                                                    </p>
                                                    <p className="text-sm font-medium m-0 break-words" style={{ color: C.textMid }}>{value || '-'}</p>
                                                </div>
                                            ))}
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <StatCard icon="bi-receipt" label="Ventas registradas" value={ficha.resumen?.cantidadVentas ?? 0} color={C.primary} bg={C.primaryS} />
                                            <StatCard icon="bi-cash-coin" label="Total comprado" value={money(ficha.resumen?.totalComprado)} color={C.green} bg={C.greenS} />
                                        </div>
                                    </div>
                                ) : fichaTab === 'ventas' ? (
                                    <div>
                                        <h4 className="font-bold text-lg m-0 mb-1" style={{ color: C.text }}>Historial de ventas</h4>
                                        <p className="text-sm mt-0 mb-5" style={{ color: C.textMuted }}>Las 20 ventas más recientes asociadas al cliente.</p>
                                        {(ficha.ventas ?? []).length === 0 ? (
                                            <div className="text-center py-14 rounded-2xl" style={{ background: C.bg, color: C.textMuted }}>
                                                <i className="bi bi-receipt text-4xl block mb-2 opacity-30" />
                                                <p className="m-0 text-sm">Este cliente todavía no tiene ventas registradas.</p>
                                            </div>
                                        ) : (
                                            <div className="overflow-x-auto rounded-xl" style={{ border: `1px solid ${C.border}` }}>
                                                <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                                                    <thead style={{ background: C.bg }}><tr>
                                                        {['Fecha', 'Comprobante', 'Pago', 'Estado', 'Total'].map(h => <th key={h} className="px-3 py-3 text-left text-xs" style={{ color: C.textMuted }}>{h}</th>)}
                                                    </tr></thead>
                                                    <tbody>{ficha.ventas.map(v => (
                                                        <tr key={v.VentaId} style={{ borderTop: `1px solid ${C.border}` }}>
                                                            <td className="px-3 py-3">{shortDate(v.Fecha)}</td>
                                                            <td className="px-3 py-3">{v.TipoComprobanteNombre || 'Venta'} {v.Serie}-{v.Numero}</td>
                                                            <td className="px-3 py-3">{v.MetodoPago || '-'}</td>
                                                            <td className="px-3 py-3">{v.EstadoSunat || '-'}</td>
                                                            <td className="px-3 py-3 font-bold" style={{ color: C.green }}>{money(v.MontoTotal)}</td>
                                                        </tr>
                                                    ))}</tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center px-6">
                                        <i className={`bi ${FICHA_SECTIONS.find(section => section.id === fichaTab)?.icon} text-5xl mb-3`} style={{ color: C.primary, opacity: 0.45 }} />
                                        <h4 className="font-bold text-lg m-0 mb-1" style={{ color: C.text }}>
                                            {FICHA_SECTIONS.find(section => section.id === fichaTab)?.label}
                                        </h4>
                                        <p className="text-sm max-w-md m-0" style={{ color: C.textMuted }}>
                                            Sección preparada dentro de la ficha del cliente. Se activará cuando se implemente su flujo y almacenamiento.
                                        </p>
                                    </div>
                                )}
                            </section>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Modal ── */}
            {modal && (
                <div className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)' }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">

                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4"
                            style={{ borderBottom: `1px solid ${C.border}`, borderTop: `4px solid ${C.primary}` }}>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: C.primaryS }}>
                                    <i className="bi bi-person-plus-fill text-lg" style={{ color: C.primary }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base m-0" style={{ color: C.text }}>
                                        {editId ? 'Editar Cliente' : 'Nuevo Cliente'}
                                    </h3>
                                    <p className="text-xs m-0" style={{ color: C.textMuted }}>
                                        {editId ? 'Actualiza los datos del cliente' : 'Completa los datos para registrar'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setModal(false)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center border-none bg-transparent cursor-pointer text-lg transition-colors hover:bg-[#f1f5f9]"
                                style={{ color: C.textMuted }}>×</button>
                        </div>

                        <form onSubmit={handleSave} className="px-6 py-5 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Nombre" required>
                                    <input value={form.nombre} onChange={e => set('nombre', e.target.value)}
                                        required className={inp} style={inpStyle} placeholder="Nombre" />
                                </Field>
                                <Field label="Apellido" required>
                                    <input value={form.apellido} onChange={e => set('apellido', e.target.value)}
                                        required className={inp} style={inpStyle} placeholder="Apellido" />
                                </Field>
                                <Field label="DNI (8 dígitos)" required>
                                    <input value={form.numero_documento}
                                        onChange={e => set('numero_documento', e.target.value.replace(/\D/g, '').slice(0, 8))}
                                        required maxLength={8} placeholder="12345678"
                                        className={inp} style={inpStyle}
                                        readOnly={!!editId} />
                                </Field>
                                <Field label="Teléfono (9 dígitos)" required>
                                    <input value={form.telefono}
                                        onChange={e => set('telefono', e.target.value.replace(/\D/g, '').slice(0, 9))}
                                        required maxLength={9} placeholder="987654321"
                                        className={inp} style={inpStyle} />
                                </Field>
                                <Field label="Correo electrónico" required>
                                    <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
                                        required className={inp} style={inpStyle} placeholder="correo@email.com" />
                                </Field>
                                <Field label="Fecha de nacimiento" required>
                                    <input type="date" value={form.fecha_nacimiento} onChange={e => set('fecha_nacimiento', e.target.value)}
                                        required className={inp} style={inpStyle} />
                                </Field>
                                <div className="col-span-2">
                                    <Field label="Dirección" required>
                                        <input value={form.direccion} onChange={e => set('direccion', e.target.value)}
                                            required className={inp} style={inpStyle} placeholder="Av. Ejemplo 123, Lima" />
                                    </Field>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button type="button" onClick={() => setModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white hover:bg-[#f1f5f9] transition-colors"
                                    style={{ border: `1px solid ${C.border}`, color: C.textMuted }}>
                                    Cancelar
                                </button>
                                <button type="submit" disabled={saving}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer border-none flex items-center justify-center gap-2 transition-all"
                                    style={{ background: saving ? '#94a3b8' : `linear-gradient(135deg, ${C.primary}, ${C.primaryD})` }}>
                                    {saving
                                        ? <><i className="bi bi-hourglass-split" /> Guardando…</>
                                        : <><i className="bi bi-save-fill" /> {editId ? 'Actualizar' : 'Registrar'}</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
