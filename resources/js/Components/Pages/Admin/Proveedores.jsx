import { useState, useEffect, useCallback, useRef } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const EMPTY = { RUC: '', RazonSocial: '', Telefono: '', Email: '', Direccion: '' };

// rucStatus: null | 'checking' | 'duplicate' | 'ok' | 'not-found'

function Toast({ msg, onClose }) {
    useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
    const ok = msg.type === 'success';
    return (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium"
            style={{ background: ok ? '#22c55e' : '#ef4444' }}>
            <i className={`bi ${ok ? 'bi-check-circle' : 'bi-x-circle'} text-lg`} />
            {msg.text}
            <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100 bg-transparent border-none text-white cursor-pointer text-base">×</button>
        </div>
    );
}

function Confirm({ msg, onConfirm, onCancel }) {
    return (
        <div className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
                <div className="text-center mb-4">
                    <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-3">
                        <i className="bi bi-exclamation-triangle text-amber-500 text-2xl" />
                    </div>
                    <h3 className="font-bold text-[#0f172a] text-lg mb-1">{msg.title}</h3>
                    <p className="text-[#64748b] text-sm">{msg.text}</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2 rounded-lg border border-[#e2e8f0] text-[#64748b] text-sm font-medium hover:bg-[#f1f5f9] cursor-pointer bg-white">
                        Cancelar
                    </button>
                    <button onClick={onConfirm}
                        className="flex-1 py-2 rounded-lg text-white text-sm font-medium cursor-pointer border-none"
                        style={{ background: msg.danger ? '#ef4444' : '#4CB8EF' }}>
                        {msg.btn ?? 'Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Proveedores() {
    const [lista, setLista]         = useState([]);
    const [meta, setMeta]           = useState({ current_page: 1, last_page: 1, total: 0 });
    const [search, setSearch]       = useState('');
    const [page, setPage]           = useState(1);
    const [loading, setLoading]     = useState(true);
    const [modal, setModal]         = useState(false);
    const [editId, setEditId]       = useState(null);
    const [form, setForm]           = useState(EMPTY);
    const [saving, setSaving]       = useState(false);
    const [toast, setToast]         = useState(null);
    const [confirm, setConfirm]     = useState(null);
    const [rucStatus, setRucStatus] = useState(null);   // null|checking|duplicate|ok|not-found
    const [rucMsg, setRucMsg]       = useState('');
    const debounceRef               = useRef(null);

    const showToast = (type, text) => setToast({ type, text });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/proveedores', { params: { search, page } });
            setLista(data.data);
            setMeta({ current_page: data.current_page, last_page: data.last_page, total: data.total });
        } finally {
            setLoading(false);
        }
    }, [search, page]);

    useEffect(() => { load(); }, [load]);

    // ── RUC auto-consulta ──────────────────────────────────────────────────────
    useEffect(() => {
        const ruc = form.RUC;

        // Limpiar estado si no son 11 dígitos
        if (ruc.length < 11) {
            setRucStatus(null);
            setRucMsg('');
            return;
        }

        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            setRucStatus('checking');
            setRucMsg('');

            try {
                // 1. Verificar duplicado en BD
                const params = { ruc };
                if (editId) params.exclude = editId;
                const { data: check } = await api.get('/check-ruc', { params });

                if (check.duplicado) {
                    setRucStatus('duplicate');
                    setRucMsg(`⚠ RUC ya registrado — ${check.razonSocial}`);
                    return;
                }

                // 2. Solo al CREAR: consultar API externa para auto-llenar
                if (!editId) {
                    const { data: ext } = await api.get('/consulta-ruc', { params: { ruc } });

                    if (ext && ext.razonSocial) {
                        setForm(f => ({
                            ...f,
                            RazonSocial: ext.razonSocial  ?? f.RazonSocial,
                            Direccion:   ext.direccion    ?? f.Direccion,
                        }));
                        setRucStatus('ok');
                        setRucMsg('✓ RUC verificado — datos cargados automáticamente');
                    } else {
                        setRucStatus('not-found');
                        setRucMsg('RUC no encontrado en SUNAT. Ingresa los datos manualmente.');
                    }
                } else {
                    setRucStatus('ok');
                    setRucMsg('');
                }
            } catch {
                setRucStatus('not-found');
                setRucMsg('No se pudo conectar con SUNAT. Ingresa los datos manualmente.');
            }
        }, 500);

        return () => clearTimeout(debounceRef.current);
    }, [form.RUC, editId]);

    // ── Modal helpers ──────────────────────────────────────────────────────────
    const openCreate = () => {
        setEditId(null);
        setForm(EMPTY);
        setRucStatus(null);
        setRucMsg('');
        setModal(true);
    };

    const openEdit = (p) => {
        setEditId(p.ProveedorId);
        setForm({
            RUC:         p.RUC         ?? '',
            RazonSocial: p.RazonSocial ?? '',
            Telefono:    p.Telefono    ?? '',
            Email:       p.Email       ?? '',
            Direccion:   p.Direccion   ?? '',
        });
        setRucStatus(null);
        setRucMsg('');
        setModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (rucStatus === 'duplicate') return;
        setSaving(true);
        try {
            const { data } = editId
                ? await api.put(`/admin/proveedores/${editId}`, form)
                : await api.post('/admin/proveedores', form);
            if (data.success) {
                setModal(false);
                showToast('success', data.message);
                load();
            } else {
                showToast('error', data.message);
            }
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (p) => {
        const desactivar = p.Estado === 'Activo';
        setConfirm({
            title: desactivar ? '¿Desactivar proveedor?' : '¿Activar proveedor?',
            text:  desactivar ? 'El proveedor quedará inactivo.' : 'El proveedor volverá a estar activo.',
            btn:   desactivar ? 'Sí, desactivar' : 'Sí, activar',
            danger: desactivar,
            onConfirm: async () => {
                setConfirm(null);
                const { data } = await api.patch(`/admin/proveedores/${p.ProveedorId}/estado`);
                if (data.success) {
                    showToast('success', desactivar ? 'Proveedor desactivado.' : 'Proveedor activado.');
                    load();
                }
            },
        });
    };

    // ── Estilos ────────────────────────────────────────────────────────────────
    const fieldBase = 'w-full px-3 py-2 border rounded-lg text-sm text-[#0f172a] focus:outline-none focus:ring-2 bg-white transition-colors';
    const fieldNormal  = fieldBase + ' border-[#e2e8f0] rounded-xl focus:ring-[#4CB8EF]/30 focus:border-[#4CB8EF]';
    const fieldOk      = fieldBase + ' border-green-400 focus:ring-green-200 bg-green-50/40';
    const fieldError   = fieldBase + ' border-red-400 focus:ring-red-200 bg-red-50/40';
    const fieldCheck   = fieldBase + ' border-blue-300 focus:ring-blue-200';

    const getRucFieldClass = () => {
        if (rucStatus === 'ok')        return fieldOk;
        if (rucStatus === 'duplicate') return fieldError;
        if (rucStatus === 'checking')  return fieldCheck;
        return fieldNormal;
    };

    const btnAcc = 'w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-all duration-150 text-sm';

    return (
        <AdminLayout title="Proveedores" icon="bi bi-truck">
            {toast   && <Toast   msg={toast}   onClose={() => setToast(null)} />}
            {confirm && <Confirm msg={confirm} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                    { icon: 'bi-truck',            label: 'Total',    value: meta.total,                                         color: '#4CB8EF', bg: 'rgba(76,184,239,0.10)' },
                    { icon: 'bi-check-circle-fill', label: 'Activos', value: lista.filter(p => p.Estado === 'Activo').length,    color: '#22c55e', bg: 'rgba(34,197,94,0.10)'   },
                    { icon: 'bi-x-circle-fill',     label: 'Inactivos',value: lista.filter(p => p.Estado !== 'Activo').length,   color: '#ef4444', bg: 'rgba(239,68,68,0.08)'   },
                ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl p-5 flex items-center gap-4"
                        style={{ border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: s.bg }}>
                            <i className={`bi ${s.icon} text-xl`} style={{ color: s.color }} />
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider m-0" style={{ color: '#64748b' }}>{s.label}</p>
                            <p className="font-black text-2xl m-0" style={{ color: s.color }}>{s.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-4 py-2 shadow-sm flex-1 min-w-[200px] max-w-sm">
                    <i className="bi bi-search text-[#94a3b8]" />
                    <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Buscar proveedor..."
                        className="flex-1 border-none outline-none text-sm text-[#0f172a] bg-transparent" />
                </div>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg,#4CB8EF,#1a9fd4)', boxShadow: '0 4px 14px rgba(76,184,239,0.30)' }}>
                    <i className="bi bi-plus-circle-fill" /> Nuevo Proveedor
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#f1f5f9]" style={{ background: '#fafafa' }}>
                                {['Razón Social', 'RUC', 'Dirección', 'Teléfono', 'Estado', 'Acciones'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-[#64748b] font-semibold text-xs uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} className="text-center py-10 text-[#94a3b8]">Cargando…</td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-10 text-[#94a3b8]">No hay proveedores registrados.</td></tr>
                            ) : lista.map(p => (
                                <tr key={p.ProveedorId} className="border-b border-[#f8fafc] hover:bg-[#fafafa] transition-colors">
                                    <td className="px-5 py-3 font-medium text-[#0f172a]">{p.RazonSocial}</td>
                                    <td className="px-5 py-3 text-[#475569] font-mono">{p.RUC}</td>
                                    <td className="px-5 py-3 text-[#475569] max-w-[200px] truncate" title={p.Direccion}>{p.Direccion}</td>
                                    <td className="px-5 py-3 text-[#475569]">{p.Telefono}</td>
                                    <td className="px-5 py-3">
                                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
                                            style={p.Estado === 'Activo'
                                                ? { background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }
                                                : { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }}>
                                            {p.Estado}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-1">
                                            {p.Estado === 'Activo' && (
                                                <button onClick={() => openEdit(p)} title="Editar"
                                                    className={btnAcc + ' text-blue-500 bg-blue-50 hover:bg-blue-100'}>
                                                    <i className="bi bi-pencil-square" />
                                                </button>
                                            )}
                                            <button onClick={() => handleToggle(p)}
                                                title={p.Estado === 'Activo' ? 'Desactivar' : 'Activar'}
                                                className={btnAcc + (p.Estado === 'Activo'
                                                    ? ' text-red-500 bg-red-50 hover:bg-red-100'
                                                    : ' text-green-600 bg-green-50 hover:bg-green-100')}>
                                                <i className={`bi ${p.Estado === 'Activo' ? 'bi-slash-circle' : 'bi-arrow-counterclockwise'}`} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-5 py-3 border-t border-[#f1f5f9] text-xs text-[#64748b]">
                    <span>Página {meta.current_page} de {meta.last_page} — {meta.total} registros</span>
                    <div className="flex gap-2">
                        <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                            className="px-3 py-1 rounded-lg border border-[#e2e8f0] disabled:opacity-40 hover:bg-[#f1f5f9] cursor-pointer bg-white text-xs">
                            <i className="bi bi-chevron-left" /> Anterior
                        </button>
                        <button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)}
                            className="px-3 py-1 rounded-lg border border-[#e2e8f0] disabled:opacity-40 hover:bg-[#f1f5f9] cursor-pointer bg-white text-xs">
                            Siguiente <i className="bi bi-chevron-right" />
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Modal ── */}
            {modal && (
                <div className="fixed inset-0 bg-black/50 z-[9990] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">

                        {/* Header modal */}
                        <div className="flex items-center justify-between px-6 py-4"
                            style={{ borderBottom: '1px solid #e2e8f0', borderTop: '4px solid #4CB8EF' }}>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(76,184,239,0.10)' }}>
                                    <i className="bi bi-truck text-lg" style={{ color: '#4CB8EF' }} />
                                </div>
                                <h3 className="font-bold text-[#0f172a] text-base m-0">
                                    {editId ? 'Editar Proveedor' : 'Nuevo Proveedor'}
                                </h3>
                            </div>
                            <button onClick={() => setModal(false)}
                                className="w-8 h-8 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] flex items-center justify-center border-none cursor-pointer text-[#64748b] text-lg">
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="px-6 py-5">
                            <div className="grid grid-cols-2 gap-4">

                                {/* RUC con estado visual */}
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">RUC *</label>
                                    <div className="relative">
                                        <input
                                            value={form.RUC}
                                            onChange={e => setForm(f => ({ ...f, RUC: e.target.value.replace(/\D/g, '').slice(0, 11) }))}
                                            required maxLength={11} placeholder="11 dígitos"
                                            className={getRucFieldClass() + ' pr-8'}
                                        />
                                        {/* Indicador de estado dentro del input */}
                                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sm pointer-events-none">
                                            {rucStatus === 'checking'  && <i className="bi bi-arrow-repeat animate-spin text-blue-400" />}
                                            {rucStatus === 'ok'        && <i className="bi bi-check-circle-fill text-green-500" />}
                                            {rucStatus === 'duplicate' && <i className="bi bi-x-circle-fill text-red-500" />}
                                            {rucStatus === 'not-found' && <i className="bi bi-question-circle text-amber-400" />}
                                        </span>
                                    </div>
                                    {/* Mensaje de estado */}
                                    {rucMsg && (
                                        <p className={`mt-1 text-[11px] font-medium leading-tight ${
                                            rucStatus === 'duplicate'  ? 'text-red-500' :
                                            rucStatus === 'ok'         ? 'text-green-600' :
                                            rucStatus === 'not-found'  ? 'text-amber-500' : 'text-blue-400'
                                        }`}>
                                            {rucMsg}
                                        </p>
                                    )}
                                </div>

                                {/* Razón Social — se llena automáticamente */}
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1 flex items-center gap-1">
                                        Razón Social *
                                        {rucStatus === 'ok' && !editId && (
                                            <span className="text-[10px] text-green-600 font-normal bg-green-50 px-1.5 py-0.5 rounded-full border border-green-200">
                                                Auto-llenado
                                            </span>
                                        )}
                                    </label>
                                    <input value={form.RazonSocial}
                                        onChange={e => setForm(f => ({ ...f, RazonSocial: e.target.value }))}
                                        required placeholder={rucStatus === 'checking' ? 'Buscando…' : ''}
                                        className={rucStatus === 'ok' && !editId ? fieldOk : fieldNormal} />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">Teléfono *</label>
                                    <input value={form.Telefono}
                                        onChange={e => setForm(f => ({ ...f, Telefono: e.target.value.replace(/\D/g, '').slice(0, 15) }))}
                                        required className={fieldNormal} />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">Correo (Opcional)</label>
                                    <input type="email" value={form.Email}
                                        onChange={e => setForm(f => ({ ...f, Email: e.target.value }))}
                                        className={fieldNormal} />
                                </div>

                                {/* Dirección — se llena automáticamente */}
                                <div className="col-span-2">
                                    <label className="block text-xs font-semibold text-[#475569] mb-1 flex items-center gap-1">
                                        Dirección *
                                        {rucStatus === 'ok' && !editId && (
                                            <span className="text-[10px] text-green-600 font-normal bg-green-50 px-1.5 py-0.5 rounded-full border border-green-200">
                                                Auto-llenado
                                            </span>
                                        )}
                                    </label>
                                    <input value={form.Direccion}
                                        onChange={e => setForm(f => ({ ...f, Direccion: e.target.value }))}
                                        required placeholder={rucStatus === 'checking' ? 'Buscando…' : ''}
                                        className={rucStatus === 'ok' && !editId ? fieldOk : fieldNormal} />
                                </div>
                            </div>

                            {/* Alerta de duplicado */}
                            {rucStatus === 'duplicate' && (
                                <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                                    <i className="bi bi-exclamation-triangle-fill text-red-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-red-700 text-xs font-semibold">RUC ya registrado</p>
                                        <p className="text-red-500 text-[11px] mt-0.5">
                                            Este RUC ya existe en el sistema. Usa un RUC diferente o edita el proveedor existente.
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 mt-5">
                                <button type="button" onClick={() => setModal(false)}
                                    className="flex-1 py-2 rounded-xl border border-[#e2e8f0] text-[#64748b] text-sm font-medium hover:bg-[#f1f5f9] cursor-pointer bg-white">
                                    Cancelar
                                </button>
                                <button type="submit"
                                    disabled={saving || rucStatus === 'duplicate' || rucStatus === 'checking'}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
                                    style={{ background: (saving || rucStatus === 'duplicate' || rucStatus === 'checking') ? '#94a3b8' : 'linear-gradient(135deg,#4CB8EF,#1a9fd4)' }}>
                                    {saving
                                        ? <><i className="bi bi-hourglass-split" /> Guardando…</>
                                        : rucStatus === 'checking'
                                        ? <><i className="bi bi-arrow-repeat animate-spin" /> Verificando RUC…</>
                                        : <><i className="bi bi-save" /> Guardar</>
                                    }
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
