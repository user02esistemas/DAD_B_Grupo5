import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../Layout/AdminLayout";
import api from "../../../Services/api";

function Toast({ msg, type, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 3500);
        return () => clearTimeout(t);
    }, [onClose]);
    const col = {
        success: "bg-emerald-500",
        error: "bg-red-500",
        info: "bg-blue-500",
    };
    return (
        <div
            className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium ${col[type] ?? "bg-slate-700"}`}
        >
            <i
                className={`bi ${type === "success" ? "bi-check-circle-fill" : "bi-x-circle-fill"} text-base`}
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
    sub,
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
                <p className="text-slate-700 text-base font-medium mb-1">
                    {msg}
                </p>
                {sub && <p className="text-slate-400 text-xs mb-5">{sub}</p>}
                <div className="flex gap-3 justify-center">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm border-none cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onOk}
                        className={`px-5 py-2 rounded-lg text-white font-medium text-sm border-none cursor-pointer ${okColor}`}
                    >
                        {okLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}

function SunatBadge({ estado }) {
    const map = {
        Aceptado: {
            cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
            dot: "bg-emerald-500",
        },
        ANULADO: {
            cls: "bg-red-50 text-red-600 border-red-200",
            dot: "bg-red-500",
        },
        Pendiente: {
            cls: "bg-amber-50 text-amber-700 border-amber-200",
            dot: "bg-amber-400",
        },
    };
    const s = map[estado] ?? map["Pendiente"];
    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${s.cls}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {estado}
        </span>
    );
}

function DetalleModal({ compraId, onClose }) {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get(`/admin/compras/${compraId}`)
            .then((r) => setData(r.data))
            .catch(() => {});
    }, [compraId]);

    return (
        <div
            className="fixed inset-0 z-[9990] flex items-center justify-center"
            style={{
                background: "rgba(0,0,0,0.55)",
                backdropFilter: "blur(3px)",
            }}
        >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden max-h-[90vh] flex flex-col">
                <div
                    className="flex items-center justify-between px-6 py-4 border-b border-slate-100 flex-shrink-0"
                    style={{
                        background: "linear-gradient(135deg,#fff7f4,#fff)",
                    }}
                >
                    <h3 className="font-bold text-slate-800 flex items-center gap-2 m-0 text-base">
                        <i className="bi bi-basket3 text-[#fe5611]" />
                        {data
                            ? `Compra #${data.compra.CompraId} — ${data.compra.Serie}-${data.compra.Numero}`
                            : "Cargando…"}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer text-xl"
                    >
                        &times;
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    {!data ? (
                        <div className="text-center py-10 text-slate-400">
                            <i className="bi bi-arrow-repeat animate-spin text-2xl block mb-2" />
                            Cargando…
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Proveedor
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.compra.Proveedor || "—"}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Fecha
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.compra.Fecha?.slice(0, 10)}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Comprobante
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.compra.TipoComprobanteNombre}{" "}
                                        {data.compra.Serie}-{data.compra.Numero}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Método Pago
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.compra.MetodoPago}
                                    </span>
                                </div>
                                {data.compra.NumeroFacturaProveedor && (
                                    <div>
                                        <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                            N° Factura Proveedor
                                        </span>
                                        <span className="font-medium text-slate-800">
                                            {data.compra.NumeroFacturaProveedor}
                                        </span>
                                    </div>
                                )}
                            </div>
                            <table className="w-full text-sm mb-4">
                                <thead>
                                    <tr className="border-b border-slate-100 text-left">
                                        <th className="pb-2 text-slate-500 font-semibold">
                                            Producto
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-right">
                                            Cant.
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-right">
                                            P. Unit.
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-right">
                                            Subtotal
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.items.map((it) => (
                                        <tr
                                            key={it.DetalleCompraId}
                                            className="border-b border-slate-50"
                                        >
                                            <td className="py-2 text-slate-700">
                                                {it.Producto}
                                            </td>
                                            <td className="py-2 text-right text-slate-600">
                                                {it.Cantidad}
                                            </td>
                                            <td className="py-2 text-right text-slate-600">
                                                S/{" "}
                                                {parseFloat(
                                                    it.PrecioUnitario,
                                                ).toFixed(2)}
                                            </td>
                                            <td className="py-2 text-right font-semibold text-slate-800">
                                                S/{" "}
                                                {parseFloat(
                                                    it.Subtotal,
                                                ).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="flex flex-col items-end gap-1 text-sm">
                                <div className="text-slate-500">
                                    Subtotal:{" "}
                                    <span className="font-semibold text-slate-700">
                                        S/{" "}
                                        {parseFloat(
                                            data.compra.Subtotal ?? 0,
                                        ).toFixed(2)}
                                    </span>
                                </div>
                                <div className="text-slate-500">
                                    IGV (18%):{" "}
                                    <span className="font-semibold text-slate-700">
                                        S/{" "}
                                        {parseFloat(
                                            data.compra.Igv ?? 0,
                                        ).toFixed(2)}
                                    </span>
                                </div>
                                <div className="text-base font-bold text-[#fe5611]">
                                    Total: S/{" "}
                                    {parseFloat(data.compra.MontoTotal).toFixed(
                                        2,
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Compras() {
    const navigate = useNavigate();
    const [lista, setLista] = useState([]);
    const [meta, setMeta] = useState({
        total: 0,
        current_page: 1,
        last_page: 1,
    });
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [detalle, setDetalle] = useState(null);
    const [confirm, setConfirm] = useState(null);
    const [toast, setToast] = useState(null);

    const showToast = (msg, type = "success") => setToast({ msg, type });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/admin/compras", {
                params: { search, page },
            });
            setLista(data.data);
            setMeta({
                total: data.total,
                current_page: data.current_page,
                last_page: data.last_page,
            });
        } catch {
            showToast("Error al cargar compras", "error");
        } finally {
            setLoading(false);
        }
    }, [search, page]);

    useEffect(() => {
        load();
    }, [load]);
    useEffect(() => {
        setPage(1);
    }, [search]);

    const handleAnular = (c) => {
        setConfirm({
            msg: `¿Anular la compra #${c.CompraId}?`,
            sub: "El stock agregado será descontado del inventario.",
            okLabel: "Sí, anular",
            onOk: async () => {
                setConfirm(null);
                try {
                    await api.patch(`/admin/compras/${c.CompraId}/anular`);
                    showToast("Compra anulada correctamente");
                    load();
                } catch {
                    showToast("Error al anular", "error");
                }
            },
        });
    };

    const handleAprobar = (c) => {
        setConfirm({
            msg: `¿Aprobar la compra #${c.CompraId}?`,
            sub: "El estado cambiará a Aceptado.",
            okLabel: "Sí, aprobar",
            okColor: "bg-emerald-500 hover:bg-emerald-600",
            onOk: async () => {
                setConfirm(null);
                try {
                    await api.patch(`/admin/compras/${c.CompraId}/aprobar`);
                    showToast("Compra aprobada");
                    load();
                } catch {
                    showToast("Error al aprobar", "error");
                }
            },
        });
    };

    return (
        <AdminLayout title="Compras" icon="bi bi-basket3">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex-1 max-w-sm">
                    <i className="bi bi-search text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por proveedor, ID, comprobante…"
                        className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400"
                    />
                </div>
                <button
                    onClick={() => navigate("/admin/compras/nueva")}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md hover:brightness-110 active:scale-95 border-none cursor-pointer"
                    style={{
                        background: "linear-gradient(135deg,#38bdf8,#0284c7)",
                    }}
                >
                    <i className="bi bi-plus-lg" /> Nueva Compra
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table className="w-full text-sm min-w-[950px]">
                    <thead>
                        <tr
                            className="text-left border-b border-slate-100"
                            style={{
                                background:
                                    "linear-gradient(135deg,#fff7f4,#fff)",
                            }}
                        >
                            {[
                                "#",
                                "Proveedor",
                                "Fecha",
                                "Comprobante",
                                "Método Pago",
                                "Total",
                                "SUNAT",
                                "Estado",
                                "Acciones",
                            ].map((h) => (
                                <th
                                    key={h}
                                    className="px-4 py-3.5 font-semibold text-slate-600 text-xs uppercase tracking-wide"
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
                                    colSpan={9}
                                    className="text-center py-16 text-slate-400"
                                >
                                    <i className="bi bi-arrow-repeat animate-spin text-2xl block mb-2" />
                                    Cargando…
                                </td>
                            </tr>
                        ) : lista.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={9}
                                    className="text-center py-16 text-slate-400"
                                >
                                    <i className="bi bi-basket3 text-4xl block mb-2 opacity-30" />
                                    No hay compras registradas
                                </td>
                            </tr>
                        ) : (
                            lista.map((c) => {
                                const anulada =
                                    !!c.DeletedAt ||
                                    c.EstadoSunat === "ANULADO";
                                return (
                                    <tr
                                        key={c.CompraId}
                                        className={`border-b border-slate-50 hover:bg-orange-50/20 transition-colors ${anulada ? "opacity-60 bg-red-50/30" : ""}`}
                                    >
                                        <td className="px-4 py-3 text-slate-400 text-xs font-mono">
                                            {c.CompraId}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-slate-800 max-w-[160px] truncate">
                                            {c.Proveedor || "—"}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                                            {c.Fecha?.slice(0, 10)}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-slate-700 text-xs">
                                            {c.Serie}-{c.Numero}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {c.MetodoPago}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-slate-800">
                                            S/{" "}
                                            {parseFloat(c.MontoTotal).toFixed(
                                                2,
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <SunatBadge
                                                estado={c.EstadoSunat}
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${anulada ? "bg-red-50 text-red-600 border-red-200" : "bg-emerald-50 text-emerald-700 border-emerald-200"}`}
                                            >
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${anulada ? "bg-red-500" : "bg-emerald-500"}`}
                                                />
                                                {anulada ? "Anulada" : "Activa"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() =>
                                                        setDetalle(c.CompraId)
                                                    }
                                                    title="Ver detalle"
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border-none cursor-pointer transition-colors"
                                                >
                                                    <i className="bi bi-eye text-sm" />
                                                </button>
                                                {!anulada &&
                                                    c.EstadoSunat ===
                                                        "Pendiente" && (
                                                        <button
                                                            onClick={() =>
                                                                handleAprobar(c)
                                                            }
                                                            title="Aprobar"
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-none cursor-pointer transition-colors"
                                                        >
                                                            <i className="bi bi-check-circle text-sm" />
                                                        </button>
                                                    )}
                                                {!anulada && (
                                                    <button
                                                        onClick={() =>
                                                            handleAnular(c)
                                                        }
                                                        title="Anular"
                                                        className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100 border-none cursor-pointer transition-colors"
                                                    >
                                                        <i className="bi bi-x-circle text-sm" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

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
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs"
                        >
                            <i className="bi bi-chevron-left" /> Anterior
                        </button>
                        <button
                            onClick={() => setPage((p) => p + 1)}
                            disabled={meta.current_page === meta.last_page}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-xs"
                        >
                            Siguiente <i className="bi bi-chevron-right" />
                        </button>
                    </div>
                </div>
            )}

            {detalle && (
                <DetalleModal
                    compraId={detalle}
                    onClose={() => setDetalle(null)}
                />
            )}
            {confirm && (
                <Confirm {...confirm} onCancel={() => setConfirm(null)} />
            )}
            {toast && <Toast {...toast} onClose={() => setToast(null)} />}
        </AdminLayout>
    );
}
