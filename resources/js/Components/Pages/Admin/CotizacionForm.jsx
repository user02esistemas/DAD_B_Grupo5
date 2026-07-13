import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const IGV = 0.18;
const input = 'w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#38bdf8] focus:ring-2 focus:ring-sky-100 transition-all';

function ProductSearch({ onAdd }) {
    const [q, setQ] = useState('');
    const [results, setResults] = useState([]);
    const timer = useRef(null);

    const search = value => {
        setQ(value);
        clearTimeout(timer.current);
        if (value.trim().length < 2) return setResults([]);
        timer.current = setTimeout(async () => {
            const { data } = await api.get('/admin/productos', { params: { search: value, page: 1 } });
            setResults((data.data ?? []).filter(p => p.Estado === 'Activo'));
        }, 250);
    };

    const select = product => {
        onAdd(product);
        setQ('');
        setResults([]);
    };

    return <div className="relative">
        <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2.5 bg-white focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
            <i className="bi bi-search text-slate-400" />
            <input value={q} onChange={e => search(e.target.value)} placeholder="Buscar por nombre, marca o categoría..." className="w-full border-none outline-none bg-transparent text-sm text-slate-700" />
        </div>
        {results.length > 0 && <div className="absolute top-full left-0 right-0 z-40 mt-1 bg-white rounded-xl border border-slate-100 shadow-2xl max-h-64 overflow-y-auto">
            {results.map(p => <button key={p.ProductoId} type="button" onClick={() => select(p)} className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left border-none border-b border-slate-50 bg-white hover:bg-sky-50 cursor-pointer">
                <div className="min-w-0"><div className="font-semibold text-sm text-slate-800 truncate">{p.Nombre}</div><div className="text-xs text-slate-400">{p.Marca || 'Sin marca'} - {p.CategoriaNombre || 'Sin categoría'} - Stock: {p.Stock}</div></div>
                <strong className="text-sm text-[#0284c7] whitespace-nowrap">S/ {Number(p.Precio).toFixed(2)}</strong>
            </button>)}
        </div>}
    </div>;
}

