import { useCallback, useEffect, useState } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const fmtTime = (value) => value ? new Date(`2000-01-01T${value}`).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : '--:--';
const fmtDate = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

function Notice({ msg, onClose }) {
    useEffect(() => {
        if (!msg) return undefined;
        const t = setTimeout(onClose, 3200);
        return () => clearTimeout(t);
    }, [msg, onClose]);

    if (!msg) return null;
    const ok = msg.type === 'success';
    return (
        <div className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium" style={{ background: ok ? '#10b981' : '#ef4444' }}>
            <i className={`bi ${ok ? 'bi-check-circle-fill' : 'bi-exclamation-circle-fill'} text-base`} />
            <span>{msg.text}</span>
            <button onClick={onClose} className="ml-2 bg-transparent border-none text-white cursor-pointer text-lg leading-none">×</button>
        </div>
    );
}

export default function MyAttendance() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [clock, setClock] = useState('');
    const [notice, setNotice] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/asistencias/me');
            setData(res.data);
        } catch (e) {
            setData({ success: false, message: e.response?.data?.message || 'No se pudo cargar tu asistencia.' });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);
    useEffect(() => {
        const tick = () => setClock(new Date().toLocaleTimeString('es-PE'));
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    const mark = async (type) => {
        setSaving(true);
        try {
            const res = await api.post(`/admin/asistencias/${type}`);
            setNotice({ type: 'success', text: res.data.message });
            await load();
        } catch (e) {
            setNotice({ type: 'error', text: e.response?.data?.message || 'No se pudo registrar la marca.' });
        } finally {
            setSaving(false);
        }
    };

    const asistencia = data?.asistenciaHoy;
    const sinEntrada = !asistencia?.HoraEntrada;
    const sinSalida = asistencia?.HoraEntrada && !asistencia?.HoraSalida;
    const completado = asistencia?.HoraEntrada && asistencia?.HoraSalida;

    return (
        <AdminLayout title="Mi asistencia" icon="bi bi-clock-history">
            <Notice msg={notice} onClose={() => setNotice(null)} />

            {loading ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-8 text-slate-500 shadow-sm">Cargando asistencia...</div>
            ) : !data?.success ? (
                <div className="bg-white border border-red-100 rounded-2xl p-8 text-red-600 shadow-sm">
                    <i className="bi bi-exclamation-triangle-fill mr-2" />
                    {data?.message}
                </div>
            ) : (
                <div className="max-w-6xl mx-auto space-y-6">
                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-7 py-6 bg-gradient-to-r from-orange-50 to-white border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                            <div>
                                <p className="m-0 text-sm font-bold text-[#fe5611] uppercase tracking-widest">Hoy</p>
                                <h3 className="m-0 mt-1 text-2xl font-black text-slate-900">{fmtDate(data.fecha)}</h3>
                                <p className="m-0 mt-1 text-slate-500">{data.trabajador.Nombre} {data.trabajador.Apellido} · {data.trabajador.Cargo || 'Sin cargo'}</p>
                            </div>
                            <div className="rounded-2xl px-6 py-4 border border-orange-100 bg-white text-center min-w-[170px]">
                                <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">Hora actual</span>
                                <strong className="block mt-1 text-2xl text-slate-900 font-mono">{clock}</strong>
                            </div>
                        </div>

                        <div className="p-7 grid grid-cols-1 md:grid-cols-3 gap-5">
                            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                                <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">Estado</span>
                                <strong className={`block mt-2 text-lg ${completado ? 'text-emerald-600' : sinSalida ? 'text-blue-600' : 'text-amber-600'}`}>
                                    {completado ? 'Jornada completada' : sinSalida ? 'Trabajando' : 'Sin marcar entrada'}
                                </strong>
                            </div>
                            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                                <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">Entrada</span>
                                <strong className="block mt-2 text-lg text-slate-900">{fmtTime(asistencia?.HoraEntrada)}</strong>
                            </div>
                            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5">
                                <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">Salida</span>
                                <strong className="block mt-2 text-lg text-slate-900">{fmtTime(asistencia?.HoraSalida)}</strong>
                            </div>
                        </div>

                        <div className="px-7 pb-7">
                            {sinEntrada && (
                                <button disabled={saving} onClick={() => mark('entrada')} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 text-white border-none font-bold cursor-pointer disabled:opacity-60">
                                    <i className="bi bi-box-arrow-in-right" /> Marcar entrada
                                </button>
                            )}
                            {sinSalida && (
                                <button disabled={saving} onClick={() => mark('salida')} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#fe5611] text-white border-none font-bold cursor-pointer disabled:opacity-60">
                                    <i className="bi bi-box-arrow-right" /> Marcar salida
                                </button>
                            )}
                            {completado && (
                                <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-50 text-emerald-700 font-bold">
                                    <i className="bi bi-check-circle-fill" /> Ya completaste tu jornada de hoy
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100">
                            <h3 className="m-0 text-lg font-black text-slate-900">Últimas asistencias</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        {['Fecha', 'Entrada', 'Salida', 'Estado'].map(h => <th key={h} className="text-left px-6 py-3 font-bold">{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(data.historial || []).map(row => (
                                        <tr key={row.AsistenciaId} className="border-t border-slate-100">
                                            <td className="px-6 py-4">{fmtDate(row.Fecha)}</td>
                                            <td className="px-6 py-4">{fmtTime(row.HoraEntrada)}</td>
                                            <td className="px-6 py-4">{fmtTime(row.HoraSalida)}</td>
                                            <td className="px-6 py-4 font-semibold text-slate-700">{row.Estado}</td>
                                        </tr>
                                    ))}
                                    {(!data.historial || data.historial.length === 0) && (
                                        <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-400">Aún no tienes registros.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            )}
        </AdminLayout>
    );
}
