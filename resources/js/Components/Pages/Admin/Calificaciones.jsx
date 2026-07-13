import { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';
import echo from '../../../echo';

const C = {
    primary:   '#4CB8EF',
    primaryD:  '#1a9fd4',
    primaryS:  'rgba(76,184,239,0.10)',
    amber:     '#f59e0b',
    amberS:    'rgba(245,158,11,0.10)',
    red:       '#ef4444',
    redS:      'rgba(239,68,68,0.08)',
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
            style={{ background: ok ? '#22c55e' : C.red, minWidth: 260 }}>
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
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3" style={{ background: C.redS }}>
                        <i className="bi bi-exclamation-triangle-fill text-2xl" style={{ color: C.red }} />
                    </div>
                    <h3 className="font-bold text-base mb-1" style={{ color: C.text }}>{msg.title}</h3>
                    <p className="text-sm" style={{ color: C.textMuted }}>{msg.text}</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white hover:bg-[#f1f5f9]"
                        style={{ border: `1px solid ${C.border}`, color: C.textMuted }}>Cancelar</button>
                    <button onClick={onConfirm}
                        className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer border-none"
                        style={{ background: C.red }}>Eliminar</button>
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

function Estrellas({ n }) {
    return (
        <span style={{ color: '#FFD700', letterSpacing: '1px' }}>
            {'★'.repeat(n)}{'☆'.repeat(5 - n)}
        </span>
    );
}

const shortDate = value => value ? new Date(value).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

export default function Calificaciones() {
    const [lista, setLista] = useState([]);
    const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0, promedioGeneral: 0, totalCalificaciones: 0 });
    const [search, setSearch] = useState('');
    const [estrellas, setEstrellas] = useState('');
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [confirm, setConfirm] = useState(null);

    const showToast = (type, text) => setToast({ type, text });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/calificaciones', { params: { search, estrellas, page } });
            setLista(data.data ?? []);
            setMeta({
                current_page: data.current_page ?? 1,
                last_page: data.last_page ?? 1,
                total: data.total ?? 0,
                promedioGeneral: data.promedioGeneral ?? 0,
                totalCalificaciones: data.totalCalificaciones ?? 0,
            });
        } finally {
            setLoading(false);
        }
    }, [search, estrellas, page]);

    useEffect(() => { load(); }, [load]);
    useEffect(() => { setPage(1); }, [search, estrellas]);

    useEffect(() => {
        const channel = echo.channel('admin.calificaciones');
        channel.listen('.CalificacionCreada', () => { load(); showToast('success', 'Nueva calificación de un cliente.'); });
        return () => echo.leaveChannel('admin.calificaciones');
    }, [load]);

    const handleDelete = (c) => {
        setConfirm({
            title: '¿Eliminar esta calificación?',
            text: `De ${c.ClienteNombre} sobre "${c.ProductoNombre ?? 'producto'}".`,
            onConfirm: async () => {
                setConfirm(null);
                const { data } = await api.delete(`/admin/calificaciones/${c.CalificacionId}`);
                if (data.success) { showToast('success', 'Calificación eliminada.'); load(); }
            },
        });
    };

    return (
        <AdminLayout title="Calificaciones" icon="bi bi-star-fill">
            {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
            {confirm && <Confirm msg={confirm} onConfirm={confirm.onConfirm} onCancel={() => setConfirm(null)} />}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                <StatCard icon="bi-star-fill" label="Promedio general" value={`${meta.promedioGeneral} / 5`} color={C.amber} bg={C.amberS} />
                <StatCard icon="bi-chat-square-heart" label="Total calificaciones" value={meta.totalCalificaciones} color={C.primary} bg={C.primaryS} />
            </div>

            <div className="flex items-center justify-between gap-3 mb-5 flex-wrap">
                <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-2.5 flex-1 min-w-[200px] max-w-sm"
                    style={{ border: `1px solid ${C.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <i className="bi bi-search text-sm" style={{ color: C.textMuted }} />
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por producto, cliente o comentario…"
                        className="flex-1 border-none outline-none text-sm bg-transparent" style={{ color: C.text }} />
                </div>
                <div className="flex gap-2">
                    {['', '5', '4', '3', '2', '1'].map(op => (
                        <button key={op || 'todas'} onClick={() => setEstrellas(op)}
                            className="px-3 py-2 rounded-xl text-sm font-semibold cursor-pointer border transition-colors"
                            style={{
                                background: estrellas === op ? C.primary : 'white',
                                color: estrellas === op ? 'white' : C.textMid,
                                border: `1px solid ${estrellas === op ? C.primary : C.border}`,
                            }}>
                            {op || 'Todas'}{op && ' ★'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden" style={{ border: `1px solid ${C.border}`, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                <div className="overflow-x-auto">
                    <table className="w-full" style={{ borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                        <thead>
                            <tr style={{ background: C.bg, borderBottom: `2px solid ${C.border}` }}>
                                {['Producto', 'Cliente', 'Estrellas', 'Comentario', 'Fecha', ''].map(h => (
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
                                    <span className="text-sm" style={{ color: C.textMuted }}>Cargando calificaciones…</span>
                                </td></tr>
                            ) : lista.length === 0 ? (
                                <tr><td colSpan={6} className="py-16 text-center">
                                    <i className="bi bi-star text-4xl block mb-2 opacity-20" style={{ color: C.textMuted }} />
                                    <p className="text-sm m-0" style={{ color: C.textMuted }}>Todavía no hay calificaciones.</p>
                                </td></tr>
                            ) : lista.map(c => (
                                <tr key={c.CalificacionId} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td className="px-5 py-3.5 text-sm max-w-[180px] truncate" style={{ color: C.textMid }} title={c.ProductoNombre}>
                                        {c.ProductoNombre ?? '—'}
                                    </td>
                                    <td className="px-5 py-3.5 text-sm" style={{ color: C.textMid }}>{c.ClienteNombre}</td>
                                    <td className="px-5 py-3.5"><Estrellas n={c.Estrellas} /></td>
                                    <td className="px-5 py-3.5 text-sm max-w-[260px]" style={{ color: C.textMid }}>{c.Comentario || '—'}</td>
                                    <td className="px-5 py-3.5 text-xs whitespace-nowrap" style={{ color: C.textMuted }}>{shortDate(c.CreatedAt)}</td>
                                    <td className="px-5 py-3.5">
                                        <button onClick={() => handleDelete(c)} title="Eliminar"
                                            className="w-8 h-8 rounded-lg flex items-center justify-center border-none cursor-pointer"
                                            style={{ background: C.redS, color: C.red }}>
                                            <i className="bi bi-trash3 text-sm" />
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
        </AdminLayout>
    );
}
