import { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../Layout/AdminLayout";
import api from "../../../Services/api";

const emptyForm = {
    TrabajadorId: "",
    Fecha: new Date().toISOString().slice(0, 10),
    HoraEntrada: "",
    HoraSalida: "",
    Estado: "Presente",
    Observaciones: "",
};

const estados = ["Presente", "Ausente", "Tardanza", "Permiso", "Vacaciones"];
const fmtTime = (value) => (value ? value.slice(0, 5) : "-");
const fmtDate = (value) =>
    value ? new Date(`${value}T00:00:00`).toLocaleDateString("es-PE") : "-";

function Toast({ msg, onClose }) {
    useEffect(() => {
        if (!msg) return undefined;
        const t = setTimeout(onClose, 3200);
        return () => clearTimeout(t);
    }, [msg, onClose]);

    if (!msg) return null;
    const ok = msg.type === "success";
    return (
        <div
            className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium"
            style={{ background: ok ? "#10b981" : "#ef4444" }}
        >
            <i
                className={`bi ${ok ? "bi-check-circle-fill" : "bi-exclamation-circle-fill"} text-base`}
            />
            <span>{msg.text}</span>
            <button
                onClick={onClose}
                className="ml-2 bg-transparent border-none text-white cursor-pointer text-lg leading-none"
            >
                ×
            </button>
        </div>
    );
}

export default function AttendanceControl() {
    const [rows, setRows] = useState([]);
    const [trabajadores, setTrabajadores] = useState([]);
    const [filters, setFilters] = useState({
        fecha: new Date().toISOString().slice(0, 10),
        estado: "",
        search: "",
    });
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/admin/asistencias", {
                params: filters,
            });
            setRows(data.data || []);
        } catch (e) {
            setNotice({
                type: "error",
                text:
                    e.response?.data?.message ||
                    "No se pudo cargar el control de asistencias.",
            });
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        load();
    }, [load]);
    useEffect(() => {
        api.get("/admin/asistencias/trabajadores")
            .then((r) => setTrabajadores(r.data || []))
            .catch(() => setTrabajadores([]));
    }, []);

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
    };

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                HoraEntrada: form.HoraEntrada || null,
                HoraSalida: form.HoraSalida || null,
                Observaciones: form.Observaciones || null,
            };
            const res = editingId
                ? await api.put(`/admin/asistencias/${editingId}`, payload)
                : await api.post("/admin/asistencias", payload);

            setNotice({ type: "success", text: res.data.message });
            resetForm();
            await load();
        } catch (e) {
            setNotice({
                type: "error",
                text:
                    e.response?.data?.message ||
                    "No se pudo guardar la asistencia.",
            });
        } finally {
            setSaving(false);
        }
    };

    const edit = (row) => {
        setEditingId(row.AsistenciaId);
        setForm({
            TrabajadorId: String(row.TrabajadorId),
            Fecha: row.Fecha,
            HoraEntrada: row.HoraEntrada ? row.HoraEntrada.slice(0, 5) : "",
            HoraSalida: row.HoraSalida ? row.HoraSalida.slice(0, 5) : "",
            Estado: row.Estado,
            Observaciones: row.Observaciones || "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const remove = async (row) => {
        if (!confirm(`¿Eliminar asistencia de ${row.Nombre} ${row.Apellido}?`))
            return;
        try {
            const res = await api.delete(
                `/admin/asistencias/${row.AsistenciaId}`,
            );
            setNotice({ type: "success", text: res.data.message });
            await load();
        } catch (e) {
            setNotice({
                type: "error",
                text:
                    e.response?.data?.message ||
                    "No se pudo eliminar la asistencia.",
            });
        }
    };

    const field =
        "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#fe5611]";

    return (
        <AdminLayout
            title="Control de asistencias"
            icon="bi bi-calendar-check-fill"
        >
            <Toast msg={notice} onClose={() => setNotice(null)} />

            <div className="space-y-6">
                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <div className="flex items-center justify-between gap-4 mb-5">
                        <div>
                            <h3 className="m-0 text-xl font-black text-slate-900">
                                {editingId
                                    ? "Editar asistencia"
                                    : "Registrar asistencia"}
                            </h3>
                            <p className="m-0 mt-1 text-sm text-slate-500">
                                Controla la asistencia diaria de los
                                trabajadores.
                            </p>
                        </div>
                        {editingId && (
                            <button
                                onClick={resetForm}
                                type="button"
                                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 font-semibold cursor-pointer"
                            >
                                Cancelar edición
                            </button>
                        )}
                    </div>

                    <form
                        onSubmit={save}
                        className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4"
                    >
                        <select
                            required
                            value={form.TrabajadorId}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    TrabajadorId: e.target.value,
                                })
                            }
                            className={`${field} xl:col-span-2`}
                        >
                            <option value="">Trabajador</option>
                            {trabajadores.map((t) => (
                                <option
                                    key={t.TrabajadorId}
                                    value={t.TrabajadorId}
                                >
                                    {t.Nombre} {t.Apellido}
                                    {t.Cargo ? ` - ${t.Cargo}` : ""}
                                </option>
                            ))}
                        </select>
                        <input
                            required
                            type="date"
                            value={form.Fecha}
                            onChange={(e) =>
                                setForm({ ...form, Fecha: e.target.value })
                            }
                            className={field}
                        />
                        <input
                            type="time"
                            value={form.HoraEntrada}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    HoraEntrada: e.target.value,
                                })
                            }
                            className={field}
                        />
                        <input
                            type="time"
                            value={form.HoraSalida}
                            onChange={(e) =>
                                setForm({ ...form, HoraSalida: e.target.value })
                            }
                            className={field}
                        />
                        <select
                            required
                            value={form.Estado}
                            onChange={(e) =>
                                setForm({ ...form, Estado: e.target.value })
                            }
                            className={field}
                        >
                            {estados.map((e) => (
                                <option key={e} value={e}>
                                    {e}
                                </option>
                            ))}
                        </select>
                        <textarea
                            value={form.Observaciones}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    Observaciones: e.target.value,
                                })
                            }
                            placeholder="Observaciones"
                            className={`${field} md:col-span-2 xl:col-span-5 min-h-[48px]`}
                        />
                        <button
                            disabled={saving}
                            className="rounded-xl border-none text-white font-bold px-5 py-3 cursor-pointer disabled:opacity-60"
                            style={{
                                background:
                                    "linear-gradient(135deg,#38bdf8,#0284c7)",
                            }}
                        >
                            <i className="bi bi-save mr-2" />{" "}
                            {editingId ? "Actualizar" : "Guardar"}
                        </button>
                    </form>
                </section>

                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <input
                            type="date"
                            value={filters.fecha}
                            onChange={(e) =>
                                setFilters({
                                    ...filters,
                                    fecha: e.target.value,
                                })
                            }
                            className={field}
                        />
                        <select
                            value={filters.estado}
                            onChange={(e) =>
                                setFilters({
                                    ...filters,
                                    estado: e.target.value,
                                })
                            }
                            className={field}
                        >
                            <option value="">Todos los estados</option>
                            {estados.map((e) => (
                                <option key={e} value={e}>
                                    {e}
                                </option>
                            ))}
                        </select>
                        <input
                            value={filters.search}
                            onChange={(e) =>
                                setFilters({
                                    ...filters,
                                    search: e.target.value,
                                })
                            }
                            placeholder="Buscar trabajador o cargo"
                            className={`${field} md:col-span-2`}
                        />
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-slate-500">
                                <tr>
                                    {[
                                        "Trabajador",
                                        "Cargo",
                                        "Fecha",
                                        "Entrada",
                                        "Salida",
                                        "Estado",
                                        "Acciones",
                                    ].map((h) => (
                                        <th
                                            key={h}
                                            className="text-left px-5 py-3 font-bold"
                                        >
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-5 py-10 text-center text-slate-400"
                                        >
                                            Cargando registros...
                                        </td>
                                    </tr>
                                ) : rows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={7}
                                            className="px-5 py-10 text-center text-slate-400"
                                        >
                                            No hay asistencias para mostrar.
                                        </td>
                                    </tr>
                                ) : (
                                    rows.map((row) => (
                                        <tr
                                            key={row.AsistenciaId}
                                            className="border-t border-slate-100"
                                        >
                                            <td className="px-5 py-4 font-semibold text-slate-800">
                                                {row.Nombre} {row.Apellido}
                                            </td>
                                            <td className="px-5 py-4 text-slate-500">
                                                {row.Cargo || "-"}
                                            </td>
                                            <td className="px-5 py-4">
                                                {fmtDate(row.Fecha)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {fmtTime(row.HoraEntrada)}
                                            </td>
                                            <td className="px-5 py-4">
                                                {fmtTime(row.HoraSalida)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span className="inline-flex px-3 py-1 rounded-full bg-orange-50 text-[#fe5611] font-bold text-xs">
                                                    {row.Estado}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() =>
                                                            edit(row)
                                                        }
                                                        className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 cursor-pointer"
                                                        title="Editar"
                                                    >
                                                        <i className="bi bi-pencil" />
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            remove(row)
                                                        }
                                                        className="w-9 h-9 rounded-lg border border-red-100 bg-red-50 text-red-500 cursor-pointer"
                                                        title="Eliminar"
                                                    >
                                                        <i className="bi bi-trash" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
