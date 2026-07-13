import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const IGV_RATE = 0.18;

/* ─── Buscador de cliente ─────────────────────────────── */
function ClienteSearch({ onSelect }) {
    const [q, setQ]       = useState('');
    const [list, setList] = useState([]);
    const [open, setOpen] = useState(false);
    const timer = useRef(null);

    const buscar = (val) => {
        setQ(val);
        clearTimeout(timer.current);
        if (val.trim().length < 2) { setList([]); setOpen(false); return; }
        timer.current = setTimeout(async () => {
            try {
                const { data } = await api.get('/admin/clientes-buscar', { params: { q: val } });
                setList(data);
                setOpen(true);
            } catch { setList([]); }
        }, 300);
    };

    const pick = (c) => {
        onSelect(c);
        setQ(`${c.nombre} — ${c.documento}`);
        setOpen(false);
        setList([]);
    };

    return (
        <div className="relative">
            <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2.5 bg-white focus-within:border-[#fe5611] transition-colors">
                <i className="bi bi-search text-slate-400 text-sm" />
                <input value={q} onChange={e => buscar(e.target.value)}
                    placeholder="Buscar cliente por nombre o DNI…"
                    className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400" />
            </div>
            {open && list.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-2xl border border-slate-100 max-h-52 overflow-y-auto">
                    {list.map(c => (
                        <button key={c.id} onClick={() => pick(c)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 text-left border-none bg-transparent cursor-pointer border-b border-slate-50 last:border-0">
                            <i className="bi bi-person-circle text-slate-300 text-lg" />
                            <div>
                                <div className="text-sm font-medium text-slate-800">{c.nombre}</div>
                                <div className="text-xs text-slate-400">DNI: {c.documento}</div>
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ─── Buscador de producto ────────────────────────────── */
function ProductoSearch({ onAdd }) {
    const [q, setQ]       = useState('');
    const [list, setList] = useState([]);
    const [open, setOpen] = useState(false);
    const timer = useRef(null);

    const buscar = (val) => {
        setQ(val);
        clearTimeout(timer.current);
        if (val.trim().length < 2) { setList([]); setOpen(false); return; }
        timer.current = setTimeout(async () => {
            try {
                const { data } = await api.get('/admin/productos', { params: { search: val, page: 1 } });
                setList(data.data.filter(p => p.Estado === 'Activo'));
                setOpen(true);
            } catch { setList([]); }
        }, 300);
    };

    const pick = (p) => { onAdd(p); setQ(''); setList([]); setOpen(false); };

    return (
        <div className="relative">
            <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2.5 bg-white focus-within:border-[#fe5611] transition-colors">
                <i className="bi bi-search text-slate-400 text-sm" />
                <input value={q} onChange={e => buscar(e.target.value)}
                    placeholder="Buscar producto a incluir…"
                    className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400" />
            </div>
            {open && list.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-2xl border border-slate-100 max-h-60 overflow-y-auto">
                    {list.map(p => (
                        <button key={p.ProductoId} onClick={() => pick(p)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-orange-50 text-left border-none bg-transparent cursor-pointer border-b border-slate-50 last:border-0">
                            <div className="w-9 h-9 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                                <img src={p.Foto ? (p.Foto.startsWith('uploads/') ? `/${p.Foto}` : `/storage/${p.Foto}`) : '/img/no-image.jpg'}
                                    className="w-full h-full object-contain" onError={e => { e.target.src = '/img/no-image.jpg'; }} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-slate-800 truncate">{p.Nombre}</div>
                                <div className="text-xs text-slate-400">{p.Marca}</div>
                            </div>
                            <div className="text-sm font-bold text-[#fe5611] flex-shrink-0">S/ {parseFloat(p.Precio).toFixed(2)}</div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ─── Principal ───────────────────────────────────────── */
export default function ComprobanteCreate() {
    const navigate = useNavigate();

    const [tipo, setTipo]       = useState('1');   // 1=Boleta 2=Factura
    const [cliente, setCliente] = useState(null);
    const [tipoDoc, setTipoDoc] = useState('1');   // 1=DNI 6=RUC
    const [numDoc, setNumDoc]   = useState('');
    const [nombre, setNombre]   = useState('');
    const [direccion, setDir]   = useState('');
    const [items, setItems]     = useState([]);
    const [saving, setSaving]   = useState(false);
    const [error, setError]     = useState('');

    // Resultado
    const [resultado, setResultado] = useState(null);  // { success, comprobante, url_pdf, mensaje }

    /* Cuando se selecciona factura, forzar RUC */
    useEffect(() => {
        if (tipo === '2') setTipoDoc('6');
        else setTipoDoc('1');
    }, [tipo]);

    const selectCliente = (c) => {
        setCliente(c);
        setNombre(c.nombre);
        setNumDoc(c.documento);
    };

    const addItem = (p) => {
        setItems(prev => {
            const ex = prev.find(i => i.ProductoId === p.ProductoId);
            if (ex) return prev.map(i => i.ProductoId === p.ProductoId ? { ...i, cantidad: i.cantidad + 1 } : i);
            return [...prev, {
                ProductoId: p.ProductoId,
                descripcion: p.Nombre,
                codigo: p.Codigo || '0001',
                unidad: p.Unidad || 'NIU',
                precio_unitario: parseFloat(p.Precio),
                cantidad: 1,
            }];
        });
    };

    const removeItem = (id) => setItems(prev => prev.filter(i => i.ProductoId !== id));
    const updItem = (id, f, v) => setItems(prev => prev.map(i => i.ProductoId === id ? { ...i, [f]: v } : i));

    const subtotal = items.reduce((s, i) => s + i.precio_unitario * i.cantidad, 0);
    const igvAmt   = subtotal * IGV_RATE / (1 + IGV_RATE);
    const total    = subtotal;

    const handleEmitir = async () => {
        setError('');
        if (!numDoc.trim()) return setError('Ingrese el número de documento del cliente.');
        if (!nombre.trim()) return setError('Ingrese el nombre / razón social del cliente.');
        if (items.length === 0) return setError('Agregue al menos un producto.');

        setSaving(true);
        try {
            const { data } = await api.post('/comprobantes/generar', {
                tipo_comprobante:  tipo,
                nombre_cliente:    nombre,
                tipo_doc_cliente:  tipoDoc,
                num_doc_cliente:   numDoc,
                direccion_cliente: direccion,
                items: items.map(i => ({
                    descripcion:     i.descripcion,
                    codigo:          i.codigo,
                    unidad:          i.unidad,
                    cantidad:        i.cantidad,
                    precio_unitario: i.precio_unitario,
                })),
            });
            setResultado(data);
        } catch (e) {
            setError(e.response?.data?.message || e.response?.data?.error || 'Error al emitir el comprobante.');
        } finally {
            setSaving(false);
        }
    };

    /* ── Vista resultado ── */
    if (resultado) {
        const c = resultado.comprobante;
        return (
            <AdminLayout title="Comprobante Emitido" icon="bi bi-receipt-cutoff">
                <div className="max-w-4xl mx-auto flex flex-col gap-5">

                    {/* Banner */}
                    <div className={`rounded-2xl p-5 flex items-center gap-4 border ${resultado.success ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
                        <i className={`bi text-3xl ${resultado.success ? 'bi-check-circle-fill text-emerald-500' : 'bi-exclamation-triangle-fill text-amber-500'}`} />
                        <div>
                            <div className={`text-base font-bold ${resultado.success ? 'text-emerald-800' : 'text-amber-800'}`}>{resultado.mensaje}</div>
                            <div className="text-xs text-slate-500 mt-0.5">Ambiente: SANDBOX — Sin validez tributaria real</div>
                        </div>
                    </div>

                    {/* Datos del comprobante */}
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                        <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">Detalles del Comprobante</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                            <div><span className="text-slate-400 text-xs block">Tipo</span><span className="font-semibold">{c.TipoComprobante === 1 ? 'Boleta' : 'Factura'}</span></div>
                            <div><span className="text-slate-400 text-xs block">Serie-Número</span><span className="font-mono font-bold text-[#fe5611]">{c.Serie}-{c.Numero}</span></div>
                            <div><span className="text-slate-400 text-xs block">Estado</span><span className="font-semibold">{c.Estado}</span></div>
                            <div><span className="text-slate-400 text-xs block">Cliente</span><span className="font-semibold">{c.ClienteNombre}</span></div>
                            <div><span className="text-slate-400 text-xs block">Documento</span><span>{c.TipoDocumento}: {c.ClienteDocumento}</span></div>
                            <div><span className="text-slate-400 text-xs block">Total</span><span className="text-lg font-black text-[#fe5611]">S/ {parseFloat(c.Total).toFixed(2)}</span></div>
                        </div>
                    </div>

                    {/* PDF Preview */}
                    {resultado.url_pdf ? (
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                                    <i className="bi bi-file-earmark-pdf text-red-500" /> Vista previa PDF
                                </h3>
                                <div className="flex gap-2">
                                    <a href={resultado.url_pdf} target="_blank" rel="noopener noreferrer"
                                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors no-underline">
                                        <i className="bi bi-box-arrow-up-right" /> Abrir PDF
                                    </a>
                                    <button onClick={() => window.open(resultado.url_pdf, '_blank')?.print()}
                                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors border-none cursor-pointer">
                                        <i className="bi bi-printer" /> Imprimir
                                    </button>
                                </div>
                            </div>
                            <iframe src={resultado.url_pdf} className="w-full rounded-xl border border-slate-100"
                                style={{ height: 520 }} title="Vista previa del comprobante" />
                        </div>
                    ) : (
                        <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400">
                            <i className="bi bi-file-earmark-pdf text-3xl block mb-2 text-slate-300" />
                            <span className="text-sm">PDF no disponible en esta respuesta sandbox</span>
                        </div>
                    )}

                    {/* Acciones */}
                    <div className="flex justify-end gap-3">
                        <button onClick={() => navigate('/admin/comprobantes')}
                            className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer">
                            Ver todos los comprobantes
                        </button>
                        <button onClick={() => setResultado(null)}
                            className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold border-none cursor-pointer hover:brightness-110 transition-all"
                            style={{ background: 'linear-gradient(135deg,#fe5611,#d94000)' }}>
                            <i className="bi bi-plus-circle me-1" /> Emitir otro
                        </button>
                    </div>
                </div>
            </AdminLayout>
        );
    }

    /* ── Formulario ── */
    return (
        <AdminLayout title="Emitir Comprobante" icon="bi bi-receipt">
            <div className="max-w-4xl mx-auto flex flex-col gap-5">
 
                {/* Sandbox notice */}
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium bg-amber-50 border border-amber-200 text-amber-800">
                    <i className="bi bi-cone-striped text-amber-500 text-base" />
                    <span>Modo <strong>SANDBOX</strong> de Factiliza — Los comprobantes generados <strong>NO</strong> tienen validez tributaria real ante SUNAT.</span>
                </div>

                {/* Tipo comprobante */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-receipt text-[#fe5611]" /> Tipo de comprobante
                    </h3>
                    <div className="flex gap-3">
                        {[{ v: '1', label: 'Boleta de Venta', icon: 'bi-receipt', sub: 'Serie B001 · Para personas naturales con DNI' },
                          { v: '2', label: 'Factura', icon: 'bi-file-earmark-text', sub: 'Serie F001 · Para empresas con RUC' }].map(opt => (
                            <button key={opt.v} onClick={() => setTipo(opt.v)}
                                className={`flex-1 flex flex-col items-start gap-1 px-4 py-4 rounded-xl border-2 text-left cursor-pointer transition-all ${tipo === opt.v ? 'border-[#fe5611] bg-orange-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                                <div className="flex items-center gap-2">
                                    <i className={`bi ${opt.icon} text-lg ${tipo === opt.v ? 'text-[#fe5611]' : 'text-slate-400'}`} />
                                    <span className={`text-sm font-bold ${tipo === opt.v ? 'text-[#fe5611]' : 'text-slate-700'}`}>{opt.label}</span>
                                </div>
                                <span className="text-xs text-slate-400 pl-7">{opt.sub}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Cliente */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-person text-[#fe5611]" /> Datos del cliente
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Buscar cliente registrado (opcional)</label>
                            <ClienteSearch onSelect={selectCliente} />
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Tipo de documento <span className="text-red-400">*</span>
                            </label>
                            <select value={tipoDoc} onChange={e => setTipoDoc(e.target.value)}
                                disabled={tipo === '2'}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
                                <option value="1">DNI</option>
                                <option value="6">RUC</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Número de documento <span className="text-red-400">*</span>
                            </label>
                            <input value={numDoc} onChange={e => setNumDoc(e.target.value)}
                                placeholder={tipoDoc === '6' ? '20XXXXXXXXX' : '12345678'}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                {tipo === '2' ? 'Razón social' : 'Nombre completo'} <span className="text-red-400">*</span>
                            </label>
                            <input value={nombre} onChange={e => setNombre(e.target.value)}
                                placeholder={tipo === '2' ? 'Empresa S.A.C.' : 'Juan Pérez García'}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">Dirección (opcional)</label>
                            <input value={direccion} onChange={e => setDir(e.target.value)}
                                placeholder="Av. Ejemplo 123, Lima"
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#fe5611] focus:ring-2 focus:ring-orange-100 transition-all" />
                        </div>
                    </div>
                </div>

                {/* Productos */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-box-seam text-[#fe5611]" /> Productos / Servicios
                    </h3>
                    <ProductoSearch onAdd={addItem} />

                    {items.length > 0 ? (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-sm min-w-[560px]">
                                <thead><tr className="border-b border-slate-100 text-left">
                                    <th className="pb-2 text-slate-500 font-semibold">Descripción</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-center w-20">Cant.</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-right w-28">P. Unit. (inc. IGV)</th>
                                    <th className="pb-2 text-slate-500 font-semibold text-right w-28">Subtotal</th>
                                    <th className="pb-2 w-10"></th>
                                </tr></thead>
                                <tbody>
                                    {items.map(i => {
                                        const sub = i.precio_unitario * i.cantidad;
                                        return (
                                            <tr key={i.ProductoId} className="border-b border-slate-50">
                                                <td className="py-2.5">
                                                    <input value={i.descripcion}
                                                        onChange={e => updItem(i.ProductoId, 'descripcion', e.target.value)}
                                                        className="w-full border border-slate-200 rounded-lg px-2 py-1 text-sm outline-none focus:border-[#fe5611] text-slate-700" />
                                                </td>
                                                <td className="py-2.5 text-center">
                                                    <input type="number" min={0.01} step="0.01" value={i.cantidad}
                                                        onChange={e => updItem(i.ProductoId, 'cantidad', Math.max(0.01, parseFloat(e.target.value) || 0.01))}
                                                        className="w-16 border border-slate-200 rounded-lg px-2 py-1 text-center text-sm outline-none focus:border-[#fe5611]" />
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <input type="number" min={0} step="0.01" value={i.precio_unitario}
                                                        onChange={e => updItem(i.ProductoId, 'precio_unitario', parseFloat(e.target.value) || 0)}
                                                        className="w-24 border border-slate-200 rounded-lg px-2 py-1 text-right text-sm outline-none focus:border-[#fe5611]" />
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
                            <i className="bi bi-box-seam text-3xl block mb-1" />
                            <span className="text-sm">Busca y agrega productos o servicios</span>
                        </div>
                    )}
                </div>

                {/* Totales + emitir */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex flex-col gap-1.5 text-sm">
                            <div className="text-slate-500">Base imponible: <span className="font-semibold text-slate-700 ml-2">S/ {(total - igvAmt).toFixed(2)}</span></div>
                            <div className="text-slate-500">IGV (18%): <span className="font-semibold text-slate-700 ml-2">S/ {igvAmt.toFixed(2)}</span></div>
                            <div className="text-lg font-black text-[#fe5611]">Total: S/ {total.toFixed(2)}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                            {error && <p className="text-red-500 text-xs text-right max-w-xs">{error}</p>}
                            <div className="flex gap-3">
                                <button onClick={() => navigate('/admin/comprobantes')}
                                    className="px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer">
                                    Cancelar
                                </button>
                                <button onClick={handleEmitir} disabled={saving}
                                    className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border-none flex items-center gap-2"
                                    style={{ background: 'linear-gradient(135deg,#fe5611,#d94000)' }}>
                                    {saving
                                        ? <><i className="bi bi-arrow-repeat animate-spin" /> Emitiendo…</>
                                        : <><i className="bi bi-send-check" /> Emitir Comprobante</>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
