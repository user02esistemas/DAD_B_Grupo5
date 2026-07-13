import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const ESTADOS = ['', 'Pendiente', 'Enviada', 'Aceptada', 'Rechazada', 'Vencida', 'Convertida en venta'];

const badge = {
    Pendiente: 'bg-amber-50 text-amber-700 border-amber-200',
    Enviada: 'bg-sky-50 text-sky-700 border-sky-200',
    Aceptada: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rechazada: 'bg-red-50 text-red-600 border-red-200',
    Vencida: 'bg-slate-100 text-slate-600 border-slate-200',
    'Convertida en venta': 'bg-violet-50 text-violet-700 border-violet-200',
};

const money = value => `S/ ${Number(value ?? 0).toFixed(2)}`;
const date = value => value ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString('es-PE') : '-';

function Confirm({ quote, onCancel, onConfirm }) {
    return (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" style={{ background: 'rgba(2,6,23,.62)', backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-sm text-center">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 text-[#0284c7] flex items-center justify-center mx-auto mb-4">
                    <i className="bi bi-arrow-left-right text-2xl" />
                </div>
                <h3 className="text-lg font-black text-slate-800 mb-2">Convertir en venta</h3>
                <p className="text-sm text-slate-500 mb-6">¿Deseas convertir la cotización <strong>{quote.codigo}</strong> en venta?</p>
                <div className="flex gap-3">
                    <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer">Cancelar</button>
                    <button onClick={onConfirm} className="flex-1 px-4 py-2.5 rounded-xl border-none text-white font-semibold cursor-pointer" style={{ background: 'linear-gradient(135deg,#38bdf8,#0284c7)' }}>Continuar</button>
                </div>
            </div>
        </div>
    );
}

export default function Cotizaciones() {
    const navigate = useNavigate();
    const [lista, setLista] = useState([]);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
    const [search, setSearch] = useState('');
    const [estado, setEstado] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [confirm, setConfirm] = useState(null);
    const [toast, setToast] = useState(null);
    const [sendingWhatsAppId, setSendingWhatsAppId] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/cotizaciones', { params: { search, estado, page } });
            setLista(data.data ?? []);
            setMeta({ current_page: data.current_page ?? 1, last_page: data.last_page ?? 1, total: data.total ?? 0 });
        } finally { setLoading(false); }
    }, [search, estado, page]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setPage(1); }, [search, estado]);
    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(id);
    }, [toast]);

    const changeStatus = async (id, next) => {
        try {
            await api.patch(`/admin/cotizaciones/${id}/estado`, { estado: next });
            setToast({ type: 'success', text: `Cotización marcada como ${next}.` });
            load();
        } catch (e) {
            setToast({ type: 'error', text: e.response?.data?.message || 'No se pudo actualizar la cotización.' });
        }
    };

    const whatsapp = async quote => {
        setSendingWhatsAppId(quote.id);

        try {
            const { data } = await api.post(`/admin/cotizaciones/${quote.id}/whatsapp`);
            setToast({ type: 'success', text: data.message || 'Cotización enviada por WhatsApp correctamente.' });
            await load();
        } catch (e) {
            setToast({ type: 'error', text: e.response?.data?.message || 'No se pudo enviar la cotización por WhatsApp.' });
        } finally {
            setSendingWhatsAppId(null);
        }
    };

    const canConvert = quote => !['Rechazada', 'Vencida', 'Convertida en venta'].includes(quote.estado);
    const canEdit = quote => ['Pendiente', 'Enviada'].includes(quote.estado);

    return (
        <AdminLayout title="Cotizaciones" icon="bi bi-file-earmark-text">
            {toast && <div className={`fixed top-5 right-5 z-[9999] px-5 py-3 rounded-xl text-white shadow-xl text-sm font-semibold ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>{toast.text}</div>}
            {confirm && <Confirm quote={confirm} onCancel={() => setConfirm(null)} onConfirm={() => navigate(`/admin/ventas/nueva?cotizacion=${confirm.id}`)} />}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex flex-wrap gap-3 flex-1">
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex-1 min-w-[230px] max-w-md">
                        <i className="bi bi-search text-slate-400" />
                        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar cliente, número o estado..." className="border-none outline-none text-sm text-slate-700 bg-transparent w-full" />
                    </div>
                    <select value={estado} onChange={e => setEstado(e.target.value)} className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-600 bg-white outline-none focus:border-sky-400">
                        {ESTADOS.map(value => <option key={value} value={value}>{value || 'Todos los estados'}</option>)}
                    </select>
                </div>
                <button onClick={() => navigate('/admin/cotizaciones/nueva')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer shadow-md" style={{ background: 'linear-gradient(135deg,#38bdf8,#0284c7)' }}>
                    <i className="bi bi-plus-lg" /> Nueva Cotización
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table className="w-full text-sm min-w-[980px]">
                    <thead><tr className="text-left border-b border-sky-100 bg-sky-50/60">
                        {['#', 'Cliente', 'Fecha', 'Vencimiento', 'Total', 'Estado', 'Acciones'].map(h => <th key={h} className="px-4 py-3.5 text-xs uppercase tracking-wide text-slate-600">{h}</th>)}
                    </tr></thead>
                    <tbody>
                        {loading ? <tr><td colSpan="7" className="py-16 text-center text-slate-400"><i className="bi bi-arrow-repeat animate-spin text-2xl block mb-2" />Cargando...</td></tr>
                        : lista.length === 0 ? <tr><td colSpan="7" className="py-16 text-center text-slate-400"><i className="bi bi-file-earmark-text text-4xl block mb-2 opacity-30" />No hay cotizaciones registradas</td></tr>
                        : lista.map(q => <tr key={q.id} className="border-b border-slate-50 hover:bg-sky-50/30">
                            <td className="px-4 py-3 font-mono text-xs text-slate-500">{q.codigo}</td>
                            <td className="px-4 py-3"><div className="font-semibold text-slate-800">{q.Cliente}</div><div className="text-xs text-slate-400">{q.Email}</div></td>
                            <td className="px-4 py-3 text-slate-600">{date(q.fecha)}</td>
                            <td className="px-4 py-3 text-slate-600">{date(q.fecha_vencimiento)}</td>
                            <td className="px-4 py-3 font-bold text-[#0284c7]">{money(q.total)}</td>
                            <td className="px-4 py-3"><span className={`inline-flex px-2.5 py-1 rounded-full border text-xs font-semibold ${badge[q.estado] ?? badge.Pendiente}`}>{q.estado}</span></td>
                            <td className="px-4 py-3"><div className="flex items-center gap-1.5">
                                <button onClick={() => navigate(`/admin/cotizaciones/${q.id}`)} title="Ver" className="w-8 h-8 rounded-lg border-none bg-sky-50 text-sky-600 cursor-pointer"><i className="bi bi-eye" /></button>
                                {canEdit(q) && <button onClick={() => navigate(`/admin/cotizaciones/${q.id}/editar`)} title="Editar" className="w-8 h-8 rounded-lg border-none bg-slate-100 text-slate-600 cursor-pointer"><i className="bi bi-pencil" /></button>}
                                <a href={`/api/admin/cotizaciones/${q.id}/pdf`} target="_blank" rel="noreferrer" title="PDF" className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center no-underline"><i className="bi bi-file-earmark-pdf" /></a>
                                <button onClick={() => whatsapp(q)} disabled={sendingWhatsAppId === q.id} title="Enviar PDF por WhatsApp" className="w-8 h-8 rounded-lg border-none bg-emerald-50 text-emerald-600 cursor-pointer disabled:opacity-50"><i className={`bi ${sendingWhatsAppId === q.id ? 'bi-arrow-repeat animate-spin' : 'bi-whatsapp'}`} /></button>
                                {canConvert(q) && <button onClick={() => setConfirm(q)} title="Convertir en venta" className="w-8 h-8 rounded-lg border-none bg-violet-50 text-violet-600 cursor-pointer"><i className="bi bi-arrow-left-right" /></button>}
                                {!['Rechazada', 'Convertida en venta'].includes(q.estado) && <button onClick={() => changeStatus(q.id, 'Rechazada')} title="Rechazar" className="w-8 h-8 rounded-lg border-none bg-red-50 text-red-500 cursor-pointer"><i className="bi bi-x-circle" /></button>}
                            </div></td>
                        </tr>)}
                    </tbody>
                </table>
                {meta.last_page > 1 && <div className="flex justify-between items-center px-5 py-4 border-t border-slate-100 text-xs text-slate-500">
                    <span>Página {meta.current_page} de {meta.last_page} - {meta.total} registros</span>
                    <div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Anterior</button><button disabled={page >= meta.last_page} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40">Siguiente</button></div>
                </div>}
            </div>
        </AdminLayout>
    );
}
