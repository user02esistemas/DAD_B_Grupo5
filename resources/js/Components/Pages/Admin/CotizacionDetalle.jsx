import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminLayout from "../../Layout/AdminLayout";
import api from "../../../Services/api";

const badge = {
    Pendiente: "bg-amber-50 text-amber-700 border-amber-200",
    Enviada: "bg-sky-50 text-sky-700 border-sky-200",
    Aceptada: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Rechazada: "bg-red-50 text-red-600 border-red-200",
    Vencida: "bg-slate-100 text-slate-600 border-slate-200",
    "Convertida en venta": "bg-violet-50 text-violet-700 border-violet-200",
};
const money = (value) => `S/ ${Number(value ?? 0).toFixed(2)}`;
const date = (value) =>
    value
        ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString(
              "es-PE",
          )
        : "-";

export default function CotizacionDetalle() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [confirm, setConfirm] = useState(false);
    const [sendingWhatsApp, setSendingWhatsApp] = useState(false);

    const load = () =>
        api
            .get(`/admin/cotizaciones/${id}`)
            .then((r) => setData(r.data))
            .catch(() => setError("No se pudo cargar la cotización."));
    useEffect(() => {
        load();
    }, [id]);

    if (!data)
        return (
            <AdminLayout title="Cotización" icon="bi bi-file-earmark-text">
                <div className="py-20 text-center text-slate-400">
                    {error || (
                        <>
                            <i className="bi bi-arrow-repeat animate-spin text-3xl block mb-2" />
                            Cargando...
                        </>
                    )}
                </div>
            </AdminLayout>
        );

    const q = data.cotizacion;
    const canConvert = ![
        "Rechazada",
        "Vencida",
        "Convertida en venta",
    ].includes(q.estado);
    const canEdit = ["Pendiente", "Enviada"].includes(q.estado);
    const whatsapp = async () => {
        setError("");
        setSendingWhatsApp(true);

        try {
            const { data } = await api.post(
                `/admin/cotizaciones/${q.id}/whatsapp`,
            );

            alert(
                data.message ||
                    "Cotización enviada por WhatsApp correctamente.",
            );
            await load();
        } catch (e) {
            const msg =
                e.response?.data?.message ||
                "No se pudo enviar la cotización por WhatsApp.";
            setError(msg);
            alert(msg);
        } finally {
            setSendingWhatsApp(false);
        }
    };

    return (
        <AdminLayout
            title={`Cotización ${q.codigo}`}
            icon="bi bi-file-earmark-text"
        >
            {confirm && (
                <div
                    className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
                    style={{
                        background: "rgba(2,6,23,.62)",
                        backdropFilter: "blur(4px)",
                    }}
                >
                    <div className="bg-white rounded-2xl shadow-2xl p-7 max-w-sm w-full text-center">
                        <i className="bi bi-arrow-left-right text-4xl text-sky-500 block mb-3" />
                        <h3 className="font-black text-lg text-slate-800 mb-2">
                            Convertir en venta
                        </h3>
                        <p className="text-sm text-slate-500 mb-6">
                            ¿Deseas convertir esta cotización en venta?
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setConfirm(false)}
                                className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white font-semibold cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={() =>
                                    navigate(
                                        `/admin/ventas/nueva?cotizacion=${q.id}`,
                                    )
                                }
                                className="flex-1 py-2.5 rounded-xl border-none text-white font-semibold cursor-pointer"
                                style={{
                                    background:
                                        "linear-gradient(135deg,#38bdf8,#0284c7)",
                                }}
                            >
                                Continuar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="max-w-5xl mx-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                        onClick={() => navigate("/admin/cotizaciones")}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer"
                    >
                        <i className="bi bi-arrow-left mr-2" />
                        Volver
                    </button>
                    <div className="flex flex-wrap gap-2">
                        {canEdit && (
                            <button
                                onClick={() =>
                                    navigate(
                                        `/admin/cotizaciones/${q.id}/editar`,
                                    )
                                }
                                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold cursor-pointer"
                            >
                                <i className="bi bi-pencil mr-2" />
                                Editar
                            </button>
                        )}
                        <a
                            href={`/api/admin/cotizaciones/${q.id}/pdf`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2.5 rounded-xl bg-red-50 text-red-600 font-semibold no-underline"
                        >
                            <i className="bi bi-file-earmark-pdf mr-2" />
                            PDF
                        </a>
                        <button
                            onClick={whatsapp}
                            disabled={sendingWhatsApp}
                            className="px-4 py-2.5 rounded-xl border-none bg-emerald-500 text-white font-semibold cursor-pointer disabled:opacity-60 flex items-center gap-2"
                        >
                            {sendingWhatsApp ? (
                                <>
                                    <i className="bi bi-arrow-repeat animate-spin" />
                                    Enviando...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-whatsapp" />
                                    WhatsApp
                                </>
                            )}
                        </button>
                        {canConvert && (
                            <button
                                onClick={() => setConfirm(true)}
                                className="px-4 py-2.5 rounded-xl border-none text-white font-semibold cursor-pointer"
                                style={{
                                    background:
                                        "linear-gradient(135deg,#38bdf8,#0284c7)",
                                }}
                            >
                                <i className="bi bi-arrow-left-right mr-2" />
                                Convertir en venta
                            </button>
                        )}
                    </div>
                </div>

                <section className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 flex flex-wrap items-start justify-between gap-4 bg-gradient-to-r from-sky-50 to-white border-b border-sky-100">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-sky-600 font-bold mb-1">
                                Número de cotización
                            </p>
                            <h2 className="text-2xl font-black text-slate-800 m-0">
                                {q.codigo}
                            </h2>
                        </div>
                        <span
                            className={`px-3 py-1.5 rounded-full border text-sm font-bold ${badge[q.estado] ?? badge.Pendiente}`}
                        >
                            {q.estado}
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-6">
                        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5">
                            <h3 className="font-bold text-slate-700 mb-4">
                                <i className="bi bi-person text-sky-500 mr-2" />
                                Cliente
                            </h3>
                            <div className="space-y-2 text-sm">
                                <div>
                                    <span className="text-slate-400">
                                        Nombre:
                                    </span>{" "}
                                    <strong>{q.Cliente}</strong>
                                </div>
                                <div>
                                    <span className="text-slate-400">DNI:</span>{" "}
                                    {q.NumeroDocumento}
                                </div>
                                <div>
                                    <span className="text-slate-400">
                                        Teléfono:
                                    </span>{" "}
                                    {q.Telefono || "-"}
                                </div>
                                <div>
                                    <span className="text-slate-400">
                                        Correo:
                                    </span>{" "}
                                    {q.Email || "-"}
                                </div>
                            </div>
                        </div>
                        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-5">
                            <h3 className="font-bold text-slate-700 mb-4">
                                <i className="bi bi-calendar3 text-sky-500 mr-2" />
                                Datos
                            </h3>
                            <div className="space-y-2 text-sm">
                                <div>
                                    <span className="text-slate-400">
                                        Fecha:
                                    </span>{" "}
                                    {date(q.fecha)}
                                </div>
                                <div>
                                    <span className="text-slate-400">
                                        Vencimiento:
                                    </span>{" "}
                                    {date(q.fecha_vencimiento)}
                                </div>
                                <div>
                                    <span className="text-slate-400">
                                        Usuario:
                                    </span>{" "}
                                    {q.Vendedor || q.Usuario}
                                </div>
                                {q.venta_id && (
                                    <div>
                                        <span className="text-slate-400">
                                            Venta:
                                        </span>{" "}
                                        #{q.venta_id}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 overflow-x-auto">
                    <h3 className="font-bold text-slate-700 mb-4">
                        <i className="bi bi-box-seam text-sky-500 mr-2" />
                        Productos cotizados
                    </h3>
                    <table className="w-full min-w-[720px] text-sm">
                        <thead>
                            <tr className="border-b border-slate-100 text-slate-500">
                                <th className="py-3 text-left">Producto</th>
                                <th className="text-right">Cantidad</th>
                                <th className="text-right">P. unitario</th>
                                <th className="text-right">Descuento</th>
                                <th className="text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((item) => (
                                <tr
                                    key={item.id}
                                    className="border-b border-slate-50"
                                >
                                    <td className="py-3">
                                        <div className="font-semibold text-slate-800">
                                            {item.Nombre}
                                        </div>
                                        <div className="text-xs text-slate-400">
                                            {item.Marca} - Stock actual:{" "}
                                            {item.Stock}
                                        </div>
                                    </td>
                                    <td className="text-right">
                                        {item.Cantidad}
                                    </td>
                                    <td className="text-right">
                                        {money(item.PrecioUnitario)}
                                    </td>
                                    <td className="text-right">
                                        {Number(item.DescuentoPct).toFixed(2)}%
                                    </td>
                                    <td className="text-right font-bold">
                                        {money(item.Subtotal)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col md:flex-row gap-5 justify-between">
                    <div className="flex-1">
                        <h3 className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-2">
                            Observación
                        </h3>
                        <p className="text-sm text-slate-600 m-0">
                            {q.observacion || "Sin observaciones."}
                        </p>
                    </div>
                    <div className="w-full md:w-80 space-y-2 text-sm">
                        <div className="flex justify-between text-slate-500">
                            <span>Base imponible</span>
                            <strong>{money(q.subtotal)}</strong>
                        </div>
                        <div className="flex justify-between text-slate-500">
                            <span>IGV incluido (18%)</span>
                            <strong>{money(q.igv)}</strong>
                        </div>
                        <div className="flex justify-between border-t-2 border-sky-200 pt-3 text-xl font-black text-[#0284c7]">
                            <span>Total</span>
                            <span>{money(q.total)}</span>
                        </div>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
