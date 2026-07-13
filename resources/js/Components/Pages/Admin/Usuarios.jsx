import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const PERM_GROUPS = [
    {
        id: 'personas', icon: 'bi-people-fill', label: 'Personas',
        keywords: ['usuario', 'cliente'],
    },
    {
        id: 'catalogo', icon: 'bi-box-seam', label: 'Catálogo',
        keywords: ['producto', 'categor'],
    },
    {
        id: 'operaciones', icon: 'bi-cash-stack', label: 'Operaciones',
        keywords: ['compra', 'venta'],
    },
    {
        id: 'pedidos', icon: 'bi-globe', label: 'Pedidos Web',
        keywords: ['pedido', 'envio', 'recojo'],
    },
    {
        id: 'agendas', icon: 'bi-calendar-week', label: 'Agendas',
        keywords: ['agenda', 'evento', 'calendario'],
    },
];

const EMPTY_FORM = { trabajadorId: '', usuario: '', email: '', password: '', rolId: '', permisos: [] };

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
                    <button onClick={onCancel} className="flex-1 py-2 rounded-lg border border-[#e2e8f0] text-[#64748b] text-sm font-medium hover:bg-[#f1f5f9] cursor-pointer bg-white">
                        Cancelar
                    </button>
                    <button onClick={onConfirm} className="flex-1 py-2 rounded-lg text-white text-sm font-medium cursor-pointer border-none"
                        style={{ background: msg.danger ? '#ef4444' : '#4CB8EF' }}>
                        {msg.btn ?? 'Confirmar'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function PermAccordion({ permisos, selected, onChange }) {
    const [openGroup, setOpenGroup] = useState(null);

    const grouped = PERM_GROUPS.map(g => ({
        ...g,
        items: permisos.filter(p =>
            g.keywords.some(k => p.Nombre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(k))
        ),
    })).filter(g => g.items.length > 0);

    const toggleAll = (items, checked) => {
        const ids = items.map(p => p.Id);
        onChange(checked
            ? [...new Set([...selected, ...ids])]
            : selected.filter(id => !ids.includes(id))
        );
    };

    const toggleOne = (id, checked) => {
        onChange(checked ? [...selected, id] : selected.filter(x => x !== id));
    };

    const count = selected.length;

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-[#475569] uppercase tracking-wider flex items-center gap-2">
                    <i className="bi bi-shield-check text-[#4CB8EF]" /> Permisos del usuario
                </h4>
                <span className="text-xs text-[#64748b] bg-[#f1f5f9] px-2 py-1 rounded-full">
                    {count} seleccionados
                </span>
            </div>
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1" style={{ scrollbarWidth: 'thin' }}>
                {grouped.map(g => {
                    const allChecked = g.items.every(p => selected.includes(p.Id));
                    const someChecked = g.items.some(p => selected.includes(p.Id));
                    const isOpen = openGroup === g.id;
                    return (
                        <div key={g.id} className="border border-[#e2e8f0] rounded-xl overflow-hidden">
                            <div className="flex items-center justify-between px-4 py-2 cursor-pointer select-none bg-[#fafafa] hover:bg-[#f1f5f9]"
                                onClick={() => setOpenGroup(isOpen ? null : g.id)}>
                                <span className="flex items-center gap-2 text-sm font-semibold text-[#0f172a]">
                                    <i className={`bi ${g.icon} text-[#4CB8EF]`} />
                                    {g.label}
                                    <span className="text-xs text-[#94a3b8] font-normal">
                                        {g.items.filter(p => selected.includes(p.Id)).length}/{g.items.length}
                                    </span>
                                </span>
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-1 text-xs text-[#64748b] cursor-pointer"
                                        onClick={e => e.stopPropagation()}>
                                        <input type="checkbox"
                                            checked={allChecked}
                                            ref={el => { if (el) el.indeterminate = someChecked && !allChecked; }}
                                            onChange={e => toggleAll(g.items, e.target.checked)}
                                            className="accent-[#4CB8EF]" />
                                        Todo
                                    </label>
                                    <i className={`bi bi-chevron-down text-[#94a3b8] text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                                </div>
                            </div>
                            {isOpen && (
                                <div className="grid grid-cols-2 gap-1 px-4 py-3 bg-white">
                                    {g.items.map(p => (
                                        <label key={p.Id} className="flex items-center gap-2 text-xs text-[#475569] cursor-pointer hover:text-[#0f172a]">
                                            <input type="checkbox"
                                                checked={selected.includes(p.Id)}
                                                onChange={e => toggleOne(p.Id, e.target.checked)}
                                                className="accent-[#4CB8EF]" />
                                            {p.Nombre}
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function Usuarios() {
    const [lista, setLista]         = useState([]);
    const [search, setSearch]       = useState('');
    const [loading, setLoading]     = useState(true);
    const [modal, setModal]         = useState(false);
    const [editId, setEditId]       = useState(null);
    const [form, setForm]           = useState(EMPTY_FORM);
    const [saving, setSaving]       = useState(false);
    const [showPass, setShowPass]   = useState(false);
    const [roles, setRoles]         = useState([]);
    const [permisos, setPermisos]   = useState([]);
    const [trabajadores, setTrabs]  = useState([]);
    const [toast, setToast]         = useState(null);
    const [confirm, setConfirm]     = useState(null);

    const showToast = (type, text) => setToast({ type, text });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/usuarios');
            setLista(data);
        } finally {
            setLoading(false);
        }
    }, []);

    const loadCatalogos = async () => {
        const [r, p, t] = await Promise.all([
            api.get('/admin/roles'),
            api.get('/admin/permisos'),
            api.get('/admin/trabajadores-disponibles'),
        ]);
        setRoles(r.data);
        setPermisos(p.data);
        setTrabs(t.data);
    };

    useEffect(() => { load(); loadCatalogos(); }, [load]);

    const filtrado = lista.filter(u => {
        const q = search.toLowerCase();
        return !q || [u.Nombre, u.Apellido, u.NombreUsuario, u.Email, u.Rol].some(v => v?.toLowerCase().includes(q));
    });

    const openCreate = () => {
        setEditId(null);
        setForm(EMPTY_FORM);
        setShowPass(false);
        setModal(true);
    };

    const openEdit = (u) => {
        setEditId(u.Id);
        setForm({
            trabajadorId: '',
            usuario:  u.NombreUsuario ?? '',
            email:    u.Email ?? '',
            password: '',
            rolId:    u.RolId ?? '',
            permisos: u.permisoIds ?? [],
        });
        setShowPass(false);
        setModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = { ...form };
            const { data } = editId
                ? await api.put(`/admin/usuarios/${editId}`, payload)
                : await api.post('/admin/usuarios', payload);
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

    const handleToggle = (u) => {
        const desactivar = u.Estado === 'Activo';
        setConfirm({
            title: desactivar ? '¿Desactivar usuario?' : '¿Activar usuario?',
            text:  desactivar ? 'El usuario no podrá iniciar sesión.' : 'El usuario podrá iniciar sesión nuevamente.',
            btn:   desactivar ? 'Sí, desactivar' : 'Sí, activar',
            danger: desactivar,
            onConfirm: async () => {
                setConfirm(null);
                const { data } = await api.patch(`/admin/usuarios/${u.Id}/estado`);
                if (data.success) { showToast('success', desactivar ? 'Usuario desactivado.' : 'Usuario activado.'); load(); }
            },
        });
    };

    const field = 'w-full px-3 py-2.5 border border-[#e2e8f0] rounded-xl text-sm text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#4CB8EF]/30 focus:border-[#4CB8EF] bg-white';
    const btnAcc = 'w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer transition-all duration-150 text-sm';

    return (
        <AdminLayout title="Usuarios del Sistema" icon="bi bi-person-fill-gear">
            {toast   && <Toast   msg={toast}   onClose={() => setToast(null)} />}
            {confirm && <Confirm msg={confirm} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                    { icon: 'bi-person-badge', label: 'Total Usuarios',  value: lista.length,                                 color: '#4CB8EF', bg: 'rgba(76,184,239,0.10)' },
                    { icon: 'bi-person-check', label: 'Activos',         value: lista.filter(u => u.Estado === 'Activo').length,   color: '#22c55e', bg: 'rgba(34,197,94,0.10)'   },
                    { icon: 'bi-person-dash',  label: 'Inactivos',       value: lista.filter(u => u.Estado !== 'Activo').length,   color: '#ef4444', bg: 'rgba(239,68,68,0.08)'   },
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
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar usuario..."
                        className="flex-1 border-none outline-none text-sm text-[#0f172a] bg-transparent" />
                </div>
                <button onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg,#4CB8EF,#1a9fd4)', boxShadow: '0 4px 14px rgba(76,184,239,0.30)' }}>
                    <i className="bi bi-plus-circle-fill" /> Nuevo Usuario
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-[#f1f5f9]" style={{ background: '#fafafa' }}>
                                {['Nombre', 'Usuario', 'Rol', 'Correo', 'Estado', 'Acciones'].map(h => (
                                    <th key={h} className="px-5 py-3 text-left text-[#64748b] font-semibold text-xs uppercase tracking-wide">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} className="text-center py-10 text-[#94a3b8]">Cargando…</td></tr>
                            ) : filtrado.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-10 text-[#94a3b8]">No hay usuarios registrados.</td></tr>
                            ) : filtrado.map(u => (
                                <tr key={u.Id} className="border-b border-[#f8fafc] hover:bg-[#fafafa] transition-colors">
                                    <td className="px-5 py-3 font-medium text-[#0f172a]">{u.Nombre} {u.Apellido}</td>
                                    <td className="px-5 py-3 text-[#475569]">{u.NombreUsuario}</td>
                                    <td className="px-5 py-3">
                                        <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-50 text-[#4CB8EF] border border-orange-100">
                                            {u.Rol}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3 text-[#475569] text-xs">{u.Email}</td>
                                    <td className="px-5 py-3">
                                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold"
                                            style={u.Estado === 'Activo'
                                                ? { background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }
                                                : { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }}>
                                            {u.Estado}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center gap-1">
                                            {u.Estado === 'Activo' && (
                                                <button onClick={() => openEdit(u)} title="Editar"
                                                    className={btnAcc + ' text-blue-500 bg-blue-50 hover:bg-blue-100'}>
                                                    <i className="bi bi-pencil-square" />
                                                </button>
                                            )}
                                            <button onClick={() => handleToggle(u)}
                                                title={u.Estado === 'Activo' ? 'Desactivar' : 'Activar'}
                                                className={btnAcc + (u.Estado === 'Activo'
                                                    ? ' text-red-500 bg-red-50 hover:bg-red-100'
                                                    : ' text-green-600 bg-green-50 hover:bg-green-100')}>
                                                <i className={`bi ${u.Estado === 'Activo' ? 'bi-slash-circle' : 'bi-arrow-counterclockwise'}`} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {modal && (
                <div className="fixed inset-0 bg-black/50 z-[9990] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                        <div className="flex items-center justify-between px-6 py-4 shrink-0"
                            style={{ borderBottom: '1px solid #e2e8f0', borderTop: '4px solid #4CB8EF' }}>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(76,184,239,0.10)' }}>
                                    <i className="bi bi-person-badge text-lg" style={{ color: '#4CB8EF' }} />
                                </div>
                                <h3 className="font-bold text-[#0f172a] text-base m-0">
                                    {editId ? 'Editar Usuario' : 'Registrar nuevo usuario'}
                                </h3>
                            </div>
                            <button onClick={() => setModal(false)}
                                className="w-8 h-8 rounded-lg bg-[#f1f5f9] hover:bg-[#e2e8f0] flex items-center justify-center border-none cursor-pointer text-[#64748b] text-lg">
                                ×
                            </button>
                        </div>
                        <form onSubmit={handleSave} className="overflow-y-auto px-6 py-4 space-y-4">
                            {/* Trabajador (solo en crear) */}
                            {!editId && (
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">Seleccionar Trabajador *</label>
                                    <select value={form.trabajadorId} onChange={e => setForm(f => ({ ...f, trabajadorId: e.target.value }))}
                                        required className={field}>
                                        <option value="">-- Seleccione un trabajador --</option>
                                        {trabajadores.map(t => (
                                            <option key={t.TrabajadorId} value={t.TrabajadorId}>
                                                {t.Nombre} {t.Apellido}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">Correo electrónico *</label>
                                    <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                        required className={field} />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">Usuario *</label>
                                    <input value={form.usuario} onChange={e => setForm(f => ({ ...f, usuario: e.target.value }))}
                                        required className={field} />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                                        {editId ? 'Contraseña (dejar vacío para no cambiar)' : 'Contraseña *'}
                                    </label>
                                    <div className="relative">
                                        <input type={showPass ? 'text' : 'password'}
                                            value={form.password}
                                            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                            required={!editId}
                                            placeholder={editId ? 'Dejar vacío para mantener' : ''}
                                            className={field + ' pr-10'} />
                                        <button type="button" onClick={() => setShowPass(s => !s)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#475569] bg-transparent border-none cursor-pointer text-base">
                                            <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`} />
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-[#475569] mb-1">Rol *</label>
                                    <select value={form.rolId} onChange={e => setForm(f => ({ ...f, rolId: e.target.value }))}
                                        required className={field}>
                                        <option value="">Seleccione un rol</option>
                                        {roles.map(r => (
                                            <option key={r.RolId} value={r.RolId}>{r.Nombre}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {permisos.length > 0 && (
                                <PermAccordion
                                    permisos={permisos}
                                    selected={form.permisos}
                                    onChange={(ids) => setForm(f => ({ ...f, permisos: ids }))}
                                />
                            )}

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setModal(false)}
                                    className="flex-1 py-2 rounded-xl border border-[#e2e8f0] text-[#64748b] text-sm font-medium hover:bg-[#f1f5f9] cursor-pointer bg-white">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={saving}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 transition-all"
                                    style={{ background: saving ? '#94a3b8' : 'linear-gradient(135deg,#4CB8EF,#1a9fd4)' }}>
                                    {saving ? <><i className="bi bi-hourglass-split" /> Guardando…</> : <><i className="bi bi-save" /> Guardar</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
