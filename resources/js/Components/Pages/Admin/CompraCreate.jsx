import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const IGV = 0.18;

function ProductoSearch({ onAdd }) {
    const [q, setQ]             = useState('');
    const [results, setResults] = useState([]);
    const [open, setOpen]       = useState(false);
    const timer                 = useRef(null);

    const buscar = (val) => {
        setQ(val);
        clearTimeout(timer.current);
        if (val.trim().length < 2) { setResults([]); setOpen(false); return; }
        timer.current = setTimeout(async () => {
            try {
                const { data } = await api.get('/admin/productos', { params: { search: val, page: 1 } });
                setResults(data.data.filter(p => p.Estado === 'Activo'));
                setOpen(true);
            } catch { setResults([]); }
        }, 300);
    };

    const select = (p) => { onAdd(p); setQ(''); setResults([]); setOpen(false); };

    return (
        <div className="relative">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
                <i className="bi bi-search text-slate-400" />
                <input value={q} onChange={e => buscar(e.target.value)}
                    placeholder="Buscar producto por nombre o marca…"
                    className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400" />
            </div>
            {open && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-2xl border border-slate-100 max-h-64 overflow-y-auto">
                    {results.map(p => (
                        <button key={p.ProductoId} onClick={() => select(p)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 text-left border-none bg-transparent cursor-pointer border-b border-slate-50 last:border-0">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                                <img src={p.Foto ? (p.Foto.startsWith('uploads/') ? `/${p.Foto}` : `/storage/${p.Foto}`) : '/img/no-image.jpg'}
                                    className="w-full h-full object-contain" onError={e => { e.target.src = '/img/no-image.jpg'; }} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-slate-800 truncate">{p.Nombre}</div>
                                <div className="text-xs text-slate-400">{p.Marca} · Stock actual: {p.Stock}</div>
                            </div>
                            <div className="text-sm font-bold text-[#fe5611] flex-shrink-0">S/ {parseFloat(p.Precio).toFixed(2)}</div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function CompraCreate() {
    const navigate = useNavigate();
    const [proveedores, setProveedores] = useState([]);
    const [metodos, setMetodos]         = useState([]);
    const [proveedorId, setProveedorId] = useState('');
    const [tipoComp, setTipoComp]       = useState('2');
    const [metodoPago, setMetodoPago]   = useState('');
    const [nroFactura, setNroFactura]   = useState('');
    const [items, setItems]             = useState([]);
    const [saving, setSaving]           = useState(false);
    const [error, setError]             = useState('');

    useEffect(() => {
        Promise.all([
            api.get('/admin/proveedores', { params: { page: 1, search: '' } }),
            api.get('/admin/metodos-pago'),
        ]).then(([prov, met]) => {
            setProveedores(prov.data.data ?? []);
            setMetodos(met.data);
            if (met.data.length) setMetodoPago(String(met.data[0].MetodoPagoId));
        });
    }, []);

    const addProducto = (p) => {
        setItems(prev => {
            const exists = prev.find(i => i.ProductoId === p.ProductoId);
            if (exists) return prev.map(i => i.ProductoId === p.ProductoId ? { ...i, Cantidad: i.Cantidad + 1 } : i);
            return [...prev, {
                ProductoId: p.ProductoId, Nombre: p.Nombre,
                PrecioUnitario: parseFloat(p.Precio), Cantidad: 1, DescuentoPct: 0,
            }];
        });
    };

    const removeItem = (id) => setItems(prev => prev.filter(i => i.ProductoId !== id));
    const updateItem = (id, field, val) => setItems(prev => prev.map(i => i.ProductoId === id ? { ...i, [field]: val } : i));

    const subtotal = items.reduce((s, i) => s + i.PrecioUnitario * i.Cantidad * (1 - i.DescuentoPct / 100), 0);
    const igvAmt   = subtotal * IGV;
    const total    = subtotal + igvAmt;

    const handleGuardar = async () => {
        setError('');
        if (!proveedorId)    return setError('Seleccione un proveedor.');
        if (!metodoPago)     return setError('Seleccione método de pago.');
        if (items.length === 0) return setError('Agregue al menos un producto.');

        setSaving(true);
        try {
            const { data } = await api.post('/admin/compras', {
                ProveedorId:            parseInt(proveedorId),
                TipoComprobante:        parseInt(tipoComp),
                MetodoPagoId:           parseInt(metodoPago),
                NumeroFacturaProveedor: nroFactura || null,
                items: items.map(i => ({
                    ProductoId:    i.ProductoId,
                    Cantidad:      i.Cantidad,
                    PrecioUnitario: i.PrecioUnitario,
                    DescuentoPct:  i.DescuentoPct,
                })),
            });
            navigate('/admin/compras', { state: { success: `Compra #${data.CompraId} registrada` } });
        } catch (e) {
            setError(e.response?.data?.message || 'Error al guardar la compra.');
        } finally { setSaving(false); }
    };

    return (
        <AdminLayout title="Nueva Compra" icon="bi bi-basket3">
            <div className="max-w-4xl mx-auto flex flex-col gap-5">

                {/* Datos generales */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-truck text-[#fe5611]" /> Datos de la compra
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        {/* Proveedor */}
                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Proveedor <span className="text-red-400">*</span></label>
                            <select value={proveedorId} onChange={e => setProveedorId(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] cursor-pointer">
                                <option value="">— Seleccione un proveedor —</option>
                                {proveedores.map(p => (
                                    <option key={p.ProveedorId} value={p.ProveedorId}>{p.RazonSocial}</option>
                                ))}
                            </select>
                        </div>

                        {/* N° Factura proveedor */}
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">N° Factura del Proveedor</label>
                            <input value={nroFactura} onChange={e => setNroFactura(e.target.value)}
                                placeholder="Ej: F001-00123"
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                        </div>

                        {/* Tipo comprobante */}
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Comprobante</label>
                            <select value={tipoComp} onChange={e => setTipoComp(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] cursor-pointer">
                                <option value="1">Boleta</option>
                                <option value="2">Factura</option>
                            </select>
                        </div>

                        {/* Método pago */}
                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Método de Pago <span className="text-red-400">*</span></label>
                            <div className="flex flex-wrap gap-2">
                                {metodos.map(m => (
                                    <button key={m.MetodoPagoId} type="button"
                                        onClick={() => setMetodoPago(String(m.MetodoPagoId))}
                                        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${String(m.MetodoPagoId) === metodoPago ? 'border-[#fe5611] bg-orange-50 text-[#fe5611]' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>
                                        {m.Nombre}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Productos */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-box-seam text-[#fe5611]" /> Productos a comprar
                    </h3>
                    <ProductoSearch onAdd={addProducto} />

                    {items.length > 0 ? (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-sm min-w-[580px]">
                                <thead><tr className="border-b border-slate-100 text-left">
                                    <th className="pb-2 text-slate-500 font-semibold">Producto</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-center w-24">Cantidad</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-right w-28">Costo Unit.</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-right w-24">Desc. %</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-right w-28">Subtotal</th>
                                    <th className="pb-2 w-10"></th>
                                </tr></thead>
                                <tbody>
                                    {items.map(i => {
                                        const sub = i.PrecioUnitario * i.Cantidad * (1 - i.DescuentoPct / 100);
                                        return (
                                            <tr key={i.ProductoId} className="border-b border-slate-50">
                                                <td className="py-2.5 font-medium text-slate-800">{i.Nombre}</td>
                                                <td className="py-2.5 text-center">
                                                    <input type="number" min={1} value={i.Cantidad}
                                                        onChange={e => updateItem(i.ProductoId, 'Cantidad', Math.max(1, parseInt(e.target.value) || 1))}
                                                        className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-center text-sm outline-none focus:border-[#fe5611]" />
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <input type="number" min={0} step="0.01" value={i.PrecioUnitario}
                                                        onChange={e => updateItem(i.ProductoId, 'PrecioUnitario', parseFloat(e.target.value) || 0)}
                                                        className="w-24 border border-slate-200 rounded-lg px-2 py-1 text-right text-sm outline-none focus:border-[#fe5611]" />
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <input type="number" min={0} max={100} step="0.1" value={i.DescuentoPct}
                                                        onChange={e => updateItem(i.ProductoId, 'DescuentoPct', Math.min(100, parseFloat(e.target.value) || 0))}
                                                        className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-right text-sm outline-none focus:border-[#fe5611]" />
                                                </td>
                                                <td className="py-2.5 text-right font-semibold text-slate-800">S/ {sub.toFixed(2)}</td>
                                                <td className="py-2.5 text-right">
                                                    <button onClick={() => removeItem(i.ProductoId)}
                                                        className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 border-none cursor-pointer transition-colors ml-auto">
                                                        <i className="bi bi-trash3 text-xs" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="mt-4 text-center py-8 text-slate-300 border-2 border-dashed border-slate-100 rounded-xl">
                            <i className="bi bi-basket3 text-3xl block mb-1" />
                            <span className="text-sm">Busca y agrega los productos a comprar</span>
                        </div>
                    )}
                </div>

                {/* Totales + Guardar */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex flex-col gap-1.5 text-sm">
                            <div className="text-slate-500">Subtotal: <span className="font-semibold text-slate-700 ml-2">S/ {subtotal.toFixed(2)}</span></div>
                            <div className="text-slate-500">IGV (18%): <span className="font-semibold text-slate-700 ml-2">S/ {igvAmt.toFixed(2)}</span></div>
                            <div className="text-lg font-black text-[#fe5611]">Total: S/ {total.toFixed(2)}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                            {error && <p className="text-red-500 text-xs text-right">{error}</p>}
                            <div className="flex gap-3">
                                <button onClick={() => navigate('/admin/compras')}
                                    className="px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer">
                                    Cancelar
                                </button>
                                <button onClick={handleGuardar} disabled={saving}
                                    className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border-none flex items-center gap-2"
                                    style={{ background: 'linear-gradient(135deg,#fe5611,#d94000)' }}>
                                    {saving ? <><i className="bi bi-arrow-repeat animate-spin" /> Guardando…</> : <><i className="bi bi-save" /> Guardar Compra</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