export default function CotizacionForm() {
    const navigate = useNavigate();
    const { id } = useParams();
    const editing = Boolean(id);
    const [user, setUser] = useState(null);
    const [clienteQ, setClienteQ] = useState('');
    const [clientes, setClientes] = useState([]);
    const [cliente, setCliente] = useState(null);
    const [items, setItems] = useState([]);
    const [fechaVencimiento, setFechaVencimiento] = useState(() => {
        const date = new Date(); date.setDate(date.getDate() + 7); return date.toISOString().slice(0, 10);
    });
    const [observacion, setObservacion] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(editing);
    const [error, setError] = useState('');
    const clientTimer = useRef(null);

    useEffect(() => {
        fetch('/api/auth/me').then(r => r.ok ? r.json() : null).then(setUser);
        if (!editing) return;
        api.get(`/admin/cotizaciones/${id}`).then(({ data }) => {
            const q = data.cotizacion;
            setCliente({ ClienteId: q.cliente_id, Nombre: q.Cliente, Documento: q.NumeroDocumento, Telefono: q.Telefono, Email: q.Email });
            setClienteQ(q.Cliente);
            setFechaVencimiento(String(q.fecha_vencimiento).slice(0, 10));
            setObservacion(q.observacion ?? '');
            setItems(data.items.map(item => ({
                ProductoId: item.ProductoId, Nombre: item.Nombre, Marca: item.Marca,
                PrecioUnitario: Number(item.PrecioUnitario), Cantidad: Number(item.Cantidad),
                DescuentoPct: Number(item.DescuentoPct), Stock: Number(item.Stock),
            })));
        }).catch(() => setError('No se pudo cargar la cotización.')).finally(() => setLoading(false));
    }, [editing, id]);

    const searchClient = value => {
        setClienteQ(value); setCliente(null); clearTimeout(clientTimer.current);
        if (value.trim().length < 2) return setClientes([]);
        clientTimer.current = setTimeout(async () => {
            const { data } = await api.get('/admin/clientes-buscar', { params: { q: value } });
            setClientes(data);
        }, 250);
    };

    const selectClient = value => { setCliente(value); setClienteQ(value.Nombre); setClientes([]); };
    const addProduct = p => setItems(current => current.some(i => i.ProductoId === p.ProductoId)
        ? current.map(i => i.ProductoId === p.ProductoId ? { ...i, Cantidad: Number(i.Cantidad) + 1 } : i)
        : [...current, { ProductoId: p.ProductoId, Nombre: p.Nombre, Marca: p.Marca, PrecioUnitario: Number(p.Precio), Cantidad: 1, DescuentoPct: 0, Stock: Number(p.Stock) }]);
    const updateItem = (productId, key, value) => setItems(current => current.map(item => item.ProductoId === productId ? { ...item, [key]: value } : item));
    const removeItem = productId => setItems(current => current.filter(item => item.ProductoId !== productId));

    const total = items.reduce((sum, item) => sum + Number(item.PrecioUnitario || 0) * Number(item.Cantidad || 0) * (1 - Number(item.DescuentoPct || 0) / 100), 0);
    const subtotal = total / (1 + IGV);
    const igv = total - subtotal;

    const save = async () => {
        setError('');
        if (!cliente) return setError('Seleccione un cliente.');
        if (!fechaVencimiento) return setError('Seleccione la fecha de vencimiento.');
        if (items.length === 0) return setError('Agregue al menos un producto.');
        const invalid = items.find(item => !Number.isInteger(Number(item.Cantidad)) || Number(item.Cantidad) <= 0);
        if (invalid) return setError(`La cantidad de ${invalid.Nombre} debe ser mayor a cero.`);
        if (total <= 0) return setError('El total debe ser mayor a cero.');

        setSaving(true);
        try {
            const payload = {
                ClienteId: cliente.ClienteId,
                FechaVencimiento: fechaVencimiento,
                Observacion: observacion,
                items: items.map(item => ({
                    ProductoId: item.ProductoId,
                    Cantidad: Number(item.Cantidad),
                    PrecioUnitario: Number(item.PrecioUnitario),
                    DescuentoPct: Number(item.DescuentoPct || 0),
                })),
            };
            const { data } = editing ? await api.put(`/admin/cotizaciones/${id}`, payload) : await api.post('/admin/cotizaciones', payload);
            navigate(`/admin/cotizaciones/${editing ? id : data.id}`);
        } catch (e) {
            setError(e.response?.data?.message || Object.values(e.response?.data?.errors ?? {})?.[0]?.[0] || 'No se pudo guardar la cotización.');
        } finally { setSaving(false); }
    };

    if (loading) return <AdminLayout title="Cotización" icon="bi bi-file-earmark-text"><div className="py-20 text-center text-slate-400"><i className="bi bi-arrow-repeat animate-spin text-3xl block mb-2" />Cargando...</div></AdminLayout>;

    return <AdminLayout title={editing ? 'Editar Cotización' : 'Nueva Cotización'} icon="bi bi-file-earmark-plus">
        <div className="max-w-5xl mx-auto space-y-5">
            <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center justify-between gap-3 mb-5"><h3 className="font-bold text-slate-700 flex items-center gap-2"><i className="bi bi-person text-[#38bdf8]" /> Datos del cliente</h3><button type="button" onClick={() => window.open('/admin/clientes', '_blank')} className="px-3 py-2 rounded-xl border border-sky-200 bg-sky-50 text-sky-700 text-xs font-bold cursor-pointer"><i className="bi bi-person-plus mr-1" />Nuevo Cliente</button></div>
                <div className="relative">
                    <label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5">Cliente *</label>
                    <input value={clienteQ} onChange={e => searchClient(e.target.value)} placeholder="Buscar cliente por nombre o DNI..." className={input} />
                    {clientes.length > 0 && <div className="absolute left-0 right-0 z-30 mt-1 bg-white border border-slate-100 rounded-xl shadow-xl max-h-52 overflow-y-auto">{clientes.map(c => <button key={c.ClienteId} type="button" onClick={() => selectClient(c)} className="w-full flex justify-between px-4 py-3 border-none border-b border-slate-50 bg-white hover:bg-sky-50 text-left cursor-pointer"><span className="font-semibold text-sm text-slate-800">{c.Nombre}</span><span className="text-xs text-slate-400">{c.Documento}</span></button>)}</div>}
                </div>
                {cliente && <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">{[['DNI', cliente.Documento, 'bi-person-badge'], ['Teléfono', cliente.Telefono, 'bi-telephone'], ['Correo', cliente.Email, 'bi-envelope']].map(([label, value, icon]) => <div key={label} className="p-3 rounded-xl bg-sky-50/60 border border-sky-100"><div className="text-xs uppercase text-slate-400 mb-1"><i className={`bi ${icon} mr-1`} />{label}</div><div className="text-sm font-semibold text-slate-700">{value || '-'}</div></div>)}</div>}
            </section>

            <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-5"><i className="bi bi-calendar-check text-[#38bdf8]" /> Datos de cotización</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div><label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5">Fecha</label><div className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-100 text-sm text-slate-700">{new Date().toLocaleDateString('es-PE')}</div></div>
                    <div><label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5">Vencimiento *</label><input type="date" min={new Date().toISOString().slice(0, 10)} value={fechaVencimiento} onChange={e => setFechaVencimiento(e.target.value)} className={input} /></div>
                    <div><label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5">Usuario que cotiza</label><div className="px-4 py-2.5 rounded-xl bg-sky-50 border border-sky-100 text-sm font-semibold text-slate-700">{user ? `${user.usuario || user.nombre} - ${user.rol}` : 'Cargando...'}</div></div>
                    <div className="sm:col-span-3"><label className="text-xs font-semibold text-slate-500 uppercase block mb-1.5">Observación</label><textarea rows="3" value={observacion} onChange={e => setObservacion(e.target.value)} maxLength="1000" placeholder="Nota o condiciones para el cliente..." className={`${input} resize-none`} /></div>
                </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4"><i className="bi bi-box-seam text-[#38bdf8]" /> Productos cotizados</h3>
                <ProductSearch onAdd={addProduct} />
                {items.length === 0 ? <div className="mt-4 py-10 text-center border-2 border-dashed border-slate-100 rounded-xl text-slate-300"><i className="bi bi-cart-plus text-3xl block mb-2" />Busca y agrega productos</div> : <div className="overflow-x-auto mt-4"><table className="w-full text-sm min-w-[720px]"><thead><tr className="border-b border-slate-100 text-slate-500"><th className="py-3 text-left">Producto</th><th>Cantidad</th><th className="text-right">P. unitario</th><th className="text-right">Desc. %</th><th className="text-right">Subtotal</th><th /></tr></thead><tbody>{items.map(item => { const line = Number(item.PrecioUnitario) * Number(item.Cantidad || 0) * (1 - Number(item.DescuentoPct || 0) / 100); return <tr key={item.ProductoId} className="border-b border-slate-50"><td className="py-3"><div className="font-semibold text-slate-800">{item.Nombre}</div><div className="text-xs text-sky-600">Stock disponible: {item.Stock}</div></td><td className="text-center"><input type="number" min="1" value={item.Cantidad} onChange={e => updateItem(item.ProductoId, 'Cantidad', e.target.value === '' ? '' : Number(e.target.value))} className="w-20 border border-slate-200 rounded-lg px-2 py-1.5 text-center outline-none focus:border-sky-400" /></td><td className="text-right font-medium">S/ {Number(item.PrecioUnitario).toFixed(2)}</td><td className="text-right"><input type="number" min="0" max="100" step="0.1" value={item.DescuentoPct} onChange={e => updateItem(item.ProductoId, 'DescuentoPct', Math.min(100, Number(e.target.value) || 0))} className="w-20 border border-slate-200 rounded-lg px-2 py-1.5 text-right outline-none focus:border-sky-400" /></td><td className="text-right font-bold text-slate-800">S/ {line.toFixed(2)}</td><td className="text-right"><button type="button" onClick={() => removeItem(item.ProductoId)} className="w-8 h-8 border-none rounded-lg bg-red-50 text-red-500 cursor-pointer"><i className="bi bi-trash3" /></button></td></tr>; })}</tbody></table></div>}
            </section>

            <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col sm:flex-row justify-between gap-5">
                <div className="text-sm space-y-1.5 text-slate-500"><div>Base imponible: <strong className="text-slate-700 ml-2">S/ {subtotal.toFixed(2)}</strong></div><div>IGV incluido (18%): <strong className="text-slate-700 ml-2">S/ {igv.toFixed(2)}</strong></div><div className="text-xl font-black text-[#0284c7]">Total: S/ {total.toFixed(2)}</div></div>
                <div className="flex flex-col items-end gap-2">{error && <p className="text-red-500 text-xs max-w-md text-right m-0">{error}</p>}<div className="flex gap-3"><button type="button" onClick={() => navigate('/admin/cotizaciones')} className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer">Cancelar</button><button type="button" onClick={save} disabled={saving} className="px-6 py-2.5 rounded-xl border-none text-white font-bold cursor-pointer disabled:opacity-60 flex items-center gap-2" style={{ background: 'linear-gradient(135deg,#38bdf8,#0284c7)' }}>{saving ? <><i className="bi bi-arrow-repeat animate-spin" />Guardando...</> : <><i className="bi bi-save" />Guardar Cotización</>}</button></div></div>
            </section>
        </div>
    </AdminLayout>;
}
