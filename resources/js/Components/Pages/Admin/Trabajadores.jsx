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

const EMPTY = {
    nombre: '', apellido: '', numeroDocumento: '',
    telefono: '', cargoId: '', fechaInicio: '', salario: '',
};

const fmt = (n) => `S/ ${Number(n ?? 0).toFixed(2)}`;
const fmtDate = (d) => d ? new Date(d + 'T00:00:00').toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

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
                        className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer border-none"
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
export default function Trabajadores() {
    const [lista, setLista]       = useState([]);
    const [cargos, setCargos]     = useState([]);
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

    const showToast = (type, text) => setToast({ type, text });
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/trabajadores', { params: { search, page } });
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
    useEffect(() => {
        api.get('/admin/cargos').then(r => setCargos(r.data)).catch(() => {});
    }, []);

    const openCreate = () => { setEditId(null); setForm(EMPTY); setModal(true); };
    const openEdit = (t) => {
        setEditId(t.TrabajadorId);
        setForm({
            nombre:          t.Nombre ?? '',
            apellido:        t.Apellido ?? '',
            numeroDocumento: t.NumeroDocumento ?? '',
            telefono:        t.Telefono ?? '',
            cargoId:         t.CargoId ?? '',
            fechaInicio:     t.FechaInicio ? t.FechaInicio.slice(0, 10) : '',
            salario:         t.Salario ?? '',
        });
        setModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = editId
                ? await api.put(`/admin/trabajadores/${editId}`, form)
                : await api.post('/admin/trabajadores', form);
            if (data.success) { setModal(false); showToast('success', data.message); load(); }
            else showToast('error', data.message);
        } finally { setSaving(false); }
    };

    const handleDelete = (t) => {
        setConfirm({
            title: '¿Desactivar trabajador?',
            text:  `${t.Nombre} ${t.Apellido} será marcado como inactivo.`,
            btn:   'Sí, desactivar',
            danger: true,
            onConfirm: async () => {
                setConfirm(null);
                const { data } = await api.delete(`/admin/trabajadores/${t.TrabajadorId}`);
                if (data.success) { showToast('success', 'Trabajador desactivado.'); load(); }
            },
        });
    };

    const handleRestore = async (t) => {
        const { data } = await api.patch(`/admin/trabajadores/${t.TrabajadorId}/restore`);
        if (data.success) { showToast('success', 'Trabajador reactivado.'); load(); }
    };

    const inp = 'w-full px-3 py-2.5 border rounded-xl text-sm outline-none transition-colors bg-white';
    const inpStyle = { borderColor: C.border, color: C.text };

    return (
        <AdminLayout title="Trabajadores" icon="bi bi-person-lines-fill">
            {toast   && <Toast   msg={toast}   onClose={() => setToast(null)} />}
            {confirm && <Confirm msg={confirm} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <StatCard icon="bi-person-lines-fill" label="Total"    value={meta.total}          color={C.primary} bg={C.primaryS} />
                <StatCard icon="bi-person-check-fill" label="Activos"  value={meta.totalActivos}   color={C.green}   bg={C.greenS}   />
                <StatCard icon="bi-person-dash-fill"  label="Inactivos" value={meta.totalInactivos} color={C.red}     bg={C.redS}     />
            </div>

            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 flex-1 min-w-[200px] max-w-sm"
                    style={{ border: `1px solid ${C.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <i className="bi bi-search text-sm" style={{ color: C.textMuted }} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por nombre o DNI…"
                        className="flex-1 border-none outline-none text-sm bg-transparent" style={{ color: C.text }} />
                    {search && (
                        <button onClick={() => setSearch('')} className="bg-transparent border-none cursor-pointer text-sm" style={{ color: C.textMuted }}>×</button>
                    )}
                </div>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90"
                    style={{ background: `linear-gradient(135deg, ${C.primary}, ${C.primaryD})`, boxShadow: `0 4px 14px ${C.primaryG}` }}>
                    <i className="bi bi-plus-circle-fill" /> Nuevo Trabajador
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl overflow-hidden"
                style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                                {['Trabajador', 'DNI', 'Teléfono', 'Cargo', 'Inicio', 'Salario', 'Estado', ''].map(h => (
                                    <th key={h} className="px-5 py-3.5 text-left whitespace-nowrap"
                                        style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.textMuted }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={8} className="py-14 text-center">
                                    <i className="bi bi-hourglass-split text-2xl block mb-2" style={{ color: C.primary }} />
                                    <span className="text-sm" style={{ color: C.textMuted }}>Cargando trabajadores…</span>
                                </td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={8} className="py-16 text-center">
                                    <i className="bi bi-person-lines-fill text-4xl block mb-2 opacity-20" style={{ color: C.textMuted }} />
                                    <p className="text-sm m-0" style={{ color: C.textMuted }}>No hay trabajadores registrados</p>
                                </td></tr>
                            ) : lista.map(t => {
                                const activo = !t.DeletedAt;
                                return (
                                    <tr key={t.TrabajadorId}
                                        className="transition-colors"
                                        style={{ borderBottom: '1px solid #f1f5f9', opacity: activo ? 1 : 0.55 }}
                                        onMouseEnter={e => e.currentTarget.style.background = C.primaryS}
                                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold text-white"
                                                    style={{ background: activo ? `linear-gradient(135deg, ${C.primary}, ${C.primaryD})` : '#94a3b8' }}>
                                                    {(t.Nombre?.[0] ?? '?').toUpperCase()}
                                                </div>
                                                <p className="font-semibold m-0 text-sm" style={{ color: C.text }}>
                                                    {t.Nombre} {t.Apellido}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 font-mono text-sm" style={{ color: C.textMid }}>{t.NumeroDocumento}</td>
                                        <td className="px-5 py-3.5 text-sm" style={{ color: C.textMid }}>{t.Telefono}</td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold"
                                                style={{ background: C.primaryS, color: C.primaryD }}>
                                                {t.NombreCargo ?? '—'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-sm whitespace-nowrap" style={{ color: C.textMuted }}>
                                            {fmtDate(t.FechaInicio)}
                                        </td>
                                        <td className="px-5 py-3.5 text-sm font-semibold" style={{ color: C.text }}>
                                            {fmt(t.Salario)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                                                style={{ background: activo ? C.greenS : C.redS, color: activo ? C.green : C.red }}>
                                                {activo && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.green }} />}
                                                {activo ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-1.5">
                                                {activo && (
                                                    <button onClick={() => openEdit(t)} title="Editar"
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                        style={{ background: C.primaryS, color: C.primary }}
                                                        onMouseEnter={e => e.currentTarget.style.background = C.primaryG}
                                                        onMouseLeave={e => e.currentTarget.style.background = C.primaryS}>
                                                        <i className="bi bi-pencil text-sm" />
                                                    </button>
                                                )}
                                                {activo ? (
                                                    <button onClick={() => handleDelete(t)} title="Desactivar"
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                        style={{ background: C.redS, color: C.red }}>
                                                        <i className="bi bi-trash text-sm" />
                                                    </button>
                                                ) : (
                                                    <button onClick={() => handleRestore(t)} title="Reactivar"
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-colors"
                                                        style={{ background: C.greenS, color: C.green }}>
                                                        <i className="bi bi-arrow-counterclockwise text-sm" />
                                                    </button>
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
                                    <i className="bi bi-person-fill-gear text-lg" style={{ color: C.primary }} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-base m-0" style={{ color: C.text }}>
                                        {editId ? 'Editar Trabajador' : 'Nuevo Trabajador'}
                                    </h3>
                                    <p className="text-xs m-0" style={{ color: C.textMuted }}>
                                        {editId ? 'Modifica los datos del trabajador' : 'Completa los datos para registrar'}
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setModal(false)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center border-none bg-transparent cursor-pointer text-lg hover:bg-[#f1f5f9] transition-colors"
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
                                    <input value={form.numeroDocumento}
                                        onChange={e => set('numeroDocumento', e.target.value.replace(/\D/g, '').slice(0, 8))}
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
                                <Field label="Cargo" required>
                                    <select value={form.cargoId} onChange={e => set('cargoId', e.target.value)}
                                        required className={inp} style={{ ...inpStyle, cursor: 'pointer' }}>
                                        <option value="">— Seleccionar —</option>
                                        {cargos.map(c => (
                                            <option key={c.CargoId} value={c.CargoId}>{c.Nombre}</option>
                                        ))}
                                    </select>
                                </Field>
                                <Field label="Fecha de Inicio" required>
                                    <input type="date" value={form.fechaInicio} onChange={e => set('fechaInicio', e.target.value)}
                                        required className={inp} style={inpStyle} />
                                </Field>
                                <div className="col-span-2">
                                    <Field label="Salario (S/)" required>
                                        <input type="number" min="0" step="0.01" value={form.salario}
                                            onChange={e => set('salario', e.target.value)}
                                            required placeholder="1200.00"
                                            className={inp} style={inpStyle} />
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
