import { useState, useEffect, useCallback, useRef } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const fotoUrl = (foto) => {
    if (!foto) return '/img/no-image.jpg';
    if (foto.startsWith('uploads/')) return `/${foto}`;
    return `/storage/${foto}`;
};

function Toast({ msg, type, onClose }) {
    useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
    const colors = { success: 'bg-emerald-500', error: 'bg-red-500', info: 'bg-blue-500' };
    return (
        <div className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium ${colors[type] ?? 'bg-slate-700'}`}>
            <i className={`bi ${type === 'success' ? 'bi-check-circle-fill' : type === 'error' ? 'bi-x-circle-fill' : 'bi-info-circle-fill'} text-base`} />
            {msg}
            <button onClick={onClose} className="ml-2 opacity-75 hover:opacity-100 bg-transparent border-none text-white cursor-pointer text-lg leading-none">&times;</button>
        </div>
    );
}

function Confirm({ msg, onOk, onCancel, okLabel = 'Confirmar', okColor = 'bg-red-500 hover:bg-red-600' }) {
    return (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}>
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
                <i className="bi bi-exclamation-triangle-fill text-amber-400 text-4xl mb-3 block" />
                <p className="text-slate-700 text-base font-medium mb-6">{msg}</p>
                <div className="flex gap-3 justify-center">
                    <button onClick={onCancel} className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors text-sm border-none cursor-pointer">Cancelar</button>
                    <button onClick={onOk} className={`px-5 py-2 rounded-lg text-white font-medium transition-colors text-sm border-none cursor-pointer ${okColor}`}>{okLabel}</button>
                </div>
            </div>
        </div>
    );
}

function StockBadge({ stock, stockMin }) {
    const min = stockMin ?? 5;
    if (stock === 0) return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-red-600">
            <i className="bi bi-exclamation-triangle-fill" /> 0 (AGOTADO)
        </span>
    );
    if (stock <= min) return (
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
            <i className="bi bi-exclamation-circle-fill" /> {stock} (bajo)
        </span>
    );
    return <span className="text-xs font-bold text-emerald-600">{stock}</span>;
}

const EMPTY = {
    Nombre: '', Marca: '', Descripcion: '', CategoriaId: '',
    Precio: '', Stock: '', Unidad: 'UND', StockMinimo: '5',
};

export default function Productos() {
    const [lista, setLista]           = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [meta, setMeta]             = useState({ total: 0, current_page: 1, last_page: 1 });
    const [search, setSearch]         = useState('');
    const [catFilter, setCatFilter]   = useState('');
    const [page, setPage]             = useState(1);
    const [loading, setLoading]       = useState(false);
    const [modal, setModal]           = useState(false);
    const [editId, setEditId]         = useState(null);
    const [form, setForm]             = useState(EMPTY);
    const [foto, setFoto]             = useState(null);
    const [preview, setPreview]       = useState(null);
    const [saving, setSaving]         = useState(false);
    const [toast, setToast]           = useState(null);
    const [confirm, setConfirm]       = useState(null);
    const fileRef                     = useRef(null);

    const showToast = (msg, type = 'success') => setToast({ msg, type });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/productos', {
                params: { search, page, categoria: catFilter },
            });
            setLista(data.data);
            setCategorias(data.categorias ?? []);
            setMeta({ total: data.total, current_page: data.current_page, last_page: data.last_page });
        } catch {
            showToast('Error al cargar productos', 'error');
        } finally {
            setLoading(false);
        }
    }, [search, page, catFilter]);

    useEffect(() => { load(); }, [load]);

    useEffect(() => { setPage(1); }, [search, catFilter]);

    const openCreate = () => {
        setForm(EMPTY); setFoto(null); setPreview(null); setEditId(null); setModal(true);
    };
    const openEdit = (p) => {
        setForm({
            Nombre: p.Nombre ?? '', Marca: p.Marca ?? '', Descripcion: p.Descripcion ?? '',
            CategoriaId: p.CategoriaId ?? '', Precio: p.Precio ?? '', Stock: p.Stock ?? '',
            Unidad: p.Unidad ?? 'UND', StockMinimo: p.StockMinimo ?? '5',
        });
        setFoto(null);
        setPreview(p.Foto ? fotoUrl(p.Foto) : null);
        setEditId(p.ProductoId);
        setModal(true);
    };
    const closeModal = () => { setModal(false); setEditId(null); setForm(EMPTY); setFoto(null); setPreview(null); };

    const handleFoto = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setFoto(file);
        setPreview(URL.createObjectURL(file));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.Nombre.trim()) return showToast('El nombre es obligatorio', 'error');
        if (!form.CategoriaId)   return showToast('Seleccione una categoría', 'error');
        setSaving(true);
        try {
            const fd = new FormData();
            Object.entries(form).forEach(([k, v]) => fd.append(k, v));
            if (foto) fd.append('foto', foto);

            if (editId) {
                fd.append('_method', 'PUT');
                await api.post(`/admin/productos/${editId}`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                showToast('Producto actualizado');
            } else {
                await api.post('/admin/productos', fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });
                showToast('Producto creado');
            }
            closeModal();
            load();
        } catch {
            showToast('Error al guardar', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (prod) => {
        const accion = prod.Estado === 'Activo' ? 'inactivar' : 'activar';
        setConfirm({
            msg: `¿Desea ${accion} el producto "${prod.Nombre}"?`,
            okLabel: accion.charAt(0).toUpperCase() + accion.slice(1),
            okColor: prod.Estado === 'Activo' ? 'bg-amber-500 hover:bg-amber-600' : 'bg-emerald-500 hover:bg-emerald-600',
            onOk: async () => {
                setConfirm(null);
                try {
                    await api.patch(`/admin/productos/${prod.ProductoId}/estado`);
                    showToast(`Producto ${accion === 'inactivar' ? 'inactivado' : 'activado'}`);
                    load();
                } catch {
                    showToast('Error al cambiar estado', 'error');
                }
            },
        });
    };

    const f = (n) => setForm(p => ({ ...p, ...n }));

    return (
        <AdminLayout title="Productos" icon="bi bi-box-seam">

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                    { icon: 'bi-box-seam',           label: 'Total Productos', value: meta.total,                                             color: '#4CB8EF', bg: 'rgba(76,184,239,0.10)'  },
                    { icon: 'bi-check-circle-fill',  label: 'Activos',         value: lista.filter(p => p.Estado === 'Activo').length,        color: '#22c55e', bg: 'rgba(34,197,94,0.10)'   },
                    { icon: 'bi-exclamation-triangle-fill', label: 'Stock Bajo', value: lista.filter(p => Number(p.Stock) <= Number(p.StockMinimo ?? 5)).length, color: '#f59e0b', bg: 'rgba(245,158,11,0.10)' },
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
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap gap-2 flex-1">
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm min-w-[200px]">
                        <i className="bi bi-search text-slate-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Buscar producto…"
                            className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400"
                        />
                    </div>
                    <select
                        value={catFilter}
                        onChange={e => setCatFilter(e.target.value)}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-700 shadow-sm outline-none cursor-pointer">
                        <option value="">Todas las categorías</option>
                        {categorias.map(c => (
                            <option key={c.CategoriaId} value={c.CategoriaId}>{c.Nombre}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md transition-all hover:brightness-110 active:scale-95 border-none cursor-pointer"
                    style={{ background: 'linear-gradient(135deg,#4CB8EF,#1a9fd4)' }}>
                    <i className="bi bi-plus-lg" /> Nuevo Producto
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table className="w-full text-sm min-w-[900px]">
                    <thead>
                        <tr className="text-left border-b border-slate-100" style={{ background: 'linear-gradient(135deg,#f0f9ff,#fff)' }}>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Foto</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Nombre</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Categoría</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Marca</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Precio</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Stock</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600">Estado</th>
                            <th className="px-4 py-3.5 font-semibold text-slate-600 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={8} className="text-center py-16 text-slate-400">
                                <i className="bi bi-arrow-repeat animate-spin text-2xl block mb-2" />Cargando…
                            </td></tr>
                        ) : lista.length === 0 ? (
                            <tr><td colSpan={8} className="text-center py-16 text-slate-400">
                                <i className="bi bi-box-seam text-4xl block mb-2 opacity-30" />No hay productos registrados
                            </td></tr>
                        ) : lista.map(p => (
                            <tr key={p.ProductoId}
                                className={`border-b border-slate-50 transition-colors hover:bg-sky-50/30 ${p.Estado === 'Inactivo' ? 'opacity-60' : ''}`}>
                                <td className="px-4 py-4">
                                    <div className="relative inline-block group">
                                        <img
                                            src={fotoUrl(p.Foto)}
                                            alt={p.Nombre}
                                            className="w-[100px] h-[100px] object-cover rounded-xl border border-slate-200 shadow-sm cursor-zoom-in transition-transform duration-200 group-hover:scale-105"
                                            onError={e => { e.target.src = '/img/no-image.jpg'; }}
                                        />
                                        {/* Zoom overlay al pasar el mouse */}
                                        <div className="absolute left-[110px] top-1/2 -translate-y-1/2 z-[999] hidden group-hover:block pointer-events-none">
                                            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-col items-center"
                                                style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.22)', minWidth: 280 }}>
                                                <div className="w-[280px] h-[280px] flex items-center justify-center rounded-xl overflow-hidden bg-slate-50">
                                                    <img
                                                        src={fotoUrl(p.Foto)}
                                                        alt={p.Nombre}
                                                        className="max-w-full max-h-full object-contain"
                                                        onError={e => { e.target.src = '/img/no-image.jpg'; }}
                                                    />
                                                </div>
                                                <p className="text-center text-xs text-slate-600 mt-2 font-semibold w-full truncate px-1">{p.Nombre}</p>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="font-medium text-slate-800">{p.Nombre}</div>
                                    {p.Descripcion && <div className="text-xs text-slate-400 truncate max-w-[180px]">{p.Descripcion}</div>}
                                </td>
                                <td className="px-4 py-3 text-slate-500">{p.CategoriaNombre ?? '—'}</td>
                                <td className="px-4 py-3 text-slate-500">{p.Marca || '—'}</td>
                                <td className="px-4 py-3 font-semibold text-slate-700">
                                    S/ {parseFloat(p.Precio ?? 0).toFixed(2)}
                                </td>
                                <td className="px-4 py-3">
                                    <StockBadge stock={p.Stock ?? 0} stockMin={p.StockMinimo} />
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${p.Estado === 'Activo' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${p.Estado === 'Activo' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                        {p.Estado}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-2">
                                        {p.Estado === 'Activo' && (
                                            <button onClick={() => openEdit(p)} title="Editar"
                                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border-none cursor-pointer transition-colors">
                                                <i className="bi bi-pencil-square text-sm" />
                                            </button>
                                        )}
                                        <button onClick={() => handleToggle(p)}
                                            title={p.Estado === 'Activo' ? 'Inactivar' : 'Activar'}
                                            className={`w-8 h-8 flex items-center justify-center rounded-lg border-none cursor-pointer transition-colors ${p.Estado === 'Activo' ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}>
                                            <i className={`bi ${p.Estado === 'Activo' ? 'bi-lock-fill' : 'bi-unlock-fill'} text-sm`} />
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
                <div className="flex items-center justify-between mt-4 text-sm text-slate-500">
                    <span>Página {meta.current_page} de {meta.last_page} · {meta.total} registros</span>
                    <div className="flex gap-2">
                        <button onClick={() => setPage(p => p - 1)} disabled={meta.current_page === 1}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors text-xs">
                            <i className="bi bi-chevron-left" /> Anterior
                        </button>
                        <button onClick={() => setPage(p => p + 1)} disabled={meta.current_page === meta.last_page}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors text-xs">
                            Siguiente <i className="bi bi-chevron-right" />
                        </button>
                    </div>
                </div>
            )}

            {/* Modal */}
            {modal && (
                <div className="fixed inset-0 z-[9990] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(3px)' }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden max-h-[90vh] flex flex-col">
                        {/* Modal header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg,#fff7f4,#fff)' }}>
                            <h3 className="font-bold text-slate-800 flex items-center gap-2 m-0 text-base">
                                <i className="bi bi-box-seam text-[#fe5611]" />
                                {editId ? 'Editar Producto' : 'Nuevo Producto'}
                            </h3>
                            <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer text-xl leading-none">&times;</button>
                        </div>

                        {/* Modal body */}
                        <form onSubmit={handleSave} className="p-6 flex flex-col gap-4 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                                {/* Nombre */}
                                <div className="flex flex-col gap-1.5 col-span-2">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Nombre <span className="text-red-400">*</span></label>
                                    <input value={form.Nombre} onChange={e => f({ Nombre: e.target.value })} maxLength={100} placeholder="Nombre del producto"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" required />
                                </div>

                                {/* Marca */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Marca</label>
                                    <input value={form.Marca} onChange={e => f({ Marca: e.target.value })} maxLength={80} placeholder="Ej: Yamaha"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                                </div>

                                {/* Categoría */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Categoría <span className="text-red-400">*</span></label>
                                    <select value={form.CategoriaId} onChange={e => f({ CategoriaId: e.target.value })}
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all cursor-pointer" required>
                                        <option value="">Seleccione…</option>
                                        {categorias.map(c => (
                                            <option key={c.CategoriaId} value={c.CategoriaId}>{c.Nombre}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Precio */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Precio (S/) <span className="text-red-400">*</span></label>
                                    <input type="number" step="0.01" min="0" value={form.Precio} onChange={e => f({ Precio: e.target.value })} placeholder="0.00"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" required />
                                </div>

                                {/* Stock */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Stock <span className="text-red-400">*</span></label>
                                    <input type="number" min="0" value={form.Stock} onChange={e => f({ Stock: e.target.value })} placeholder="0"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" required />
                                </div>

                                {/* Unidad */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Unidad</label>
                                    <input value={form.Unidad} onChange={e => f({ Unidad: e.target.value })} maxLength={20} placeholder="UND"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                                </div>

                                {/* Stock mínimo */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Stock mínimo</label>
                                    <input type="number" min="0" value={form.StockMinimo} onChange={e => f({ StockMinimo: e.target.value })} placeholder="5"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                                </div>

                                {/* Descripción */}
                                <div className="flex flex-col gap-1.5 col-span-2">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Descripción</label>
                                    <textarea value={form.Descripcion} onChange={e => f({ Descripcion: e.target.value })} rows={3} placeholder="Descripción del producto"
                                        className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all resize-none" />
                                </div>

                                {/* Foto */}
                                <div className="flex flex-col gap-1.5 col-span-2">
                                    <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Foto</label>
                                    <div className="flex items-center gap-4">
                                        {preview ? (
                                            <img src={preview} alt="preview" className="w-20 h-20 object-cover rounded-xl border border-slate-200" />
                                        ) : (
                                            <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                                                <i className="bi bi-image text-2xl" />
                                            </div>
                                        )}
                                        <div className="flex flex-col gap-1">
                                            <input ref={fileRef} type="file" accept="image/*" onChange={handleFoto} className="hidden" />
                                            <button type="button" onClick={() => fileRef.current?.click()}
                                                className="px-4 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer transition-colors">
                                                <i className="bi bi-upload mr-1" /> Seleccionar imagen
                                            </button>
                                            <span className="text-xs text-slate-400">JPG, PNG, WebP · máx. 2 MB</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={closeModal}
                                    className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium transition-colors cursor-pointer">
                                    Cancelar
                                </button>
                                <button type="submit" disabled={saving}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border-none flex items-center justify-center gap-2"
                                    style={{ background: 'linear-gradient(135deg,#4CB8EF,#1a9fd4)' }}>
                                    {saving ? <><i className="bi bi-arrow-repeat animate-spin" /> Guardando…</> : <><i className="bi bi-save" /> Guardar</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {confirm && <Confirm {...confirm} onCancel={() => setConfirm(null)} />}
            {toast   && <Toast   {...toast}   onClose={() => setToast(null)} />}
        </AdminLayout>
    );
}
