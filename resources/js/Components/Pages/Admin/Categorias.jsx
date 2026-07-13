import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../Layout/AdminLayout";
import api from "../../../Services/api";

function Toast({ msg, type, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 3500);
        return () => clearTimeout(t);
    }, [onClose]);
    const colors = {
        success: "bg-emerald-500",
        error: "bg-red-500",
        info: "bg-blue-500",
    };
    return (
        <div
            className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium ${colors[type] ?? "bg-slate-700"}`}
        >
            <i
                className={`bi ${type === "success" ? "bi-check-circle-fill" : type === "error" ? "bi-x-circle-fill" : "bi-info-circle-fill"} text-base`}
            />
            {msg}
            <button
                onClick={onClose}
                className="ml-2 opacity-75 hover:opacity-100 bg-transparent border-none text-white cursor-pointer text-lg leading-none"
            >
                &times;
            </button>
        </div>
    );
}

function Confirm({
    msg,
    onOk,
    onCancel,
    okLabel = "Confirmar",
    okColor = "bg-red-500 hover:bg-red-600",
}) {
    return (
        <div
            className="fixed inset-0 z-[9998] flex items-center justify-center"
            style={{
                background: "rgba(0,0,0,0.55)",
                backdropFilter: "blur(3px)",
            }}
        >
            <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
                <i className="bi bi-exclamation-triangle-fill text-amber-400 text-4xl mb-3 block" />
                <p className="text-slate-700 text-base font-medium mb-6">
                    {msg}
                </p>
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors text-sm border-none cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onOk}
                        className={`px-5 py-2 rounded-lg text-white font-medium transition-colors text-sm border-none cursor-pointer ${okColor}`}
                    >
                        {okLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

const EMPTY = { Nombre: "", Descripcion: "" };

export default function Categorias() {
    const [lista, setLista] = useState([]);
    const [meta, setMeta] = useState({
        total: 0,
        current_page: 1,
        last_page: 1,
    });
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [form, setForm] = useState(EMPTY);
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState(null);
    const [confirm, setConfirm] = useState(null);

    const showToast = (msg, type = "success") => setToast({ msg, type });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/admin/categorias", {
                params: { search, page },
            });
            setLista(data.data);
            setMeta({
                total: data.total,
                current_page: data.current_page,
                last_page: data.last_page,
            });
        } catch {
            showToast("Error al cargar categorías", "error");
        } finally {
            setLoading(false);
        }
    }, [search, page]);

    useEffect(() => {
        load();
    }, [load]);

    useEffect(() => {
        if (search !== "") setPage(1);
    }, [search]);

    const openCreate = () => {
        setForm(EMPTY);
        setEditId(null);
        setModal(true);
    };
    const openEdit = (cat) => {
        setForm({
            Nombre: cat.Nombre ?? "",
            Descripcion: cat.Descripcion ?? "",
        });
        setEditId(cat.CategoriaId);
        setModal(true);
    };
    const closeModal = () => {
        setModal(false);
        setEditId(null);
        setForm(EMPTY);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.Nombre.trim())
            return showToast("El nombre es obligatorio", "error");
        setSaving(true);
        try {
            if (editId) {
                await api.put(`/admin/categorias/${editId}`, form);
                showToast("Categoría actualizada");
            } else {
                await api.post("/admin/categorias", form);
                showToast("Categoría creada");
            }
            closeModal();
            load();
        } catch {
            showToast("Error al guardar", "error");
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = (cat) => {
        const accion = cat.Estado === "Activo" ? "inactivar" : "activar";
        setConfirm({
            msg: `¿Desea ${accion} la categoría "${cat.Nombre}"?`,
            okLabel: accion.charAt(0).toUpperCase() + accion.slice(1),
            okColor:
                cat.Estado === "Activo"
                    ? "bg-amber-500 hover:bg-amber-600"
                    : "bg-emerald-500 hover:bg-emerald-600",
            onOk: async () => {
                setConfirm(null);
                try {
                    await api.patch(
                        `/admin/categorias/${cat.CategoriaId}/estado`,
                    );
                    showToast(
                        `Categoría ${accion === "inactivar" ? "inactivada" : "activada"}`,
                    );
                    load();
                } catch {
                    showToast("Error al cambiar estado", "error");
                }
            },
        });
    };

    const f = (n) => setForm((p) => ({ ...p, ...n }));

    return (
        <AdminLayout title="Categorías" icon="bi bi-tags-fill">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex-1 max-w-sm">
                    <i className="bi bi-search text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar categoría…"
                        className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400"
                    />
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md transition-all hover:brightness-110 active:scale-95 border-none cursor-pointer"
                    style={{
                        background: "linear-gradient(135deg,#38bdf8,#0284c7)",
                    }}
                >
                    <i className="bi bi-plus-lg" /> Nueva Categoría
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr
                            className="text-left border-b border-slate-100"
                            style={{
                                background:
                                    "linear-gradient(135deg,#fff7f4,#fff)",
                            }}
                        >
                            <th className="px-5 py-3.5 font-semibold text-slate-600">
                                #
                            </th>
                            <th className="px-5 py-3.5 font-semibold text-slate-600">
                                Nombre
                            </th>
                            <th className="px-5 py-3.5 font-semibold text-slate-600">
                                Descripción
                            </th>
                            <th className="px-5 py-3.5 font-semibold text-slate-600">
                                Estado
                            </th>
                            <th className="px-5 py-3.5 font-semibold text-slate-600 text-right">
                                Acciones
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="text-center py-16 text-slate-400"
                                >
                                    <i className="bi bi-arrow-repeat animate-spin text-2xl block mb-2" />
                                    Cargando…
                                </td>
                            </tr>
                        ) : lista.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="text-center py-16 text-slate-400"
                                >
                                    <i className="bi bi-tags text-4xl block mb-2 opacity-30" />
                                    No hay categorías registradas
                                </td>
                            </tr>
                        ) : (
                            lista.map((cat, i) => (
                                <tr
                                    key={cat.CategoriaId}
                                    className={`border-b border-slate-50 transition-colors hover:bg-orange-50/30 ${cat.Estado === "Inactivo" ? "opacity-60" : ""}`}
                                >
                                    <td className="px-5 py-3 text-slate-400 text-xs">
                                        {(meta.current_page - 1) * 10 + i + 1}
                                    </td>
                                    <td className="px-5 py-3 font-medium text-slate-800">
                                        {cat.Nombre}
                                    </td>
                                    <td className="px-5 py-3 text-slate-500 max-w-xs truncate">
                                        {cat.Descripcion || "—"}
                                    </td>
                                    <td className="px-5 py-3">
                                        <span
                                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cat.Estado === "Activo" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-100 text-slate-500 border border-slate-200"}`}
                                        >
                                            <span
                                                className={`w-1.5 h-1.5 rounded-full ${cat.Estado === "Activo" ? "bg-emerald-500" : "bg-slate-400"}`}
                                            />
                                            {cat.Estado}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3">
                                        <div className="flex items-center justify-end gap-2">
                                            {cat.Estado === "Activo" && (
                                                <button
                                                    onClick={() =>
                                                        openEdit(cat)
                                                    }
                                                    title="Editar"
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border-none cursor-pointer transition-colors"
                                                >
                                                    <i className="bi bi-pencil-square text-sm" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() =>
                                                    handleToggle(cat)
                                                }
                                                title={
                                                    cat.Estado === "Activo"
                                                        ? "Inactivar"
                                                        : "Activar"
                                                }
                                                className={`w-8 h-8 flex items-center justify-center rounded-lg border-none cursor-pointer transition-colors ${cat.Estado === "Activo" ? "bg-amber-50 text-amber-600 hover:bg-amber-100" : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"}`}
                                            >
                                                <i
                                                    className={`bi ${cat.Estado === "Activo" ? "bi-lock-fill" : "bi-unlock-fill"} text-sm`}
                                                />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {meta.last_page > 1 && (
                <div className="flex items-center justify-between mt-4 text-sm text-slate-500">
                    <span>
                        Página {meta.current_page} de {meta.last_page} ·{" "}
                        {meta.total} registros
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage((p) => p - 1)}
                            disabled={meta.current_page === 1}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors text-xs"
                        >
                            <i className="bi bi-chevron-left" /> Anterior
                        </button>
                        <button
                            onClick={() => setPage((p) => p + 1)}
                            disabled={meta.current_page === meta.last_page}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors text-xs"
                        >
                            Siguiente <i className="bi bi-chevron-right" />
                        </button>
                    </div>
                </div>
            )}

            {/* Modal */}
            {modal && (
                <div
                    className="fixed inset-0 z-[9990] flex items-center justify-center"
                    style={{
                        background: "rgba(0,0,0,0.55)",
                        backdropFilter: "blur(3px)",
                    }}
                >
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                        {/* Modal header */}
                        <div
                            className="flex items-center justify-between px-6 py-4 border-b border-slate-100"
                            style={{
                                background:
                                    "linear-gradient(135deg,#fff7f4,#fff)",
                            }}
                        >
                            <h3 className="font-bold text-slate-800 flex items-center gap-2 m-0 text-base">
                                <i className="bi bi-tags-fill text-[#4CB8EF]" />
                                {editId
                                    ? "Editar Categoría"
                                    : "Nueva Categoría"}
                            </h3>
                            <button
                                onClick={closeModal}
                                className="text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer text-xl leading-none"
                            >
                                &times;
                            </button>
                        </div>

                        {/* Modal body */}
                        <form
                            onSubmit={handleSave}
                            className="p-6 flex flex-col gap-4"
                        >
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                                    Nombre{" "}
                                    <span className="text-red-400">*</span>
                                </label>
                                <input
                                    value={form.Nombre}
                                    onChange={(e) =>
                                        f({ Nombre: e.target.value })
                                    }
                                    maxLength={50}
                                    placeholder="Ej: Guitarras"
                                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#4CB8EF] focus:ring-2 focus:ring-sky-100 transition-all"
                                    required
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                                    Descripción
                                </label>
                                <textarea
                                    value={form.Descripcion}
                                    onChange={(e) =>
                                        f({ Descripcion: e.target.value })
                                    }
                                    maxLength={150}
                                    rows={3}
                                    placeholder="Ej: Instrumentos de cuerda y accesorios"
                                    className="border border-slate-200 rounded-xl px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-[#4CB8EF] focus:ring-2 focus:ring-sky-100 transition-all resize-none"
                                />
                                <span className="text-xs text-slate-400 text-right">
                                    {form.Descripcion.length}/150
                                </span>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border-none flex items-center justify-center gap-2"
                                    style={{
                                        background:
                                            "linear-gradient(135deg,#4CB8EF,#d94000)",
                                    }}
                                >
                                    {saving ? (
                                        <>
                                            <i className="bi bi-arrow-repeat animate-spin" />{" "}
                                            Guardando…
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-save" /> Guardar
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {confirm && (
                <Confirm {...confirm} onCancel={() => setConfirm(null)} />
            )}
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        </AdminLayout>
    );
}
