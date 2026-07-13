import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';
import echo from '../../../echo';

const C = {
    primary:   '#4CB8EF',
    primaryD:  '#1a9fd4',
    primaryS:  'rgba(76,184,239,0.10)',
    primaryG:  'rgba(76,184,239,0.25)',
    green:     '#22c55e',
    greenS:    'rgba(34,197,94,0.10)',
    amber:     '#f59e0b',
    amberS:    'rgba(245,158,11,0.10)',
    red:       '#ef4444',
    text:      '#0f172a',
    textMid:   '#334155',
    textMuted: '#64748b',
    border:    '#e2e8f0',
    bg:        '#f8fafc',
};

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

const shortDate = value => value ? new Date(value).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

export default function Preguntas() {
    const [lista, setLista] = useState([]);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, totalPendientes: 0, totalRespondidas: 0 });
    const [search, setSearch] = useState('');
    const [estado, setEstado] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [respondiendo, setRespondiendo] = useState(null);
    const [respuestaTexto, setRespuestaTexto] = useState('');
    const [enviando, setEnviando] = useState(false);

    const showToast = (type, text) => setToast({ type, text });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/preguntas', { params: { search, estado, page } });
            setLista(data.data ?? []);
            setMeta({
                current_page: data.current_page ?? 1,
                last_page: data.last_page ?? 1,
                total: data.total ?? 0,
                totalPendientes: data.totalPendientes ?? 0,
                totalRespondidas: data.totalRespondidas ?? 0,
            });
        } finally {
            setLoading(false);
        }
    }, [search, estado, page]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setPage(1); }, [search, estado]);

    useEffect(() => {
        const channel = echo.channel('admin.preguntas');
        channel.listen('.PreguntaCreada', () => { load(); showToast('success', 'Nueva pregunta de un cliente.'); });
        channel.listen('.PreguntaRespondida', () => load());
        return () => echo.leaveChannel('admin.preguntas');
    }, [load]);

    const abrirResponder = (pregunta) => {
        setRespondiendo(pregunta);
        setRespuestaTexto(pregunta.Respuesta ?? '');
    };

    const enviarRespuesta = async (e) => {
        e.preventDefault();
        setEnviando(true);
        try {
            const { data } = await api.post(`/admin/preguntas/${respondiendo.PreguntaId}/responder`, {
                respuesta: respuestaTexto,
            });
            if (data.success) {
                showToast('success', 'Respuesta enviada.');
                setRespondiendo(null);
                load();
            }
        } catch {
            showToast('error', 'No se pudo enviar la respuesta.');
        } finally {
            setEnviando(false);
        }
    };

    return (
        <AdminLayout title="Preguntas de clientes" icon="bi bi-question-circle-fill">
            {toast && <Toast msg={toast} onClose={() => setToast(null)} />}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <StatCard icon="bi-chat-left-text" label="Total preguntas" value={meta.total} color={C.primary} bg={C.primaryS} />
                <StatCard icon="bi-hourglass-split" label="Pendientes" value={meta.totalPendientes} color={C.amber} bg={C.amberS} />
                <StatCard icon="bi-check-circle" label="Respondidas" value={meta.totalRespondidas} color={C.green} bg={C.greenS} />
            </div>

            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 flex-1 min-w-[200px] max-w-sm"
                    style={{ border: `1px solid ${C.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <i className="bi bi-search text-sm" style={{ color: C.textMuted }} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por producto, cliente o pregunta…"
                        className="flex-1 border-none outline-none text-sm bg-transparent" style={{ color: C.text }} />
                </div>
                <div className="flex gap-2">
                    {['', 'Pendiente', 'Respondida'].map(op => (
                        <button key={op || 'todas'} onClick={() => setEstado(op)}
                            className="px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer border transition-colors"
                            style={{
                                background: estado === op ? C.primary : 'white',
                                color: estado === op ? 'white' : C.textMid,
                                border: `1px solid ${estado === op ? C.primary : C.border}`,
                            }}>
                            {op || 'Todas'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden" style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                                {['Producto', 'Cliente', 'Pregunta', 'Estado', 'Fecha', ''].map(h => (
                                    <th key={h} className="px-5 py-3.5 text-left whitespace-nowrap"
                                        style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: C.textMuted }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} className="py-14 text-center">
                                    <i className="bi bi-hourglass-split text-2xl block mb-2" style={{ color: C.primary }} />
                                    <span className="text-sm" style={{ color: C.textMuted }}>Cargando preguntas…</span>
                                </td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={6} className="py-16 text-center">
                                    <i className="bi bi-question-circle text-4xl block mb-2 opacity-20" style={{ color: C.textMuted }} />
                                    <p className="text-sm m-0" style={{ color: C.textMuted }}>No hay preguntas por aquí todavía.</p>
                                </td></tr>
                            ) : lista.map(p => (
                                <tr key={p.PreguntaId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td className="px-5 py-3.5 text-sm max-w-[180px] truncate" style={{ color: C.textMid }} title={p.ProductoNombre}>
                                        {p.ProductoNombre ?? '—'}
                                    </td>
                                    <td className="px-5 py-3.5 text-sm" style={{ color: C.textMid }}>{p.ClienteNombre}</td>
                                    <td className="px-5 py-3.5 text-sm max-w-[280px]" style={{ color: C.textMid }}>{p.Pregunta}</td>
                                    <td className="px-5 py-3.5">
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                                            style={{ background: p.Estado === 'Respondida' ? C.greenS : C.amberS, color: p.Estado === 'Respondida' ? C.green : C.amber }}>
                                            {p.Estado}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: C.textMuted }}>{shortDate(p.CreatedAt)}</td>
                                    <td className="px-5 py-3.5">
                                        <button onClick={() => abrirResponder(p)}
                                            className="h-8 px-3 rounded-lg flex items-center gap-1.5 border-none cursor-pointer text-xs font-bold whitespace-nowrap"
                                            style={{ background: C.primaryS, color: C.primary }}>
                                            <i className="bi bi-reply-fill" /> {p.Estado === 'Respondida' ? 'Ver / editar' : 'Responder'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {meta.last_page > 1 && (
                    <div className="flex items-center justify-between px-5 py-4" style={{ borderTop: `1px solid ${C.border}` }}>
                        <p className="text-xs m-0" style={{ color: C.textMuted }}>
                            Página {meta.current_page} de {meta.last_page} — {meta.total} preguntas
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

            {respondiendo && (
                <div className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4" style={{ backdropFilter: 'blur(4px)' }}>
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: `1px solid ${C.border}`, borderTop: `4px solid ${C.primary}` }}>
                            <div>
                                <h3 className="font-bold text-base m-0" style={{ color: C.text }}>Responder pregunta</h3>
                                <p className="text-xs m-0" style={{ color: C.textMuted }}>{respondiendo.ProductoNombre}</p>
                            </div>
                            <button onClick={() => setRespondiendo(null)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center border-none bg-transparent cursor-pointer text-lg hover:bg-[#f1f5f9]"
                                style={{ color: C.textMuted }}>×</button>
                        </div>

                        <form onSubmit={enviarRespuesta} className="px-6 py-5 space-y-4">
                            <div className="rounded-xl p-3" style={{ background: C.bg, border: `1px solid ${C.border}` }}>
                                <p className="text-xs font-bold uppercase tracking-wide m-0 mb-1" style={{ color: C.textMuted }}>
                                    {respondiendo.ClienteNombre} preguntó:
                                </p>
                                <p className="text-sm m-0" style={{ color: C.textMid }}>{respondiendo.Pregunta}</p>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold mb-1.5" style={{ color: C.textMid }}>Tu respuesta</label>
                                <textarea
                                    value={respuestaTexto}
                                    onChange={e => setRespuestaTexto(e.target.value)}
                                    required
                                    rows={4}
                                    placeholder="Escribe una respuesta clara para el cliente…"
                                    className="w-full px-3 py-2.5 border rounded-xl text-sm outline-none resize-none"
                                    style={{ borderColor: C.border, color: C.text }}
                                />
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button type="button" onClick={() => setRespondiendo(null)}
                                    className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white hover:bg-[#f1f5f9]"
                                    style={{ border: `1px solid ${C.border}`, color: C.textMuted }}>
                                    Cancelar
                                </button>
                                <button type="submit" disabled={enviando}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-bold cursor-pointer border-none flex items-center justify-center gap-2"
                                    style={{ background: enviando ? '#94a3b8' : `linear-gradient(135deg, ${C.primary}, ${C.primaryD})` }}>
                                    {enviando ? <><i className="bi bi-hourglass-split" /> Enviando…</> : <><i className="bi bi-send-fill" /> Enviar respuesta</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
