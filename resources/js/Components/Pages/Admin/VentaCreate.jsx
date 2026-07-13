import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AdminLayout from "../../Layout/AdminLayout";
import api from "../../../Services/api";

const IGV = 0.18;

function ConfirmVenta({ total, saving, onCancel, onConfirm }) {
    return (
        <div
            className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
            style={{
                background: "rgba(2,6,23,0.62)",
                backdropFilter: "blur(4px)",
            }}
        >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
                <div className="p-7 text-center">
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{
                            background: "rgba(76,184,239,0.12)",
                            color: "#1a9fd4",
                        }}
                    >
                        <i className="bi bi-cart-check text-3xl" />
                    </div>
                    <h3 className="font-black text-slate-800 text-lg mb-2">
                        Confirmar venta
                    </h3>
                    <p className="text-slate-500 text-sm mb-1">
                        ¿Confirmar venta por
                    </p>
                    <p
                        className="font-black text-2xl mb-6"
                        style={{ color: "#1a9fd4" }}
                    >
                        S/ {total.toFixed(2)}?
                    </p>
                    <p className="text-xs text-slate-400 mb-6">
                        El pago se registrará como cancelado en su totalidad y
                        el stock se descontará al confirmar.
                    </p>
                    <div className="flex gap-3">
                        <button
                            onClick={onCancel}
                            disabled={saving}
                            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={onConfirm}
                            disabled={saving}
                            className="flex-1 px-4 py-2.5 rounded-xl border-none text-white text-sm font-bold cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                            style={{
                                background:
                                    "linear-gradient(135deg,#4CB8EF,#1a9fd4)",
                            }}
                        >
                            {saving ? (
                                <>
                                    <i className="bi bi-arrow-repeat animate-spin" />{" "}
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-check-circle" />{" "}
                                    Confirmar venta
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function VentaExitosa({ venta, onPrint, onGoToSales }) {
    return (
        <div
            className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
            style={{
                background: "rgba(2,6,23,0.62)",
                backdropFilter: "blur(4px)",
            }}
        >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
                <div className="p-7 text-center">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-emerald-50 text-emerald-500">
                        <i className="bi bi-check-lg text-3xl" />
                    </div>
                    <h3 className="font-black text-slate-800 text-xl mb-1">
                        Venta registrada correctamente
                    </h3>
                    <p className="text-slate-500 text-sm mb-5">
                        Comprobante {venta.Serie}-{venta.Numero} por S/{" "}
                        {Number(venta.MontoTotal).toFixed(2)}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-5">
                        <a
                            href={venta.pdf_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl no-underline text-sm font-semibold bg-sky-50 text-[#1a9fd4] hover:bg-sky-100"
                        >
                            <i className="bi bi-eye" /> Ver comprobante
                        </a>
                        <button
                            onClick={onPrint}
                            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-none text-sm font-semibold bg-sky-50 text-[#1a9fd4] hover:bg-sky-100 cursor-pointer"
                        >
                            <i className="bi bi-printer" /> Imprimir
                        </button>
                        <a
                            href={venta.pdf_url}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl no-underline text-sm font-semibold bg-sky-50 text-[#1a9fd4] hover:bg-sky-100"
                        >
                            <i className="bi bi-file-earmark-pdf" /> PDF
                        </a>
                    </div>

                    <button
                        onClick={onGoToSales}
                        className="w-full px-5 py-3 rounded-xl border-none text-white text-sm font-bold cursor-pointer"
                        style={{
                            background:
                                "linear-gradient(135deg,#4CB8EF,#1a9fd4)",
                        }}
                    >
                        Ir a la lista de ventas
                    </button>
                </div>
            </div>
        </div>
    );
}

function ProductoSearch({ onAdd }) {
    const [q, setQ] = useState("");
    const [results, setResults] = useState([]);
    const [open, setOpen] = useState(false);
    const timer = useRef(null);

    const buscar = (val) => {
        setQ(val);
        clearTimeout(timer.current);
        if (val.trim().length < 2) {
            setResults([]);
            setOpen(false);
            return;
        }
        timer.current = setTimeout(async () => {
            try {
                const { data } = await api.get("/admin/productos", {
                    params: { search: val, page: 1 },
                });
                setResults(
                    data.data.filter(
                        (p) => p.Estado === "Activo" && p.Stock > 0,
                    ),
                );
                setOpen(true);
            } catch {
                setResults([]);
            }
        }, 300);
    };

    const select = (p) => {
        onAdd(p);
        setQ("");
        setResults([]);
        setOpen(false);
    };

    return (
        <div className="relative">
            <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-2.5">
                <i className="bi bi-search text-slate-400" />
                <input
                    value={q}
                    onChange={(e) => buscar(e.target.value)}
                    placeholder="Buscar producto por nombre o marca…"
                    className="border-none outline-none text-sm text-slate-700 bg-transparent w-full placeholder:text-slate-400"
                />
            </div>
            {open && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-2xl border border-slate-100 max-h-64 overflow-y-auto">
                    {results.map((p) => (
                        <button
                            key={p.ProductoId}
                            onClick={() => select(p)}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-sky-50 text-left border-none bg-transparent cursor-pointer border-b border-slate-50 last:border-0"
                        >
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0">
                                <img
                                    src={
                                        p.Foto
                                            ? p.Foto.startsWith("uploads/")
                                                ? `/${p.Foto}`
                                                : `/storage/${p.Foto}`
                                            : "/img/no-image.jpg"
                                    }
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                        e.target.src = "/img/no-image.jpg";
                                    }}
                                />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-slate-800 truncate">
                                    {p.Nombre}
                                </div>
                                <div className="text-xs text-slate-400">
                                    {p.Marca} · Stock: {p.Stock}
                                </div>
                            </div>
                            <div className="text-sm font-bold text-[#1a9fd4] flex-shrink-0">
                                S/ {parseFloat(p.Precio).toFixed(2)}
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export default function VentaCreate() {
    const navigate = useNavigate();
    const location = useLocation();
    const cotizacionId = new URLSearchParams(location.search).get("cotizacion");
    const [metodos, setMetodos] = useState([]);
    const [clienteQ, setClienteQ] = useState("");
    const [clientes, setClientes] = useState([]);
    const [clienteSel, setClienteSel] = useState(null);
    const [clienteOpen, setClienteOpen] = useState(false);
    const [tipoComp, setTipoComp] = useState("1");
    const [metodoPago, setMetodoPago] = useState("");
    const [numeroOperacion, setNumeroOperacion] = useState("");
    const [items, setItems] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [user, setUser] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [ventaCreada, setVentaCreada] = useState(null);
    const [fechaVenta] = useState(() => new Date());
    const [cotizacionOrigen, setCotizacionOrigen] = useState(null);
    const [loadingCotizacion, setLoadingCotizacion] = useState(false);
    const clienteTimer = useRef(null);

    useEffect(() => {
        api.get("/admin/metodos-pago").then((r) => {
            setMetodos(r.data);
            if (r.data.length) setMetodoPago(String(r.data[0].MetodoPagoId));
        });
        fetch("/api/auth/me")
            .then((r) => (r.ok ? r.json() : null))
            .then(setUser)
            .catch(() => setUser(null));
    }, []);

    useEffect(() => {
        if (!cotizacionId) return;

        setLoadingCotizacion(true);
        api.get(`/admin/cotizaciones/${cotizacionId}`)
            .then(({ data }) => {
                const cotizacion = data.cotizacion;
                if (
                    !["Pendiente", "Enviada", "Aceptada"].includes(
                        cotizacion.estado,
                    ) ||
                    cotizacion.venta_id
                ) {
                    throw new Error(
                        "Esta cotizacion ya no se puede convertir en venta.",
                    );
                }

                setCotizacionOrigen(cotizacion);
                setClienteSel({
                    ClienteId: cotizacion.cliente_id,
                    Nombre: cotizacion.Cliente,
                    Documento: cotizacion.NumeroDocumento,
                });
                setClienteQ(cotizacion.Cliente);
                setItems(
                    data.items.map((item) => ({
                        ProductoId: item.ProductoId,
                        Nombre: item.Nombre,
                        Precio: Number(item.PrecioUnitario),
                        PrecioUnitario: Number(item.PrecioUnitario),
                        Cantidad: Number(item.Cantidad),
                        DescuentoPct: Number(item.DescuentoPct || 0),
                        StockMax: Number(item.Stock),
                    })),
                );
            })
            .catch((e) => {
                setError(
                    e.response?.data?.message ||
                        e.message ||
                        "No se pudo cargar la cotizacion.",
                );
            })
            .finally(() => setLoadingCotizacion(false));
    }, [cotizacionId]);

    const metodoSeleccionado = metodos.find(
        (m) => String(m.MetodoPagoId) === metodoPago,
    );
    const nombreMetodo = (metodoSeleccionado?.Nombre ?? "").toLowerCase();

    const esYapeOPlin = ["yape", "plin"].includes(nombreMetodo);
    const esTransferencia = nombreMetodo.includes("transferencia");

    const requiereOperacion = esYapeOPlin || esTransferencia;

    const operacionMaxLength = esYapeOPlin ? 6 : 30;

    const operacionPlaceholder = esYapeOPlin
        ? "Ej: 845932"
        : "Ej: TRX984512, 0004589213 o AUT-458923";

    useEffect(() => {
        setNumeroOperacion("");
    }, [metodoPago]);

    const buscarCliente = (val) => {
        setClienteQ(val);
        setClienteSel(null);
        clearTimeout(clienteTimer.current);
        if (val.trim().length < 2) {
            setClientes([]);
            setClienteOpen(false);
            return;
        }
        clienteTimer.current = setTimeout(async () => {
            try {
                const { data } = await api.get("/admin/clientes-buscar", {
                    params: { q: val },
                });
                setClientes(data);
                setClienteOpen(true);
            } catch {
                setClientes([]);
            }
        }, 300);
    };

    const selCliente = (c) => {
        setClienteSel(c);
        setClienteQ(c.Nombre);
        setClienteOpen(false);
    };

    const addProducto = (p) => {
        setItems((prev) => {
            const exists = prev.find((i) => i.ProductoId === p.ProductoId);
            if (exists)
                return prev.map((i) =>
                    i.ProductoId === p.ProductoId
                        ? { ...i, Cantidad: Math.min(i.Cantidad + 1, p.Stock) }
                        : i,
                );
            return [
                ...prev,
                {
                    ProductoId: p.ProductoId,
                    Nombre: p.Nombre,
                    Precio: parseFloat(p.Precio),
                    PrecioUnitario: parseFloat(p.Precio),
                    Cantidad: 1,
                    DescuentoPct: 0,
                    StockMax: p.Stock,
                },
            ];
        });
    };

    const removeItem = (id) =>
        setItems((prev) => prev.filter((i) => i.ProductoId !== id));
    const updateItem = (id, field, val) =>
        setItems((prev) =>
            prev.map((i) => (i.ProductoId === id ? { ...i, [field]: val } : i)),
        );

    // Precios ya incluyen IGV: total = precio × cant × (1-desc%), base = total/1.18
    const totalConIgv = items.reduce(
        (s, i) =>
            s + i.PrecioUnitario * i.Cantidad * (1 - i.DescuentoPct / 100),
        0,
    );
    const subtotalBruto = totalConIgv / (1 + IGV);
    const igvAmt = totalConIgv - subtotalBruto;
    const total = totalConIgv;

    const validarVenta = () => {
        setError("");
        if (!clienteSel) return "Seleccione un cliente.";
        if (!tipoComp) return "Seleccione un comprobante.";
        if (!metodoPago) return "Seleccione método de pago.";
        if (requiereOperacion && !numeroOperacion.trim()) {
            return "Ingrese el N° de operación / autorización.";
        }

        if (esYapeOPlin && !/^\d{6}$/.test(numeroOperacion.trim())) {
            return "Para Yape o Plin, el N° de operación debe tener exactamente 6 números.";
        }

        if (esTransferencia && numeroOperacion.trim().length < 4) {
            return "Para transferencia, el N° de operación debe tener al menos 4 caracteres.";
        }
        if (items.length === 0) return "Agregue al menos un producto.";
        const cantidadInvalida = items.find(
            (i) =>
                !Number.isInteger(Number(i.Cantidad)) ||
                Number(i.Cantidad) <= 0,
        );
        if (cantidadInvalida)
            return `La cantidad de ${cantidadInvalida.Nombre} debe ser mayor a cero.`;
        const sinStock = items.find(
            (i) => Number(i.Cantidad) > Number(i.StockMax),
        );
        if (sinStock)
            return `Stock insuficiente para ${sinStock.Nombre}. Disponible: ${sinStock.StockMax}.`;
        if (total <= 0) return "El total de la venta debe ser mayor a cero.";
        return "";
    };

    const handleGuardar = () => {
        const validationError = validarVenta();
        if (validationError) return setError(validationError);
        setConfirmOpen(true);
    };

    const confirmarVenta = async () => {
        const validationError = validarVenta();
        if (validationError) {
            setConfirmOpen(false);
            return setError(validationError);
        }
        setSaving(true);
        try {
            const { data } = await api.post("/admin/ventas", {
                ClienteId: clienteSel.ClienteId,
                TipoComprobante: parseInt(tipoComp),
                MetodoPagoId: parseInt(metodoPago),
                CotizacionId: cotizacionOrigen
                    ? Number(cotizacionOrigen.id)
                    : null,
                NumeroOperacion: requiereOperacion
                    ? numeroOperacion.trim()
                    : null,
                items: items.map((i) => ({
                    ProductoId: i.ProductoId,
                    Cantidad: i.Cantidad,
                    DescuentoPct: i.DescuentoPct,
                })),
            });
            setConfirmOpen(false);
            setVentaCreada(data);
        } catch (e) {
            setConfirmOpen(false);
            setError(e.response?.data?.message || "Error al guardar la venta.");
        } finally {
            setSaving(false);
        }
    };

    const imprimirComprobante = async () => {
        if (!ventaCreada) return;
        const popup = window.open("", "_blank", "width=420,height=720");
        try {
            const { data } = await api.get(
                `/admin/ventas/${ventaCreada.VentaId}/ticket`,
            );
            if (!popup)
                return setError(
                    "El navegador bloqueó la ventana de impresión.",
                );
            popup.document.open();
            popup.document.write(data.html);
            popup.document.close();
            popup.focus();
            setTimeout(() => popup.print(), 300);
        } catch {
            popup?.close();
            setError("No se pudo generar el comprobante para imprimir.");
        }
    };

    return (
        <AdminLayout title="Nueva Venta" icon="bi bi-graph-up-arrow">
            <div className="max-w-4xl mx-auto flex flex-col gap-5">
                {cotizacionId && (
                    <div className="rounded-2xl border border-sky-200 bg-sky-50 px-5 py-4 text-sky-800 flex items-start gap-3">
                        <i className="bi bi-file-earmark-text text-xl text-[#1a9fd4]" />
                        <div>
                            <div className="font-bold">
                                {loadingCotizacion
                                    ? "Cargando cotizacion..."
                                    : `Venta desde ${cotizacionOrigen?.codigo || "cotizacion"}`}
                            </div>
                            <p className="text-sm mt-0.5 text-sky-700">
                                Cliente, productos, cantidades, precios y
                                descuentos se conservan tal como fueron
                                cotizados.
                            </p>
                        </div>
                    </div>
                )}

                {/* Datos generales */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-person text-[#4CB8EF]" /> Datos del
                        cliente
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Fecha de venta
                            </label>
                            <div className="w-full border border-sky-100 bg-sky-50/60 rounded-xl px-4 py-2.5 text-sm text-slate-700 flex items-center gap-2">
                                <i className="bi bi-calendar3 text-[#4CB8EF]" />
                                {fechaVenta.toLocaleString("es-PE", {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                })}
                            </div>
                        </div>

                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Vendedor
                            </label>
                            <div className="w-full border border-sky-100 bg-sky-50/60 rounded-xl px-4 py-2.5 text-sm text-slate-700 flex items-center gap-2">
                                <i className="bi bi-person-badge text-[#4CB8EF]" />
                                <span className="font-semibold">
                                    {user
                                        ? `${user.usuario || user.nombre} - ${user.rol}`
                                        : "Cargando vendedor..."}
                                </span>
                            </div>
                        </div>

                        {/* Cliente */}
                        <div className="sm:col-span-2 relative">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Cliente <span className="text-red-400">*</span>
                            </label>
                            <input
                                value={clienteQ}
                                onChange={(e) => buscarCliente(e.target.value)}
                                disabled={Boolean(cotizacionId)}
                                placeholder="Buscar por nombre o DNI…"
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#4CB8EF] focus:ring-2 focus:ring-sky-100 transition-all"
                            />
                            {clienteSel && (
                                <span className="absolute right-3 top-[38px] text-emerald-500 text-xs font-semibold flex items-center gap-1">
                                    <i className="bi bi-check-circle-fill" />{" "}
                                    {clienteSel.Documento}
                                </span>
                            )}
                            {clienteOpen && clientes.length > 0 && (
                                <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-2xl border border-slate-100 max-h-48 overflow-y-auto">
                                    {clientes.map((c) => (
                                        <button
                                            key={c.ClienteId}
                                            onClick={() => selCliente(c)}
                                            className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-sky-50 text-left border-none bg-transparent cursor-pointer border-b border-slate-50 last:border-0 text-sm"
                                        >
                                            <span className="font-medium text-slate-800">
                                                {c.Nombre}
                                            </span>
                                            <span className="text-slate-400 text-xs">
                                                {c.Documento}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Tipo comprobante */}
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Comprobante
                            </label>
                            <select
                                value={tipoComp}
                                onChange={(e) => setTipoComp(e.target.value)}
                                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#4CB8EF] cursor-pointer"
                            >
                                <option value="1">Boleta (B001)</option>
                                <option value="2">Factura (F001)</option>
                            </select>
                        </div>

                        {/* Método pago */}
                        <div className="sm:col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                Método de Pago{" "}
                                <span className="text-red-400">*</span>
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {metodos.map((m) => (
                                    <button
                                        key={m.MetodoPagoId}
                                        type="button"
                                        onClick={() =>
                                            setMetodoPago(
                                                String(m.MetodoPagoId),
                                            )
                                        }
                                        className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${String(m.MetodoPagoId) === metodoPago ? "border-[#4CB8EF] bg-sky-50 text-[#1a9fd4]" : "border-slate-200 bg-white text-slate-600 hover:border-sky-300"}`}
                                    >
                                        {m.Nombre}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {requiereOperacion && (
                            <div>
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide block mb-1.5">
                                    N° de operación / autorización{" "}
                                    <span className="text-red-400">*</span>
                                </label>

                                <input
                                    type="text"
                                    inputMode={esYapeOPlin ? "numeric" : "text"}
                                    value={numeroOperacion}
                                    onChange={(e) => {
                                        const valor =
                                            e.target.value.toUpperCase();

                                        if (esYapeOPlin) {
                                            setNumeroOperacion(
                                                valor
                                                    .replace(/\D/g, "")
                                                    .slice(0, 6),
                                            );
                                        } else {
                                            setNumeroOperacion(
                                                valor
                                                    .replace(/[^A-Z0-9-]/g, "")
                                                    .slice(0, 30),
                                            );
                                        }
                                    }}
                                    maxLength={operacionMaxLength}
                                    placeholder={operacionPlaceholder}
                                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#4CB8EF] focus:ring-2 focus:ring-sky-100 transition-all"
                                />

                                <p className="text-xs text-slate-400 mt-1">
                                    Coloca el código que aparece en la
                                    constancia de pago del cliente.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Productos */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                        <i className="bi bi-box-seam text-[#4CB8EF]" />{" "}
                        Productos
                    </h3>
                    {!cotizacionId && <ProductoSearch onAdd={addProducto} />}

                    {items.length > 0 && (
                        <div className="mt-4 overflow-x-auto">
                            <table className="w-full text-sm min-w-[600px]">
                                <thead>
                                    <tr className="border-b border-slate-100 text-left">
                                        <th className="pb-2 text-slate-500 font-semibold">
                                            Producto
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-center w-24">
                                            Cantidad
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-right w-28">
                                            Precio Unit.
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-right w-24">
                                            Desc. %
                                        </th>
                                        <th className="pb-2 text-slate-500 font-semibold text-right w-28">
                                            Subtotal
                                        </th>
                                        <th className="pb-2 w-10"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((i) => {
                                        const sub =
                                            i.PrecioUnitario *
                                            i.Cantidad *
                                            (1 - i.DescuentoPct / 100); // incluye IGV
                                        return (
                                            <tr
                                                key={i.ProductoId}
                                                className="border-b border-slate-50"
                                            >
                                                <td className="py-2.5">
                                                    <div className="font-medium text-slate-800">
                                                        {i.Nombre}
                                                    </div>
                                                    <div
                                                        className={`text-xs mt-0.5 ${Number(i.Cantidad) > Number(i.StockMax) ? "text-red-500 font-semibold" : "text-[#1a9fd4]"}`}
                                                    >
                                                        Stock disponible:{" "}
                                                        {i.StockMax}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 text-center">
                                                    <input
                                                        type="number"
                                                        min={1}
                                                        max={i.StockMax}
                                                        value={i.Cantidad}
                                                        disabled={Boolean(
                                                            cotizacionId,
                                                        )}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                i.ProductoId,
                                                                "Cantidad",
                                                                e.target
                                                                    .value ===
                                                                    ""
                                                                    ? ""
                                                                    : Number(
                                                                          e
                                                                              .target
                                                                              .value,
                                                                      ),
                                                            )
                                                        }
                                                        className={`w-20 border rounded-lg px-2 py-1 text-center text-sm outline-none focus:ring-2 ${Number(i.Cantidad) > Number(i.StockMax) || Number(i.Cantidad) <= 0 ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-slate-200 focus:border-[#4CB8EF] focus:ring-sky-100"}`}
                                                    />
                                                    {(Number(i.Cantidad) >
                                                        Number(i.StockMax) ||
                                                        Number(i.Cantidad) <=
                                                            0) && (
                                                        <div className="text-[10px] text-red-500 mt-1 whitespace-nowrap">
                                                            Cantidad no válida
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-2.5 text-right font-medium text-slate-700">
                                                    S/{" "}
                                                    {i.PrecioUnitario.toFixed(
                                                        2,
                                                    )}
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                        step="0.1"
                                                        value={i.DescuentoPct}
                                                        disabled={Boolean(
                                                            cotizacionId,
                                                        )}
                                                        onChange={(e) =>
                                                            updateItem(
                                                                i.ProductoId,
                                                                "DescuentoPct",
                                                                Math.min(
                                                                    100,
                                                                    parseFloat(
                                                                        e.target
                                                                            .value,
                                                                    ) || 0,
                                                                ),
                                                            )
                                                        }
                                                        className="w-20 border border-slate-200 rounded-lg px-2 py-1 text-right text-sm outline-none focus:border-[#4CB8EF] focus:ring-2 focus:ring-sky-100"
                                                    />
                                                </td>
                                                <td className="py-2.5 text-right font-semibold text-slate-800">
                                                    S/ {sub.toFixed(2)}
                                                </td>
                                                <td className="py-2.5 text-right">
                                                    {!cotizacionId && (
                                                        <button
                                                            onClick={() =>
                                                                removeItem(
                                                                    i.ProductoId,
                                                                )
                                                            }
                                                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 border-none cursor-pointer transition-colors ml-auto"
                                                        >
                                                            <i className="bi bi-trash3 text-xs" />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {items.length === 0 && (
                        <div className="mt-4 text-center py-8 text-slate-300 border-2 border-dashed border-slate-100 rounded-xl">
                            <i className="bi bi-cart-plus text-3xl block mb-1" />
                            <span className="text-sm">
                                Busca y agrega productos
                            </span>
                        </div>
                    )}
                </div>

                {/* Totales + Guardar */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex flex-col gap-1.5 text-sm">
                            <div className="text-slate-500">
                                Base imponible (sin IGV):{" "}
                                <span className="font-semibold text-slate-700 ml-2">
                                    S/ {subtotalBruto.toFixed(2)}
                                </span>
                            </div>
                            <div className="text-slate-500">
                                IGV incluido (18%):{" "}
                                <span className="font-semibold text-slate-700 ml-2">
                                    S/ {igvAmt.toFixed(2)}
                                </span>
                            </div>
                            <div className="text-lg font-black text-[#1a9fd4]">
                                Total: S/ {total.toFixed(2)}
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
                            {error && (
                                <p className="text-red-500 text-xs text-right">
                                    {error}
                                </p>
                            )}
                            <div className="flex gap-3">
                                <button
                                    onClick={() =>
                                        navigate(
                                            cotizacionId
                                                ? `/admin/cotizaciones/${cotizacionId}`
                                                : "/admin/ventas",
                                        )
                                    }
                                    className="px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleGuardar}
                                    disabled={saving || loadingCotizacion}
                                    className="px-6 py-2.5 rounded-xl text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer border-none flex items-center gap-2"
                                    style={{
                                        background:
                                            "linear-gradient(135deg,#4CB8EF,#1a9fd4)",
                                        boxShadow:
                                            "0 6px 18px rgba(76,184,239,0.28)",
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
                                            Venta
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {confirmOpen && (
                <ConfirmVenta
                    total={total}
                    saving={saving}
                    onCancel={() => !saving && setConfirmOpen(false)}
                    onConfirm={confirmarVenta}
                />
            )}

            {ventaCreada && (
                <VentaExitosa
                    venta={ventaCreada}
                    onPrint={imprimirComprobante}
                    onGoToSales={() =>
                        navigate("/admin/ventas", {
                            state: {
                                success: `Venta ${ventaCreada.Serie}-${ventaCreada.Numero} creada`,
                            },
                        })
                    }
                />
            )}
        </AdminLayout>
    );
}
