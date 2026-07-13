import { useCallback, useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

const TIPOS = ['Producto por llegar', 'Recibo pendiente', 'Mantenimiento', 'Otro'];
const COLORES = ['#fe8c24', '#FFB26B', '#FFD56B', '#A8DF8E', '#20d2ff', '#B8B8FF', '#E5B8F4', '#6C757D', '#F38181'];

function EventFormModal({ initialDate, onCancel, onSave }) {
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [tipoEvento, setTipoEvento] = useState('Otro');
    const [color, setColor] = useState(COLORES[0]);
    const [saving, setSaving] = useState(false);

    const submit = async () => {
        if (!titulo.trim()) return;
        setSaving(true);
        try {
            await onSave({ titulo: titulo.trim(), descripcion: descripcion.trim(), tipo_evento: tipoEvento, color, fecha_inicio: initialDate });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" style={{ background: 'rgba(2,6,23,.62)', backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-md">
                <h3 className="text-lg font-black text-slate-800 mb-4">Nuevo evento — {initialDate}</h3>
                <div className="space-y-3">
                    <input autoFocus value={titulo} onChange={e => setTitulo(e.target.value)} placeholder="Título del evento" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-sky-400" />
                    <textarea value={descripcion} onChange={e => setDescripcion(e.target.value)} placeholder="Descripción (opcional)" className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-sky-400" rows={3} />
                    <select value={tipoEvento} onChange={e => setTipoEvento(e.target.value)} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-sky-400">
                        {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <div className="flex gap-2 flex-wrap">
                        {COLORES.map(c => (
                            <button key={c} type="button" onClick={() => setColor(c)} className="w-8 h-8 rounded-full border-2 cursor-pointer" style={{ background: c, borderColor: color === c ? '#0f172a' : '#fff', boxShadow: '0 0 4px rgba(0,0,0,.3)' }} />
                        ))}
                    </div>
                </div>
                <div className="flex gap-3 mt-6">
                    <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer">Cancelar</button>
                    <button onClick={submit} disabled={saving || !titulo.trim()} className="flex-1 px-4 py-2.5 rounded-xl border-none text-white font-semibold cursor-pointer disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#38bdf8,#0284c7)' }}>
                        {saving ? 'Guardando...' : 'Guardar evento'}
                    </button>
                </div>
            </div>
        </div>
    );
}

function EventDetailModal({ event, onClose, onToggleTachado, onDelete }) {
    const { descripcion, tipo_evento, tachado } = event.extendedProps;
    const [busy, setBusy] = useState(false);

    const run = async (action) => {
        setBusy(true);
        try { await action(); } finally { setBusy(false); }
    };

    return (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" style={{ background: 'rgba(2,6,23,.62)', backdropFilter: 'blur(4px)' }}>
            <div className="bg-white rounded-2xl shadow-2xl p-7 w-full max-w-md">
                <h3 className={`text-lg font-black text-slate-800 mb-2 ${tachado ? 'line-through opacity-60' : ''}`}>{event.title}</h3>
                <p className="text-sm text-slate-500 mb-1"><strong>Tipo:</strong> {tipo_evento}</p>
                <p className="text-sm text-slate-500 mb-1"><strong>Fecha:</strong> {event.start?.toLocaleDateString('es-PE')}</p>
                {descripcion && <p className="text-sm text-slate-600 mt-3">{descripcion}</p>}

                <div className="flex gap-3 mt-6">
                    <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer">Cerrar</button>
                    <button disabled={busy} onClick={() => run(onToggleTachado)} className="flex-1 px-4 py-2.5 rounded-xl border-none text-white font-semibold cursor-pointer disabled:opacity-50" style={{ background: tachado ? '#16a34a' : '#64748b' }}>
                        {tachado ? 'Destachar' : 'Tachar'}
                    </button>
                    <button disabled={busy} onClick={() => run(onDelete)} className="px-4 py-2.5 rounded-xl border-none bg-red-50 text-red-600 font-semibold cursor-pointer disabled:opacity-50">
                        <i className="bi bi-trash" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Calendario() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [creating, setCreating] = useState(null);
    const [selected, setSelected] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/calendario');
            setEvents(data ?? []);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);
    useEffect(() => {
        if (!toast) return;
        const id = setTimeout(() => setToast(null), 3000);
        return () => clearTimeout(id);
    }, [toast]);

    const handleDateClick = (info) => setCreating(info.dateStr);

    const handleCreate = async (payload) => {
        try {
            await api.post('/admin/calendario', payload);
            setToast({ type: 'success', text: 'Evento registrado correctamente.' });
            setCreating(null);
            await load();
        } catch (e) {
            setToast({ type: 'error', text: e.response?.data?.message || 'No se pudo guardar el evento.' });
        }
    };

    const handleEventClick = (info) => setSelected(info.event);

    const handleToggleTachado = async () => {
        try {
            await api.patch(`/admin/calendario/${selected.id}/tachar`);
            setToast({ type: 'success', text: 'Evento actualizado.' });
            setSelected(null);
            await load();
        } catch (e) {
            setToast({ type: 'error', text: e.response?.data?.message || 'No se pudo actualizar el evento.' });
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/admin/calendario/${selected.id}`);
            setToast({ type: 'success', text: 'Evento eliminado.' });
            setSelected(null);
            await load();
        } catch (e) {
            setToast({ type: 'error', text: e.response?.data?.message || 'No se pudo eliminar el evento.' });
        }
    };

    const handleEventDrop = async (info) => {
        try {
            await api.patch(`/admin/calendario/${info.event.id}`, {
                fecha_inicio: info.event.startStr,
                fecha_fin: info.event.endStr || null,
            });
            setToast({ type: 'success', text: 'Evento reprogramado.' });
        } catch (e) {
            info.revert();
            setToast({ type: 'error', text: e.response?.data?.message || 'No se pudo reprogramar el evento.' });
        }
    };

    return (
        <AdminLayout title="Calendario" icon="bi bi-calendar-event">
            {toast && <div className={`fixed top-5 right-5 z-[9999] px-5 py-3 rounded-xl text-white shadow-xl text-sm font-semibold ${toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'}`}>{toast.text}</div>}
            {creating && <EventFormModal initialDate={creating} onCancel={() => setCreating(null)} onSave={handleCreate} />}
            {selected && (
                <EventDetailModal
                    event={selected}
                    onClose={() => setSelected(null)}
                    onToggleTachado={handleToggleTachado}
                    onDelete={handleDelete}
                />
            )}

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4">
                {loading ? (
                    <div className="py-16 text-center text-slate-400"><i className="bi bi-arrow-repeat animate-spin text-2xl block mb-2" />Cargando...</div>
                ) : (
                    <FullCalendar
                        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                        initialView="dayGridMonth"
                        locale="es"
                        height="auto"
                        selectable
                        editable
                        dayMaxEvents={3}
                        headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
                        buttonText={{ today: 'Hoy', month: 'Mes', week: 'Semana', day: 'Día' }}
                        events={events}
                        eventClassNames={arg => arg.event.extendedProps.tachado ? ['line-through', 'opacity-60'] : []}
                        dateClick={handleDateClick}
                        eventClick={handleEventClick}
                        eventDrop={handleEventDrop}
                        eventResize={handleEventDrop}
                    />
                )}
            </div>
        </AdminLayout>
    );
}
