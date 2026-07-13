import { useState, useEffect, useCallback, useRef } from "react";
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
            label: "Aceptado",
        },
        ANULADO: {
            cls: "bg-red-50 text-red-600 border-red-200",
            dot: "bg-red-500",
            label: "Anulado",
        },
        Rechazado: {
            cls: "bg-red-50 text-red-600 border-red-200",
            dot: "bg-red-500",
            label: "Rechazado",
        },
        Pendiente: {
            cls: "bg-amber-50 text-amber-700 border-amber-200",
            dot: "bg-amber-400",
            label: "Pendiente",
        },
    };
    const s = map[estado] ?? map["Pendiente"];
    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${s.cls}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
            {s.label}
        </span>
    );
}

function DetalleModal({ ventaId, onClose }) {
    const [data, setData] = useState(null);

    useEffect(() => {
        api.get(`/admin/ventas/${ventaId}`)
            .then((r) => setData(r.data))
            .catch(() => {});
    }, [ventaId]);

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
                        <i className="bi bi-receipt text-[#fe5611]" />
                        {data
                            ? `Venta #${data.venta.VentaId} — ${data.venta.Serie}-${data.venta.Numero}`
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
                                        Cliente
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.venta.Cliente || "—"}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Fecha
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.venta.Fecha?.slice(0, 10)}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Comprobante
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.venta.TipoComprobanteNombre}{" "}
                                        {data.venta.Serie}-{data.venta.Numero}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Método Pago
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.venta.MetodoPago}
                                    </span>
                                </div>
                                <div>
                                    <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                        Vendedor
                                    </span>
                                    <span className="font-medium text-slate-800">
                                        {data.venta.Vendedor || data.venta.UsuarioVendedor || "-"}
                                    </span>
                                </div>
                                {data.venta.NumeroOperacion && (
                                    <div>
                                        <span className="text-slate-400 text-xs uppercase tracking-wide block">
                                            Número de operación
                                        </span>
                                        <span className="font-medium text-slate-800">
                                            {data.venta.NumeroOperacion}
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
                                            key={it.DetalleVentaId}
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
                                                    it.SubtotalCalculado ?? it.Subtotal,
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
                                            data.venta.Subtotal ?? 0,
                                        ).toFixed(2)}
                                    </span>
                                </div>
                                <div className="text-slate-500">
                                    IGV (18%):{" "}
                                    <span className="font-semibold text-slate-700">
                                        S/{" "}
                                        {parseFloat(
                                            data.venta.Igv ?? 0,
                                        ).toFixed(2)}
                                    </span>
                                </div>
                                <div className="text-base font-bold text-[#fe5611]">
                                    Total: S/{" "}
                                    {parseFloat(data.venta.MontoTotal).toFixed(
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

function MenuAcciones({ venta, onEnviarSunat, onRefresh }) {
    const [abierto, setAbierto] = useState(false);
    const [modalEnviar, setModalEnviar] = useState(false);
    const [modalImprimir, setModalImprimir] = useState(false);
    const [cargando, setCargando] = useState(false);
    const btnRef = useRef(null);
    const popRef = useRef(null);
    const [pos, setPos] = useState(null); // { top, left }

    const anulada = !!venta.DeletedAt || venta.EstadoSunat === "ANULADO";
    const pendiente = venta.EstadoSunat === "Pendiente";
    const aceptado = venta.EstadoSunat === "Aceptado";

    const handleEnviarSunat = async () => {
        setModalEnviar(false);
        setCargando(true);
        try {
            const res = await api.post(
                `/admin/ventas/${venta.VentaId}/enviar-sunat`,
            );
            if (res.data.ok) {
                onEnviarSunat(
                    "✓ Comprobante enviado a SUNAT correctamente",
                    "success",
                );
                setTimeout(() => onRefresh(), 500);
            } else {
                onEnviarSunat(res.data.message || "Error desconocido", "error");
            }
        } catch (err) {
            onEnviarSunat(
                err.response?.data?.message || "Error al enviar a SUNAT",
                "error",
            );
        } finally {
            setCargando(false);
            setAbierto(false);
        }
    };

    function ModalImprimir() {
        const [loadingPdf, setLoadingPdf] = useState(false);
        const [loadingTicket, setLoadingTicket] = useState(false);

        const descargarPdf = () => {
            setLoadingPdf(true);
            window.open(`/api/admin/ventas/${venta.VentaId}/pdf`, "_blank");
            setLoadingPdf(false);
            setModalImprimir(false);
        };

        const imprimirTermico = async () => {
            setLoadingTicket(true);
            try {
                const res = await api.get(
                    `/admin/ventas/${venta.VentaId}/ticket`,
                );
                if (res.data && res.data.ok) {
                    const ventana = window.open("", "_blank");
                    ventana.document.write(res.data.html);
                    ventana.document.close();
                } else {
                    onEnviarSunat(
                        res.data?.message || "Error al cargar el ticket",
                        "error",
                    );
                }
            } catch (err) {
                onEnviarSunat(
                    err.response?.data?.message || "Error al cargar el ticket",
                    "error",
                );
            } finally {
                setLoadingTicket(false);
                setModalImprimir(false);
            }
        };

        return (
            <div
                className="fixed inset-0 z-[9999] flex items-center justify-center"
                style={{
                    background: "rgba(0,0,0,0.55)",
                    backdropFilter: "blur(3px)",
                }}
            >
                <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full text-center">
                    <h4 className="font-bold text-slate-800 mb-2">
                        Opciones de impresión
                    </h4>
                    <p className="text-slate-500 text-sm mb-6">
                        Elige imprimir el ticket térmico o descargar el PDF.
                    </p>
                    <div className="flex gap-3 justify-center mb-4">
                        <button
                            onClick={imprimirTermico}
                            disabled={loadingTicket}
                            className="flex-1 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium text-sm disabled:opacity-50"
                        >
                            {loadingTicket ? "Cargando..." : "🖨️ Térmico"}
                        </button>
                        <button
                            onClick={descargarPdf}
                            disabled={loadingPdf}
                            className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium text-sm disabled:opacity-50"
                        >
                            {loadingPdf ? "Abriendo..." : "📄 PDF"}
                        </button>
                    </div>
                    <button
                        onClick={() => setModalImprimir(false)}
                        className="text-sm text-slate-500 hover:text-slate-700"
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        );
    }

    // posiciona el popover respecto al botón (fixed para evitar problemas con overflow)
    const togglePopover = (e) => {
        if (!abierto) {
            const rect = btnRef.current?.getBoundingClientRect();
            if (rect)
                setPos({ top: rect.top + rect.height + 6, left: rect.left });
        }
        setAbierto(!abierto);
    };

    // cierra al hacer click fuera
    useEffect(() => {
        if (!abierto) return;
        const onDoc = (ev) => {
            if (btnRef.current?.contains(ev.target)) return;
            if (popRef.current?.contains(ev.target)) return;
            setAbierto(false);
        };
        document.addEventListener("mousedown", onDoc);
        return () => document.removeEventListener("mousedown", onDoc);
    }, [abierto]);

    return (
        <>
            <div className="relative">
                <button
                    ref={btnRef}
                    onClick={togglePopover}
                    disabled={cargando}
                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 border-none cursor-pointer transition-colors disabled:opacity-50"
                    title="Más opciones"
                >
                    {cargando ? (
                        <i className="bi bi-arrow-repeat animate-spin text-sm" />
                    ) : (
                        <i className="bi bi-three-dots-vertical text-sm" />
                    )}
                </button>

                {abierto && pos && (
                    <div
                        ref={popRef}
                        style={{
                            position: "fixed",
                            top: pos.top,
                            left: pos.left,
                            zIndex: 9999,
                        }}
                        className="w-56 bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden"
                    >
                        {pendiente && (
                            <button
                                onClick={() => {
                                    setAbierto(false);
                                    setModalEnviar(true);
                                }}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-orange-50 border-none cursor-pointer transition-colors flex items-center gap-2"
                            >
                                <i className="bi bi-send text-[#fe5611]" />
                                <span>
                                    <div className="font-medium">
                                        Enviar a SUNAT
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        Procesar comprobante
                                    </div>
                                </span>
                            </button>
                        )}

                        {aceptado && venta.UrlPdf && (
                            <button
                                onClick={() => {
                                    setAbierto(false);
                                    window.open(
                                        `/api/admin/ventas/${venta.VentaId}/pdf`,
                                        "_blank",
                                    );
                                }}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-red-50 border-none cursor-pointer transition-colors flex items-center gap-2"
                            >
                                <i className="bi bi-file-pdf text-red-500" />
                                <span>
                                    <div className="font-medium">
                                        Descargar PDF
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        Comprobante electrónico
                                    </div>
                                </span>
                            </button>
                        )}

                        {aceptado && venta.UrlXml && (
                            <button
                                onClick={() => {
                                    setAbierto(false);
                                    window.open(
                                        `/api/admin/ventas/${venta.VentaId}/xml`,
                                        "_blank",
                                    );
                                }}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-purple-50 border-none cursor-pointer transition-colors flex items-center gap-2"
                            >
                                <i className="bi bi-file-code text-purple-500" />
                                <span>
                                    <div className="font-medium">
                                        Descargar XML
                                    </div>
                                    <div className="text-xs text-slate-500">
                                        Datos estructurados
                                    </div>
                                </span>
                            </button>
                        )}

                        <button
                            onClick={() => {
                                setAbierto(false);
                                setModalImprimir(true);
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-green-50 border-none cursor-pointer transition-colors flex items-center gap-2 border-t border-slate-100"
                        >
                            <i className="bi bi-printer text-green-600" />
                            <span>
                                <div className="font-medium">
                                    Imprimir Ticket
                                </div>
                                <div className="text-xs text-slate-500">
                                    Thermal 80mm
                                </div>
                            </span>
                        </button>
                    </div>
                )}
            </div>

            {modalEnviar && (
                <div
                    className="fixed inset-0 z-[9998] flex items-center justify-center"
                    style={{
                        background: "rgba(0,0,0,0.55)",
                        backdropFilter: "blur(3px)",
                    }}
                >
                    <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
                        <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i className="bi bi-send text-[#fe5611] text-2xl" />
                        </div>
                        <p className="text-slate-700 text-lg font-bold mb-2">
                            Enviar a SUNAT
                        </p>
                        <p className="text-slate-500 text-sm mb-6">
                            ¿Deseas enviar el comprobante{" "}
                            <strong>
                                {venta.Serie}-{venta.Numero}
                            </strong>{" "}
                            a SUNAT?
                        </p>
                        <div className="flex gap-3 justify-center">
                            <button
                                onClick={() => setModalEnviar(false)}
                                className="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm border-none cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={handleEnviarSunat}
                                disabled={cargando}
                                className="px-5 py-2 rounded-lg bg-[#fe5611] hover:bg-[#d94000] text-white font-medium text-sm border-none cursor-pointer flex items-center gap-2 disabled:opacity-50"
                            >
                                {cargando && (
                                    <i className="bi bi-arrow-repeat animate-spin" />
                                )}
                                {cargando ? "Enviando..." : "Sí, enviar"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {modalImprimir && <ModalImprimir />}
        </>
    );
}

export default function Ventas() {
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
            const { data } = await api.get("/admin/ventas", {
                params: { search, page },
            });
            setLista(data.data);
            setMeta({
                total: data.total,
                current_page: data.current_page,
                last_page: data.last_page,
            });
        } catch {
            showToast("Error al cargar ventas", "error");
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

    const handleAnular = (v) => {
        setConfirm({
            msg: `¿Anular la venta #${v.VentaId}?`,
            sub: "El stock será devuelto al inventario. Esta acción no se puede deshacer.",
            okLabel: "Sí, anular",
            onOk: async () => {
                setConfirm(null);
                try {
                    await api.patch(`/admin/ventas/${v.VentaId}/anular`);
                    showToast("Venta anulada correctamente");
                    load();
                } catch {
                    showToast("Error al anular", "error");
                }
            },
        });
    };

    return (
        <AdminLayout title="Ventas" icon="bi bi-graph-up-arrow">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5 shadow-sm flex-1 max-w-sm">
                    <i className="bi bi-search text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por cliente, ID, comprobante…"
                        className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400"
                    />
                </div>
                <button
                    onClick={() => navigate("/admin/ventas/nueva")}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold shadow-md hover:brightness-110 active:scale-95 border-none cursor-pointer"
                    style={{
                        background: "linear-gradient(135deg,#38bdf8,#0284c7)",
                    }}
                >
                    <i className="bi bi-plus-lg" /> Nueva Venta
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-x-auto">
                <table className="w-full text-sm min-w-[900px]">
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
                                "Cliente",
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
                                    <i className="bi bi-graph-up-arrow text-4xl block mb-2 opacity-30" />
                                    No hay ventas registradas
                                </td>
                            </tr>
                        ) : (
                            lista.map((v) => {
                                const anulada =
                                    !!v.DeletedAt ||
                                    v.EstadoSunat === "ANULADO";
                                return (
                                    <tr
                                        key={v.VentaId}
                                        className={`border-b border-slate-50 hover:bg-orange-50/20 transition-colors ${anulada ? "opacity-60 bg-red-50/30" : ""}`}
                                    >
                                        <td className="px-4 py-3 text-slate-400 text-xs font-mono">
                                            {v.VentaId}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-slate-800 max-w-[140px] truncate">
                                            {v.Cliente || "(sin nombre)"}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                                            {v.Fecha?.slice(0, 10)}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-slate-700 text-xs">
                                            {v.Serie}-{v.Numero}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500">
                                            {v.MetodoPago}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-slate-800">
                                            S/{" "}
                                            {parseFloat(v.MontoTotal).toFixed(
                                                2,
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <SunatBadge
                                                estado={v.EstadoSunat}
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
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() =>
                                                        setDetalle(v.VentaId)
                                                    }
                                                    title="Ver detalle"
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 border-none cursor-pointer transition-colors"
                                                >
                                                    <i className="bi bi-eye text-sm" />
                                                </button>
                                                <MenuAcciones
                                                    venta={v}
                                                    onEnviarSunat={showToast}
                                                    onRefresh={load}
                                                />
                                                {!anulada && (
                                                    <button
                                                        onClick={() =>
                                                            handleAnular(v)
                                                        }
                                                        title="Anular venta"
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
                    ventaId={detalle}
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
