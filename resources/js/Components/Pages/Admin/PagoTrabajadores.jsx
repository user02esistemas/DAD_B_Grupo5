import { useState, useEffect, useCallback } from 'react';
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
    text:     '#0f172a',
    textMid:  '#334155',
    textMuted:'#64748b',
    border:   '#e2e8f0',
    bg:       '#f8fafc',
};

const MESES = [
    'Enero','Febrero','Marzo','Abril','Mayo','Junio',
    'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
];

const fmt = (n) => `S/ ${Number(n ?? 0).toFixed(2)}`;
const fmtDate = (d) => d
    ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—';

const anioActual = new Date().getFullYear();
const ANIOS = Array.from({ length: 5 }, (_, i) => anioActual - i);

const EMPTY_FORM = {
    trabajadorId: '', mes: MESES[new Date().getMonth()],
    anio: String(anioActual), salario: '', bonificacion: '',
    descuento: '', observacion: '',
};

/* ── Primitives ─────────────────────────────────────────────────────── */
function Toast({ msg, onClose }) {
    useEffect(() => { const t = setTimeout(onClose, 3200); return () => clearTimeout(t); }, [onClose]);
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
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: C.redS }}>
                    <i className="bi bi-exclamation-triangle-fill text-2xl" style={{ color: C.red }} />
                </div>
                <h3 className="font-bold text-base mb-1" style={{ color: C.text }}>{msg.title}</h3>
                <p className="text-sm mb-5" style={{ color: C.textMuted }}>{msg.text}</p>
                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white hover:bg-[#f1f5f9]"
                        style={{ borderColor: C.border, color: C.textMuted }}>Cancelar</button>
                    <button onClick={onConfirm}
                        className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer border-none"
                        style={{ background: C.red }}>{msg.btn ?? 'Eliminar'}</button>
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
                <p className="text-xs font-bold uppercase tracking-wider m-0 mb-0.5" style={{ color: C.textMuted }}>{label}</p>
                <p className="font-black text-xl m-0 leading-tight" style={{ color }}>{value}</p>
            </div>
        </div>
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

/* ── Main ────────────────────────────────────────────────────────────── */
export default function PagoTrabajadores() {
    const [lista, setLista]         = useState([]);
    const [stats, setStats]         = useState({});
    const [meta, setMeta]           = useState({ current_page: 1, last_page: 1, total: 0 });
    const [page, setPage]           = useState(1);
    const [search, setSearch]       = useState('');
    const [filtroMes, setFiltroMes] = useState('');
    const [filtroAnio, setFiltroA]  = useState('');
    const [filtroEstado, setFiltroE]= useState('');
    const [loading, setLoading]     = useState(true);
    const [modal, setModal]         = useState(false);
    const [form, setForm]           = useState(EMPTY_FORM);
    const [trabajadores, setTrabs]  = useState([]);
    const [saving, setSaving]       = useState(false);
    const [toast, setToast]         = useState(null);
    const [confirm, setConfirm]     = useState(null);
    const [err, setErr]             = useState('');

    const showToast = (type, text) => setToast({ type, text });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    // Auto-calcular total
    const totalCalc = Number(form.salario || 0) + Number(form.bonificacion || 0) - Number(form.descuento || 0);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/pagos-trabajadores', {
                params: { page, search, mes: filtroMes, anio: filtroAnio, estado: filtroEstado },
            });
            setLista(data.data ?? []);
            setStats(data.stats ?? {});
            setMeta({ current_page: data.current_page ?? 1, last_page: data.last_page ?? 1, total: data.total ?? 0 });
        } finally { setLoading(false); }
    }, [page, search, filtroMes, filtroAnio, filtroEstado]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setPage(1); }, [search, filtroMes, filtroAnio, filtroEstado]);

    const openModal = async () => {
        if (trabajadores.length === 0) {
            const { data } = await api.get('/admin/pagos-trabajadores/trabajadores');
            setTrabs(data);
        }
        setForm(EMPTY_FORM);
        setErr('');
        setModal(true);
    };

    // Auto-fill salary when worker changes
    const handleTrabajadorChange = (id) => {
        set('trabajadorId', id);
        const trab = trabajadores.find(t => String(t.TrabajadorId) === String(id));
        if (trab) set('salario', String(trab.Salario));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setErr('');
        if (!form.trabajadorId) return setErr('Seleccione un trabajador.');
        setSaving(true);
        try {
            const { data } = await api.post('/admin/pagos-trabajadores', {
                trabajadorId: Number(form.trabajadorId),
                mes:          form.mes,
                anio:         Number(form.anio),
                salario:      Number(form.salario),
                bonificacion: Number(form.bonificacion || 0),
                descuento:    Number(form.descuento || 0),
                observacion:  form.observacion || null,
            });
            if (data.success) { setModal(false); showToast('success', data.message); load(); }
            else setErr(data.message);
        } finally { setSaving(false); }
    };

    const handlePagar = async (pago) => {
        const { data } = await api.patch(`/admin/pagos-trabajadores/${pago.PagoId}/marcar-pagado`);
        if (data.success) { showToast('success', data.message); load(); }
        else showToast('error', data.message);
    };

    const handleDelete = (pago) => {
        setConfirm({
            title: '¿Eliminar registro?',
            text: `Pago de ${pago.NombreCompleto} — ${pago.Mes} ${pago.Anio}`,
            btn: 'Sí, eliminar',
            onConfirm: async () => {
                setConfirm(null);
                const { data } = await api.delete(`/admin/pagos-trabajadores/${pago.PagoId}`);
                if (data.success) { showToast('success', data.message); load(); }
                else showToast('error', data.message);
            },
        });
    };

    const inp = 'w-full px-3 py-2.5 border rounded-xl text-sm outline-none bg-white transition-colors';
    const inpStyle = { borderColor: C.border, color: C.text };

    return (
        <AdminLayout title="Pagos a Trabajadores" icon="bi bi-currency-dollar">
            {toast   && <Toast   msg={toast}   onClose={() => setToast(null)} />}
            {confirm && <Confirm msg={confirm} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <StatCard icon="bi-receipt"          label="Total registros" value={stats.total ?? 0}                   color={C.primary} bg={C.primaryS} />
                <StatCard icon="bi-clock-history"    label="Pendientes"      value={stats.pendientes ?? 0}              color={C.amber}   bg={C.amberS}   />
                <StatCard icon="bi-check-circle-fill" label="Pagados"        value={stats.pagados ?? 0}                 color={C.green}   bg={C.greenS}   />
                <StatCard icon="bi-cash-stack"       label="Total pagado"    value={fmt(stats.totalPagado ?? 0)}        color={C.primaryD} bg={C.primaryS} />
            </div>

            {/* Toolbar */}
            <div className="flex items-center gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 flex-1 min-w-[180px] max-w-xs"
                    style={{ border: `1px solid ${C.border}` }}>
                    <i className="bi bi-search text-sm" style={{ color: C.textMuted }} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar trabajador…"
                        className="flex-1 border-none outline-none text-sm bg-transparent" style={{ color: C.text }} />
                    {search && <button onClick={() => setSearch('')} className="bg-transparent border-none cursor-pointer text-sm" style={{ color: C.textMuted }}>×</button>}
                </div>

                <select value={filtroMes} onChange={e => setFiltroMes(e.target.value)}
                    className="px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                    style={{ borderColor: C.border, color: C.textMid }}>
                    <option value="">Todos los meses</option>
                    {MESES.map(m => <option key={m} value={m}>{m}</option>)}
                </select>

                <select value={filtroAnio} onChange={e => setFiltroA(e.target.value)}
                    className="px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                    style={{ borderColor: C.border, color: C.textMid }}>
                    <option value="">Todos los años</option>
                    {ANIOS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>

                <select value={filtroEstado} onChange={e => setFiltroE(e.target.value)}
                    className="px-3 py-2.5 border rounded-xl text-sm outline-none bg-white cursor-pointer"
                    style={{ borderColor: C.border, color: C.textMid }}>
                    <option value="">Todos los estados</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Pagado">Pagado</option>
                </select>

                <button onClick={openModal}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90 ml-auto"
                    style={{ background: `linear-gradient(135deg,${C.primary},${C.primaryD})`, boxShadow: `0 4px 14px ${C.primaryG}` }}>
                    <i className="bi bi-plus-circle-fill" /> Registrar Pago
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl overflow-hidden"
                style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                                {['Trabajador','Cargo','Período','Salario','Bonif.','Desc.','Total','Estado','Fecha Pago',''].map(h => (
                                    <th key={h} className="px-4 py-3.5 text-left whitespace-nowrap"
                                        style={{ fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.textMuted }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={10} className="py-14 text-center">
                                    <i className="bi bi-hourglass-split text-2xl block mb-2" style={{ color: C.primary }} />
                                    <span className="text-sm" style={{ color: C.textMuted }}>Cargando registros…</span>
                                </td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={10} className="py-16 text-center">
                                    <i className="bi bi-currency-dollar text-4xl block mb-2 opacity-20" style={{ color: C.textMuted }} />
                                    <p className="text-sm m-0" style={{ color: C.textMuted }}>No hay registros de pago</p>
                                </td></tr>
                            ) : lista.map(p => {
                                const pagado = p.Estado === 'Pagado';
                                return (
                                    <tr key={p.PagoId}
                                        className="transition-colors"
                                        style={{ borderBottom: '1px solid #f1f5f9' }}
                                        onMouseEnter={e => e.currentTarget.style.background = C.primaryS}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold text-white"
                                                    style={{ background: `linear-gradient(135deg,${C.primary},${C.primaryD})` }}>
                                                    {(p.NombreCompleto?.[0] ?? '?').toUpperCase()}
                                                </div>
                                                <p className="font-semibold text-sm m-0 whitespace-nowrap" style={{ color: C.text }}>
                                                    {p.NombreCompleto}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                                                style={{ background: C.primaryS, color: C.primaryD }}>
                                                {p.NombreCargo ?? '—'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 whitespace-nowrap">
                                            <p className="text-sm font-medium m-0" style={{ color: C.text }}>{p.Mes}</p>
                                            <p className="text-xs m-0" style={{ color: C.textMuted }}>{p.Anio}</p>
                                        </td>
                                        <td className="px-4 py-3.5 text-sm font-semibold whitespace-nowrap" style={{ color: C.text }}>{fmt(p.Salario)}</td>
                                        <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: C.green }}>
                                            {Number(p.Bonificacion) > 0 ? `+${fmt(p.Bonificacion)}` : '—'}
                                        </td>
                                        <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: C.red }}>
                                            {Number(p.Descuento) > 0 ? `-${fmt(p.Descuento)}` : '—'}
                                        </td>
                                        <td className="px-4 py-3.5 font-black text-sm whitespace-nowrap" style={{ color: C.primaryD }}>
                                            {fmt(p.TotalPagado)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap"
                                                style={{ background: pagado ? C.greenS : C.amberS, color: pagado ? C.green : C.amber }}>
                                                {pagado
                                                    ? <><i className="bi bi-check-circle-fill" />Pagado</>
                                                    : <><i className="bi bi-clock-history" />Pendiente</>
                                                }
                                            </span>
                                        </td>
                                        <td className="px-4 py-3.5 text-sm whitespace-nowrap" style={{ color: C.textMuted }}>
                                            {fmtDate(p.FechaPago)}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-1.5">
                                                {!pagado && (
                                                    <button onClick={() => handlePagar(p)}
                                                        title="Marcar como pagado"
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                        style={{ background: C.greenS, color: C.green }}>
                                                        <i className="bi bi-check-lg text-sm" />
                                                    </button>
                                                )}
                                                {!pagado && (
                                                    <button onClick={() => handleDelete(p)}
                                                        title="Eliminar"
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                        style={{ background: C.redS, color: C.red }}>
                                                        <i className="bi bi-trash text-sm" />
                                                    </button>
                                                )}
                                                {pagado && (
                                                    <span className="text-xs" style={{ color: C.textMuted }}>—</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {meta.last_page > 1 && (
                    <div className="flex items-center justify-between px-5 py-4" style={{ borderTop: `1px solid ${C.border}` }}>
                        <p className="text-xs m-0" style={{ color: C.textMuted }}>
                            Página {meta.current_page} de {meta.last_page} — {meta.total} registros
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

            {/* Modal */}
            {modal && (
                <div className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)' }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">

                        <div className="flex items-center justify-between px-6 py-4"
                            style={{ borderBottom: `1px solid ${C.border}`, borderTop: `4px solid ${C.primary}` }}>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: C.primaryS }}>
                                    <i className="bi bi-currency-dollar text-lg" style={{ color: C.primary }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base m-0" style={{ color: C.text }}>Registrar Pago</h3>
                                    <p className="text-xs m-0" style={{ color: C.textMuted }}>Nuevo registro de nómina</p>
                                </div>
                            </div>
                            <button onClick={() => setModal(false)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center border-none bg-transparent cursor-pointer text-lg hover:bg-[#f1f5f9]"
                                style={{ color: C.textMuted }}>×</button>
                        </div>

                        <form onSubmit={handleSave} className="px-6 py-5 space-y-4">
                            {err && (
                                <div className="flex items-center gap-2 p-3 rounded-xl text-sm"
                                    style={{ background: C.redS, color: C.red }}>
                                    <i className="bi bi-exclamation-circle flex-shrink-0" />{err}
                                </div>
                            )}

                            <Field label="Trabajador" required>
                                <select value={form.trabajadorId}
                                    onChange={e => handleTrabajadorChange(e.target.value)}
                                    required className={inp} style={{ ...inpStyle, cursor: 'pointer' }}>
                                    <option value="">— Seleccionar trabajador —</option>
                                    {trabajadores.map(t => (
                                        <option key={t.TrabajadorId} value={t.TrabajadorId}>
                                            {t.NombreCompleto?.trim()} {t.NombreCargo ? `(${t.NombreCargo})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </Field>

                            <div className="grid grid-cols-2 gap-4">
                                <Field label="Mes" required>
                                    <select value={form.mes} onChange={e => set('mes', e.target.value)}
                                        required className={inp} style={{ ...inpStyle, cursor: 'pointer' }}>
                                        {MESES.map(m => <option key={m} value={m}>{m}</option>)}
                                    </select>
                                </Field>
                                <Field label="Año" required>
                                    <select value={form.anio} onChange={e => set('anio', e.target.value)}
                                        required className={inp} style={{ ...inpStyle, cursor: 'pointer' }}>
                                        {ANIOS.map(a => <option key={a} value={a}>{a}</option>)}
                                    </select>
                                </Field>

                                <Field label="Salario (S/)" required>
                                    <input type="number" min="0" step="0.01" value={form.salario}
                                        onChange={e => set('salario', e.target.value)}
                                        required placeholder="0.00" className={inp} style={inpStyle} />
                                </Field>
                                <Field label="Bonificación (S/)">
                                    <input type="number" min="0" step="0.01" value={form.bonificacion}
                                        onChange={e => set('bonificacion', e.target.value)}
                                        placeholder="0.00" className={inp} style={inpStyle} />
                                </Field>
                                <Field label="Descuento (S/)">
                                    <input type="number" min="0" step="0.01" value={form.descuento}
                                        onChange={e => set('descuento', e.target.value)}
                                        placeholder="0.00" className={inp} style={inpStyle} />
                                </Field>
                                <div>
                                    <label className="block text-xs font-semibold mb-1.5" style={{ color: C.textMid }}>Total a pagar</label>
                                    <div className="px-3 py-2.5 rounded-xl text-sm font-black"
                                        style={{ background: C.primaryS, color: C.primaryD, border: `1px solid rgba(76,184,239,0.25)` }}>
                                        {fmt(Math.max(0, totalCalc))}
                                    </div>
                                </div>
                            </div>

                            <Field label="Observación">
                                <textarea rows={2} value={form.observacion}
                                    onChange={e => set('observacion', e.target.value)}
                                    placeholder="Notas opcionales…"
                                    className={inp + ' resize-none'} style={inpStyle} />
                            </Field>

                            <div className="flex gap-3 pt-1">
                                <button type="button" onClick={() => setModal(false)}
                                    className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white hover:bg-[#f1f5f9]"
                                    style={{ borderColor: C.border, color: C.textMuted }}>Cancelar</button>
                                <button type="submit" disabled={saving}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer border-none flex items-center justify-center gap-2"
                                    style={{ background: saving ? '#94a3b8' : `linear-gradient(135deg,${C.primary},${C.primaryD})` }}>
                                    {saving ? <><i className="bi bi-hourglass-split" />Guardando…</> : <><i className="bi bi-save-fill" />Registrar</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
