import { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../Layout/AdminLayout";
import api from "../../../Services/api";

/* ── Design tokens ─────────────────────────────────────────────────── */
const C = {
    accent: "#fe5611",
    accentSoft: "rgba(254,86,17,0.10)",
    accentGlow: "rgba(254,86,17,0.20)",
    green: "#10b981",
    greenSoft: "rgba(16,185,129,0.10)",
    greenGlow: "rgba(16,185,129,0.20)",
    red: "#ef4444",
    redSoft: "rgba(239,68,68,0.08)",
    amber: "#f59e0b",
    amberSoft: "rgba(245,158,11,0.10)",
    blue: "#3b82f6",
    blueSoft: "rgba(59,130,246,0.10)",
    text: "#0f172a",
    textMid: "#334155",
    textMuted: "#64748b",
    border: "#e2e8f0",
    bg: "#f1f5f9",
};

/* ── Format helpers ────────────────────────────────────────────────── */
const fmt = (n) => `S/ ${Number(n ?? 0).toFixed(2)}`;
const fmtDate = (d) =>
    d
        ? new Date(d).toLocaleDateString("es-PE", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
          })
        : "—";

/* ── Toast ─────────────────────────────────────────────────────────── */
function Toast({ msg, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 3500);
        return () => clearTimeout(t);
    }, [onClose]);
    const ok = msg.type === "success";
    return (
        <div
            className="fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3 rounded-xl text-white shadow-2xl text-sm font-medium"
            style={{
                background: ok ? C.green : C.red,
                minWidth: 260,
                animation: "slideIn .25s ease",
            }}
        >
            <i
                className={`bi ${ok ? "bi-check-circle-fill" : "bi-x-circle-fill"} text-base flex-shrink-0`}
            />
            <span className="flex-1">{msg.text}</span>
            <button
                onClick={onClose}
                className="ml-1 opacity-70 hover:opacity-100 bg-transparent border-none text-white cursor-pointer text-lg leading-none"
            >
                ×
            </button>
        </div>
    );
}

/* ── Confirm ────────────────────────────────────────────────────────── */
function Confirm({ msg, onConfirm, onCancel }) {
    return (
        <div
            className="fixed inset-0 bg-black/50 z-[9998] flex items-center justify-center p-4"
            style={{ backdropFilter: "blur(4px)" }}
        >
            <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
                <div className="text-center mb-5">
                    <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3"
                        style={{
                            background: msg.danger ? C.redSoft : C.amberSoft,
                        }}
                    >
                        <i
                            className="bi bi-exclamation-triangle-fill text-2xl"
                            style={{ color: msg.danger ? C.red : C.amber }}
                        />
                    </div>
                    <h3 className="font-bold text-[#0f172a] text-lg mb-1">
                        {msg.title}
                    </h3>
                    <p className="text-[#64748b] text-sm">{msg.text}</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-2.5 rounded-xl border border-[#e2e8f0] text-[#64748b] text-sm font-medium hover:bg-[#f1f5f9] cursor-pointer bg-white transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onConfirm}
                        className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer border-none transition-colors"
                        style={{ background: msg.danger ? C.red : C.accent }}
                    >
                        {msg.btn ?? "Confirmar"}
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ── Modal Apertura (admin only) ────────────────────────────────────── */
function ModalApertura({ onClose, onSuccess }) {
    const [usuarios, setUsuarios] = useState([]);
    const [form, setForm] = useState({
        usuarioId: "",
        montoInicial: "",
        observaciones: "",
    });
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState("");

    useEffect(() => {
        api.get("/admin/cajas/usuarios-activos")
            .then((r) => setUsuarios(r.data))
            .catch(() => {});
    }, []);

    const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr("");
        if (!form.usuarioId) return setErr("Seleccione un cajero.");
        if (form.montoInicial === "")
            return setErr("Ingrese el monto inicial.");
        setSaving(true);
        try {
            const r = await api.post("/admin/cajas/abrir", {
                usuarioId: Number(form.usuarioId),
                montoInicial: Number(form.montoInicial),
                observaciones: form.observaciones || null,
            });
            if (r.data.success) onSuccess(r.data.message);
            else setErr(r.data.message);
        } catch {
            setErr("Error al abrir la caja.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <ModalShell
            title="Apertura de Caja"
            subtitle="Configure la nueva sesión de caja"
            accentColor={C.accent}
            icon="bi-unlock-fill"
            onClose={onClose}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {err && <AlertBox color={C.red} text={err} />}

                <Field label="Cajero Asignado" icon="bi-person-badge" required>
                    <select
                        value={form.usuarioId}
                        onChange={(e) => set("usuarioId", e.target.value)}
                        className="w-full px-3 py-2.5 border border-[#e2e8f0] rounded-xl text-sm text-[#0f172a] outline-none bg-white cursor-pointer"
                    >
                        <option value="">— Seleccionar cajero —</option>
                        {usuarios.map((u) => (
                            <option key={u.Id} value={u.Id}>
                                {u.NombreCompleto?.trim() || u.NombreUsuario}
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Monto Inicial (S/)" icon="bi-cash-coin" required>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={form.montoInicial}
                        onChange={(e) => set("montoInicial", e.target.value)}
                        className="w-full px-3 py-2.5 border border-[#e2e8f0] rounded-xl text-sm text-[#0f172a] outline-none"
                    />
                </Field>

                <Field label="Observaciones" icon="bi-chat-text">
                    <textarea
                        rows={2}
                        placeholder="Notas opcionales de apertura..."
                        value={form.observaciones}
                        onChange={(e) => set("observaciones", e.target.value)}
                        className="w-full px-3 py-2.5 border border-[#e2e8f0] rounded-xl text-sm text-[#0f172a] outline-none resize-none"
                    />
                </Field>

                <ModalActions
                    onCancel={onClose}
                    saving={saving}
                    saveLabel={
                        <>
                            <i className="bi bi-unlock-fill mr-1.5" />
                            Abrir Caja
                        </>
                    }
                    savingLabel={
                        <>
                            <i className="bi bi-hourglass-split mr-1.5" />
                            Abriendo...
                        </>
                    }
                    saveColor={C.accent}
                />
            </form>
        </ModalShell>
    );
}

/* ── Modal Cierre ───────────────────────────────────────────────────── */
function ModalCierre({ sesionId, onClose, onSuccess }) {
    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        montoCierreReal: "",
        observaciones: "",
    });
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState("");

    useEffect(() => {
        api.get(`/admin/cajas/${sesionId}`)
            .then((r) => setDetail(r.data))
            .catch(() => setErr("No se pudo cargar el detalle de la caja."))
            .finally(() => setLoading(false));
    }, [sesionId]);

    const saldoSistema = Number(detail?.sesion?.SaldoActual ?? 0);
    const montoCierreReal = Number(form.montoCierreReal || 0);
    const diferencia = montoCierreReal - saldoSistema;
    const difOk = diferencia >= 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErr("");
        if (form.montoCierreReal === "")
            return setErr("Ingrese el monto real de cierre.");
        setSaving(true);
        try {
            const r = await api.patch(`/admin/cajas/${sesionId}/cerrar`, {
                montoCierreReal: Number(form.montoCierreReal),
                observaciones: form.observaciones || null,
            });
            if (r.data.success) onSuccess(r.data.message);
            else setErr(r.data.message);
        } catch {
            setErr("Error al cerrar la caja.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <ModalShell
            title="Cierre de Caja"
            subtitle={
                detail?.sesion
                    ? `Cajero: ${detail.sesion.NombreCompleto?.trim() || detail.sesion.Username}`
                    : "Cargando..."
            }
            accentColor={C.red}
            icon="bi-lock-fill"
            onClose={onClose}
        >
            {loading ? (
                <div className="py-10 text-center">
                    <i
                        className="bi bi-hourglass-split text-3xl"
                        style={{ color: C.accent }}
                    />
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {err && <AlertBox color={C.red} text={err} />}

                    {/* Balance summary */}
                    {detail?.sesion && (
                        <div
                            className="rounded-xl p-4 space-y-2"
                            style={{
                                background: "#f8fafc",
                                border: `1px solid ${C.border}`,
                            }}
                        >
                            {[
                                {
                                    label: "Monto Apertura",
                                    value: fmt(detail.sesion.MontoApertura),
                                    color: C.textMid,
                                },
                                {
                                    label: "Total Ingresos",
                                    value: fmt(detail.sesion.TotalIngresos),
                                    color: C.green,
                                },
                                {
                                    label: "Total Egresos",
                                    value: fmt(detail.sesion.TotalEgresos),
                                    color: C.red,
                                },
                            ].map((row) => (
                                <div
                                    key={row.label}
                                    className="flex justify-between text-sm"
                                >
                                    <span style={{ color: C.textMuted }}>
                                        {row.label}
                                    </span>
                                    <span
                                        className="font-semibold"
                                        style={{ color: row.color }}
                                    >
                                        {row.value}
                                    </span>
                                </div>
                            ))}
                            <div
                                className="flex justify-between text-sm pt-2"
                                style={{ borderTop: `1px solid ${C.border}` }}
                            >
                                <span
                                    className="font-bold"
                                    style={{ color: C.textMid }}
                                >
                                    Saldo Sistema
                                </span>
                                <span
                                    className="font-bold text-base"
                                    style={{ color: C.text }}
                                >
                                    {fmt(saldoSistema)}
                                </span>
                            </div>
                        </div>
                    )}

                    <Field
                        label="Monto Real en Caja (S/)"
                        icon="bi-wallet2"
                        required
                    >
                        <input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            value={form.montoCierreReal}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    montoCierreReal: e.target.value,
                                }))
                            }
                            className="w-full px-3 py-2.5 border border-[#e2e8f0] rounded-xl text-sm text-[#0f172a] outline-none"
                        />
                    </Field>

                    {form.montoCierreReal !== "" && (
                        <div
                            className="flex justify-between items-center p-3 rounded-xl text-sm font-bold"
                            style={{
                                background: difOk ? C.greenSoft : C.redSoft,
                                color: difOk ? C.green : C.red,
                            }}
                        >
                            <span className="flex items-center gap-1.5">
                                <i
                                    className={`bi ${difOk ? "bi-check-circle" : "bi-exclamation-circle"}`}
                                />
                                Diferencia
                            </span>
                            <span>
                                {diferencia >= 0 ? "+" : ""}
                                {fmt(diferencia)}
                            </span>
                        </div>
                    )}

                    <Field
                        label="Observaciones de Cierre"
                        icon="bi-chat-left-text"
                    >
                        <textarea
                            rows={2}
                            placeholder="Notas del cierre..."
                            value={form.observaciones}
                            onChange={(e) =>
                                setForm((f) => ({
                                    ...f,
                                    observaciones: e.target.value,
                                }))
                            }
                            className="w-full px-3 py-2.5 border border-[#e2e8f0] rounded-xl text-sm text-[#0f172a] outline-none resize-none"
                        />
                    </Field>

                    <ModalActions
                        onCancel={onClose}
                        saving={saving}
                        saveLabel={
                            <>
                                <i className="bi bi-lock-fill mr-1.5" />
                                Cerrar Caja
                            </>
                        }
                        savingLabel={
                            <>
                                <i className="bi bi-hourglass-split mr-1.5" />
                                Cerrando...
                            </>
                        }
                        saveColor={C.red}
                    />
                </form>
            )}
        </ModalShell>
    );
}

/* ── Modal Detalle ──────────────────────────────────────────────────── */
function ModalDetalle({ sesionId, onClose }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/admin/cajas/${sesionId}`)
            .then((r) => setData(r.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [sesionId]);

    if (loading)
        return (
            <div
                className="fixed inset-0 bg-black/50 z-[9990] flex items-center justify-center"
                style={{ backdropFilter: "blur(4px)" }}
            >
                <div className="bg-white rounded-2xl p-10 text-center shadow-2xl">
                    <i
                        className="bi bi-hourglass-split text-3xl"
                        style={{ color: C.accent }}
                    />
                    <p className="text-sm mt-2" style={{ color: C.textMuted }}>
                        Cargando sesión...
                    </p>
                </div>
            </div>
        );

    if (!data) return null;

    const { sesion, movimientos } = data;
    const isOpen = sesion.Estado === "Abierta";

    return (
        <div
            className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4"
            style={{ backdropFilter: "blur(4px)" }}
        >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div
                    className="flex items-center justify-between px-6 py-4 flex-shrink-0"
                    style={{
                        borderBottom: `1px solid ${C.border}`,
                        borderTop: `4px solid ${C.accent}`,
                    }}
                >
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ background: C.accentSoft }}
                        >
                            <i
                                className="bi bi-receipt text-lg"
                                style={{ color: C.accent }}
                            />
                        </div>
                        <div>
                            <h3 className="font-bold text-[#0f172a] text-base m-0">
                                Sesión #{sesion.CajaSesionId}
                            </h3>
                            <p
                                className="text-xs m-0"
                                style={{ color: C.textMuted }}
                            >
                                {sesion.NombreCompleto?.trim() ||
                                    sesion.Username}{" "}
                                · {fmtDate(sesion.FechaApertura)}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f1f5f9] cursor-pointer border-none bg-transparent text-lg transition-colors"
                        style={{ color: C.textMuted }}
                    >
                        ×
                    </button>
                </div>

                {/* Summary row */}
                <div
                    className="grid grid-cols-4 gap-0 flex-shrink-0"
                    style={{ borderBottom: `1px solid ${C.border}` }}
                >
                    {[
                        {
                            label: "Apertura",
                            value: fmt(sesion.MontoApertura),
                            color: C.accent,
                        },
                        {
                            label: "Ingresos",
                            value: fmt(sesion.TotalIngresos),
                            color: C.green,
                        },
                        {
                            label: "Egresos",
                            value: fmt(sesion.TotalEgresos),
                            color: C.red,
                        },
                        {
                            label: "Saldo",
                            value: fmt(sesion.SaldoActual),
                            color: C.blue,
                        },
                    ].map((card, i) => (
                        <div
                            key={card.label}
                            className="flex flex-col items-center justify-center py-4 px-2"
                            style={{
                                borderRight:
                                    i < 3 ? `1px solid ${C.border}` : "none",
                                background: "#f8fafc",
                            }}
                        >
                            <span
                                className="text-[0.65rem] font-bold uppercase tracking-wider mb-1"
                                style={{ color: C.textMuted }}
                            >
                                {card.label}
                            </span>
                            <span
                                className="font-bold text-sm"
                                style={{ color: card.color }}
                            >
                                {card.value}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Movements */}
                <div className="flex-1 overflow-y-auto p-5">
                    <div className="flex items-center justify-between mb-3">
                        <p
                            className="text-sm font-bold"
                            style={{ color: C.textMid }}
                        >
                            Movimientos
                        </p>
                        <span
                            className="px-2 py-0.5 rounded-full text-xs font-bold"
                            style={{
                                background: C.accentSoft,
                                color: C.accent,
                            }}
                        >
                            {movimientos.length}
                        </span>
                    </div>

                    {movimientos.length === 0 ? (
                        <div
                            className="text-center py-10"
                            style={{ color: C.textMuted }}
                        >
                            <i className="bi bi-inbox text-4xl block mb-2 opacity-40" />
                            <p className="text-sm">
                                Sin movimientos registrados
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {movimientos.map((m) => (
                                <div
                                    key={m.MovimientoId}
                                    className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                                    style={{ border: `1px solid ${C.border}` }}
                                >
                                    <div
                                        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                                        style={{
                                            background:
                                                m.Tipo === "Ingreso"
                                                    ? C.greenSoft
                                                    : C.redSoft,
                                        }}
                                    >
                                        <i
                                            className={`bi ${m.Tipo === "Ingreso" ? "bi-arrow-down-circle-fill" : "bi-arrow-up-circle-fill"} text-sm`}
                                            style={{
                                                color:
                                                    m.Tipo === "Ingreso"
                                                        ? C.green
                                                        : C.red,
                                            }}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p
                                            className="text-sm font-medium truncate m-0"
                                            style={{ color: C.text }}
                                        >
                                            {m.Descripcion || m.Origen}
                                        </p>
                                        <p
                                            className="text-xs m-0"
                                            style={{ color: C.textMuted }}
                                        >
                                            {fmtDate(m.FechaHora)}
                                        </p>
                                    </div>
                                    <span
                                        className="font-bold text-sm flex-shrink-0"
                                        style={{
                                            color:
                                                m.Tipo === "Ingreso"
                                                    ? C.green
                                                    : C.red,
                                        }}
                                    >
                                        {m.Tipo === "Ingreso" ? "+" : "−"}
                                        {fmt(m.Monto)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer: cierre info */}
                {!isOpen && sesion.FechaCierre && (
                    <div
                        className="flex-shrink-0 px-5 py-4"
                        style={{
                            borderTop: `1px solid ${C.border}`,
                            background: "#f8fafc",
                        }}
                    >
                        <p
                            className="text-xs font-bold uppercase tracking-wider mb-2"
                            style={{ color: C.textMuted }}
                        >
                            Resumen de Cierre
                        </p>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                            {[
                                {
                                    label: "Sistema",
                                    value: fmt(sesion.MontoCierreSistema),
                                },
                                {
                                    label: "Real",
                                    value: fmt(sesion.MontoCierreReal),
                                },
                                {
                                    label: "Diferencia",
                                    value: fmt(sesion.Diferencia),
                                    diff: Number(sesion.Diferencia ?? 0),
                                },
                            ].map((row) => (
                                <div key={row.label}>
                                    <p
                                        className="text-xs m-0"
                                        style={{ color: C.textMuted }}
                                    >
                                        {row.label}
                                    </p>
                                    <p
                                        className="font-bold m-0"
                                        style={{
                                            color:
                                                row.diff !== undefined
                                                    ? row.diff >= 0
                                                        ? C.green
                                                        : C.red
                                                    : C.text,
                                        }}
                                    >
                                        {row.diff !== undefined && row.diff >= 0
                                            ? "+"
                                            : ""}
                                        {row.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                        {sesion.Observaciones && (
                            <p
                                className="text-xs mt-2"
                                style={{ color: C.textMuted }}
                            >
                                <i className="bi bi-chat-text mr-1" />
                                {sesion.Observaciones}
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

/* ── Shared modal primitives ────────────────────────────────────────── */
function ModalShell({ title, subtitle, accentColor, icon, onClose, children }) {
    return (
        <div
            className="fixed inset-0 bg-black/60 z-[9990] flex items-center justify-center p-4"
            style={{ backdropFilter: "blur(4px)" }}
        >
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div
                    className="flex items-center justify-between px-6 py-4"
                    style={{
                        borderBottom: `1px solid ${C.border}`,
                        borderTop: `4px solid ${accentColor}`,
                    }}
                >
                    <div className="flex items-center gap-3">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center"
                            style={{ background: accentColor + "18" }}
                        >
                            <i
                                className={`bi ${icon} text-lg`}
                                style={{ color: accentColor }}
                            />
                        </div>
                        <div>
                            <h3 className="font-bold text-[#0f172a] text-base m-0">
                                {title}
                            </h3>
                            <p
                                className="text-xs m-0"
                                style={{ color: C.textMuted }}
                            >
                                {subtitle}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#f1f5f9] cursor-pointer border-none bg-transparent text-lg transition-colors"
                        style={{ color: C.textMuted }}
                    >
                        ×
                    </button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}

function Field({ label, icon, required, children }) {
    return (
        <div>
            <label
                className="flex items-center gap-1.5 text-sm font-semibold mb-1.5"
                style={{ color: C.textMid }}
            >
                <i
                    className={`bi ${icon} text-xs`}
                    style={{ color: C.accent }}
                />
                {label}
                {required && <span style={{ color: C.red }}>*</span>}
            </label>
            {children}
        </div>
    );
}

function AlertBox({ color, text }) {
    return (
        <div
            className="flex items-center gap-2 p-3 rounded-xl text-sm font-medium"
            style={{ background: color + "14", color }}
        >
            <i className="bi bi-exclamation-circle flex-shrink-0" />
            {text}
        </div>
    );
}

function ModalActions({ onCancel, saving, saveLabel, savingLabel, saveColor }) {
    return (
        <div className="flex gap-3 pt-1">
            <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl border text-sm font-medium cursor-pointer bg-white transition-colors hover:bg-[#f1f5f9]"
                style={{ border: `1px solid ${C.border}`, color: C.textMuted }}
            >
                Cancelar
            </button>
            <button
                type="submit"
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer border-none transition-all flex items-center justify-center gap-1"
                style={{ background: saving ? "#94a3b8" : saveColor }}
            >
                {saving ? savingLabel : saveLabel}
            </button>
        </div>
    );
}

/* ── Status badge ───────────────────────────────────────────────────── */
function EstadoBadge({ estado }) {
    const isOpen = estado === "Abierta";
    return (
        <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap"
            style={{
                background: isOpen ? C.greenSoft : "#f1f5f9",
                color: isOpen ? C.green : C.textMuted,
            }}
        >
            {isOpen && (
                <span
                    className="w-1.5 h-1.5 rounded-full animate-pulse"
                    style={{ background: C.green }}
                />
            )}
            {estado}
        </span>
    );
}

/* ── Open-caja card (admin view) ────────────────────────────────────── */
function CajaCard({ caja, onCerrar, onDetalle }) {
    return (
        <div
            className="bg-white rounded-2xl p-5 transition-shadow hover:shadow-md"
            style={{
                border: `1px solid ${C.border}`,
                borderTop: `3px solid ${C.green}`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            }}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: C.greenSoft }}
                    >
                        <i
                            className="bi bi-person-check-fill text-lg"
                            style={{ color: C.green }}
                        />
                    </div>
                    <div className="min-w-0">
                        <p
                            className="font-bold text-sm m-0 truncate"
                            style={{ color: C.text }}
                        >
                            {caja.NombreCompleto?.trim() || caja.Username}
                        </p>
                        <p
                            className="text-xs m-0"
                            style={{ color: C.textMuted }}
                        >
                            {caja.Username}
                        </p>
                    </div>
                </div>
                <EstadoBadge estado={caja.Estado} />
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                    {
                        label: "Apertura",
                        value: fmt(caja.MontoApertura),
                        bg: "#f8fafc",
                        tc: C.text,
                    },
                    {
                        label: "Saldo",
                        value: fmt(caja.SaldoActual),
                        bg: C.greenSoft,
                        tc: C.green,
                    },
                    {
                        label: "Ingresos",
                        value: fmt(caja.TotalIngresos),
                        bg: "#f8fafc",
                        tc: C.green,
                    },
                    {
                        label: "Egresos",
                        value: fmt(caja.TotalEgresos),
                        bg: "#f8fafc",
                        tc: C.red,
                    },
                ].map((card) => (
                    <div
                        key={card.label}
                        className="rounded-xl p-2.5"
                        style={{ background: card.bg }}
                    >
                        <p
                            className="text-[0.62rem] font-bold uppercase tracking-wider m-0 mb-0.5"
                            style={{ color: C.textMuted }}
                        >
                            {card.label}
                        </p>
                        <p
                            className="font-bold text-sm m-0"
                            style={{ color: card.tc }}
                        >
                            {card.value}
                        </p>
                    </div>
                ))}
            </div>

            <div
                className="flex items-center justify-between mb-4 text-xs"
                style={{ color: C.textMuted }}
            >
                <span>
                    <i className="bi bi-clock mr-1" />
                    {fmtDate(caja.FechaApertura)}
                </span>
                <span>
                    <i className="bi bi-arrow-left-right mr-1" />
                    {caja.TotalMovimientos} movs.
                </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <button
                    onClick={() => onDetalle(caja.CajaSesionId)}
                    className="py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors hover:bg-[#f1f5f9]"
                    style={{
                        border: `1px solid ${C.border}`,
                        color: C.textMid,
                        background: "white",
                    }}
                >
                    <i className="bi bi-eye mr-1" />
                    Ver Detalle
                </button>
                <button
                    onClick={() => onCerrar(caja.CajaSesionId)}
                    className="py-2 rounded-lg text-xs font-semibold cursor-pointer border-none transition-all hover:opacity-80"
                    style={{ background: C.redSoft, color: C.red }}
                >
                    <i className="bi bi-lock-fill mr-1" />
                    Cerrar Caja
                </button>
            </div>
        </div>
    );
}

/* ── Main component ─────────────────────────────────────────────────── */
export default function Cajas() {
    const [estado, setEstado] = useState(null);
    const [sesiones, setSesiones] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [filtroEstado, setFiltro] = useState("Todos");
    const [loading, setLoading] = useState(true);
    const [loadingHist, setLoadingH] = useState(true);

    const [modal, setModal] = useState(null); // 'apertura' | 'cierre' | 'detalle'
    const [selectedId, setSelectedId] = useState(null);
    const [toast, setToast] = useState(null);
    const [confirm, setConfirm] = useState(null);

    const isAdmin = estado?.rol === "Administrador";
    const userId = estado?.userId;

    const showToast = (text, type = "success") => setToast({ text, type });

    /* ── data loaders ──────────────────────────────────────────────── */
    const loadEstado = useCallback(() => {
        setLoading(true);
        api.get("/admin/cajas/estado")
            .then((r) => setEstado(r.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const loadHistorial = useCallback(() => {
        setLoadingH(true);
        api.get("/admin/cajas", {
            params: { page, search, estado: filtroEstado },
        })
            .then((r) => {
                setSesiones(r.data.data ?? []);
                setMeta(r.data);
            })
            .catch(() => {})
            .finally(() => setLoadingH(false));
    }, [page, search, filtroEstado]);

    useEffect(() => {
        loadEstado();
    }, []);
    useEffect(() => {
        loadHistorial();
    }, [page, search, filtroEstado]);

    /* ── handlers ──────────────────────────────────────────────────── */
    const onAperturaSuccess = (msg) => {
        setModal(null);
        showToast(msg);
        loadEstado();
        loadHistorial();
    };

    const onCierreSuccess = (msg) => {
        setModal(null);
        setSelectedId(null);
        showToast(msg);
        loadEstado();
        loadHistorial();
    };

    const openCierre = (id) => {
        setSelectedId(id);
        setModal("cierre");
    };
    const openDetalle = (id) => {
        setSelectedId(id);
        setModal("detalle");
    };
    const closeModal = () => {
        setModal(null);
        setSelectedId(null);
    };

    /* ── derived ───────────────────────────────────────────────────── */
    const cajasAbiertas = estado?.cajasAbiertas ?? [];
    const miCaja = cajasAbiertas.find((c) => c.UsuarioId == userId);

    /* ── render ────────────────────────────────────────────────────── */
    return (
        <AdminLayout title="Gestión de Cajas" icon="bi bi-safe">
            {/* Modals */}
            {modal === "apertura" && (
                <ModalApertura
                    onClose={closeModal}
                    onSuccess={onAperturaSuccess}
                />
            )}
            {modal === "cierre" && selectedId && (
                <ModalCierre
                    sesionId={selectedId}
                    onClose={closeModal}
                    onSuccess={onCierreSuccess}
                />
            )}
            {modal === "detalle" && selectedId && (
                <ModalDetalle sesionId={selectedId} onClose={closeModal} />
            )}

            {/* Overlays */}
            {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
            {confirm && (
                <Confirm
                    msg={confirm.msg}
                    onConfirm={confirm.fn}
                    onCancel={() => setConfirm(null)}
                />
            )}

            <div className="space-y-6">
                {/* ── Live status panel ────────────────────────────── */}
                {loading ? (
                    <LoadingCard />
                ) : isAdmin ? (
                    <AdminStatusPanel
                        cajasAbiertas={cajasAbiertas}
                        saldoTotal={estado?.saldoTotal ?? 0}
                        onAbrir={() => setModal("apertura")}
                        onCerrar={openCierre}
                        onDetalle={openDetalle}
                    />
                ) : (
                    <WorkerStatusPanel
                        miCaja={miCaja}
                        onCerrar={openCierre}
                        onDetalle={openDetalle}
                    />
                )}

                {/* ── History table ─────────────────────────────────── */}
                <HistorialTable
                    sesiones={sesiones}
                    meta={meta}
                    page={page}
                    loading={loadingHist}
                    search={search}
                    filtroEstado={filtroEstado}
                    isAdmin={isAdmin}
                    userId={userId}
                    onSearch={(v) => {
                        setSearch(v);
                        setPage(1);
                    }}
                    onFiltro={(v) => {
                        setFiltro(v);
                        setPage(1);
                    }}
                    onPage={setPage}
                    onDetalle={openDetalle}
                    onCerrar={openCierre}
                />
            </div>
        </AdminLayout>
    );
}

/* ── Sub-panels ─────────────────────────────────────────────────────── */
function LoadingCard() {
    return (
        <div
            className="bg-white rounded-2xl p-12 text-center"
            style={{ border: `1px solid ${C.border}` }}
        >
            <i
                className="bi bi-hourglass-split text-3xl"
                style={{ color: C.accent }}
            />
            <p className="text-sm mt-2" style={{ color: C.textMuted }}>
                Cargando estado de cajas...
            </p>
        </div>
    );
}

function AdminStatusPanel({
    cajasAbiertas,
    saldoTotal,
    onAbrir,
    onCerrar,
    onDetalle,
}) {
    return (
        <div className="space-y-4">
            {/* Header with summary stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                    {
                        icon: "bi-safe",
                        label: "Cajas Abiertas",
                        value: cajasAbiertas.length,
                        unit:
                            cajasAbiertas.length === 1
                                ? "sesión activa"
                                : "sesiones activas",
                        color: cajasAbiertas.length > 0 ? C.green : C.textMuted,
                        bg: cajasAbiertas.length > 0 ? C.greenSoft : "#f1f5f9",
                    },
                    {
                        icon: "bi-wallet2",
                        label: "Saldo Total en Caja",
                        value: `S/ ${Number(saldoTotal).toFixed(2)}`,
                        unit: "en todas las cajas",
                        color: "#0284c7",
                        bg: "#e0f2fe",
                    },
                    {
                        icon: "bi-people",
                        label: "Cajeros Activos",
                        value: cajasAbiertas.length,
                        unit: "trabajadores con caja",
                        color: C.blue,
                        bg: C.blueSoft,
                    },
                ].map((card) => (
                    <div
                        key={card.label}
                        className="bg-white rounded-2xl p-5 flex items-center gap-4"
                        style={{
                            border: `1px solid ${C.border}`,
                            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                        }}
                    >
                        <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                            style={{ background: card.bg }}
                        >
                            <i
                                className={`bi ${card.icon} text-xl`}
                                style={{ color: card.color }}
                            />
                        </div>
                        <div className="min-w-0">
                            <p
                                className="text-[0.68rem] font-bold uppercase tracking-wider m-0 mb-0.5"
                                style={{ color: C.textMuted }}
                            >
                                {card.label}
                            </p>
                            <p
                                className="font-black text-xl m-0"
                                style={{ color: card.color }}
                            >
                                {card.value}
                            </p>
                            <p
                                className="text-xs m-0"
                                style={{ color: C.textMuted }}
                            >
                                {card.unit}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Title row + action button */}
            <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                    <h3
                        className="text-base font-bold m-0"
                        style={{ color: C.text }}
                    >
                        Cajas Activas en Tiempo Real
                    </h3>
                    <p
                        className="text-xs m-0 mt-0.5"
                        style={{ color: C.textMuted }}
                    >
                        {cajasAbiertas.length === 0
                            ? "No hay cajas abiertas. Abre una para comenzar operaciones."
                            : `${cajasAbiertas.length} caja${cajasAbiertas.length > 1 ? "s" : ""} en operación`}
                    </p>
                </div>
                <button
                    onClick={onAbrir}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90"
                    style={{
                        background:
                            "linear-gradient(135deg,#38bdf8 0%,#0284c7 100%)",
                        boxShadow: "0 4px 15px rgba(56, 189, 248, 0.35)",
                    }}
                >
                    <i className="bi bi-plus-circle-fill" />
                    Abrir Nueva Caja
                </button>
            </div>

            {/* Cards grid */}
            {cajasAbiertas.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {cajasAbiertas.map((caja) => (
                        <CajaCard
                            key={caja.CajaSesionId}
                            caja={caja}
                            onCerrar={onCerrar}
                            onDetalle={onDetalle}
                        />
                    ))}
                </div>
            ) : (
                <div
                    className="bg-white rounded-2xl p-10 text-center"
                    style={{ border: `2px dashed ${C.border}` }}
                >
                    <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                        style={{ background: C.accentSoft }}
                    >
                        <i
                            className="bi bi-safe text-3xl"
                            style={{ color: C.accent }}
                        />
                    </div>
                    <h4
                        className="font-bold text-base mb-1"
                        style={{ color: C.text }}
                    >
                        Sin Cajas Abiertas
                    </h4>
                    <p className="text-sm mb-5" style={{ color: C.textMuted }}>
                        No hay sesiones activas. Abre una caja para habilitar
                        las operaciones del día.
                    </p>
                    <button
                        onClick={onAbrir}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold border-none cursor-pointer transition-all hover:opacity-90"
                        style={{
                            background:
                                "linear-gradient(135deg,#38bdf8,#0284c7)",
                        }}
                    >
                        <i className="bi bi-plus-circle-fill" />
                        Abrir Primera Caja
                    </button>
                </div>
            )}
        </div>
    );
}

function WorkerStatusPanel({ miCaja, onCerrar, onDetalle }) {
    if (!miCaja)
        return (
            <div
                className="bg-white rounded-2xl p-10 text-center"
                style={{
                    border: `1px solid ${C.border}`,
                    borderTop: `4px solid ${C.amber}`,
                }}
            >
                <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: C.amberSoft }}
                >
                    <i
                        className="bi bi-exclamation-triangle-fill text-3xl"
                        style={{ color: C.amber }}
                    />
                </div>
                <h4
                    className="font-bold text-lg mb-1"
                    style={{ color: C.text }}
                >
                    Sin Caja Asignada
                </h4>
                <p className="text-sm" style={{ color: C.textMuted }}>
                    No tienes una caja abierta. Contacta al administrador para
                    iniciar operaciones.
                </p>
            </div>
        );

    return (
        <div
            className="bg-white rounded-2xl overflow-hidden"
            style={{
                border: `1px solid ${C.border}`,
                borderTop: `4px solid ${C.green}`,
                boxShadow: "0 4px 20px rgba(16,185,129,0.08)",
            }}
        >
            <div className="p-6">
                <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center"
                            style={{ background: C.greenSoft }}
                        >
                            <i
                                className="bi bi-safe-fill text-2xl"
                                style={{ color: C.green }}
                            />
                        </div>
                        <div>
                            <h3
                                className="font-bold text-lg m-0"
                                style={{ color: C.text }}
                            >
                                Mi Caja
                            </h3>
                            <p
                                className="text-sm m-0"
                                style={{ color: C.textMuted }}
                            >
                                Abierta desde {fmtDate(miCaja.FechaApertura)}
                            </p>
                        </div>
                    </div>
                    <EstadoBadge estado={miCaja.Estado} />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                    {[
                        {
                            label: "Monto Apertura",
                            value: fmt(miCaja.MontoApertura),
                            icon: "bi-safe",
                            color: C.accent,
                        },
                        {
                            label: "Ingresos",
                            value: fmt(miCaja.TotalIngresos),
                            icon: "bi-arrow-down-circle",
                            color: C.green,
                        },
                        {
                            label: "Egresos",
                            value: fmt(miCaja.TotalEgresos),
                            icon: "bi-arrow-up-circle",
                            color: C.red,
                        },
                        {
                            label: "Saldo Actual",
                            value: fmt(miCaja.SaldoActual),
                            icon: "bi-wallet2",
                            color: C.blue,
                        },
                    ].map((card) => (
                        <div
                            key={card.label}
                            className="rounded-xl p-4"
                            style={{
                                background: "#f8fafc",
                                border: `1px solid ${C.border}`,
                            }}
                        >
                            <div className="flex items-center gap-1.5 mb-2">
                                <i
                                    className={`bi ${card.icon} text-xs`}
                                    style={{ color: card.color }}
                                />
                                <p
                                    className="text-[0.65rem] font-bold uppercase tracking-wider m-0"
                                    style={{ color: C.textMuted }}
                                >
                                    {card.label}
                                </p>
                            </div>
                            <p
                                className="font-black text-base m-0"
                                style={{ color: card.color }}
                            >
                                {card.value}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="flex gap-3 justify-end flex-wrap">
                    <button
                        onClick={() => onDetalle(miCaja.CajaSesionId)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border cursor-pointer transition-colors hover:bg-[#f1f5f9]"
                        style={{
                            border: `1px solid ${C.border}`,
                            color: C.textMid,
                            background: "white",
                        }}
                    >
                        <i className="bi bi-eye" />
                        Ver Detalle
                    </button>
                    <button
                        onClick={() => onCerrar(miCaja.CajaSesionId)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer transition-all hover:opacity-90"
                        style={{
                            background: `linear-gradient(135deg, ${C.red} 0%, #dc2626 100%)`,
                            boxShadow: "0 4px 14px rgba(239,68,68,0.25)",
                        }}
                    >
                        <i className="bi bi-lock-fill" />
                        Cerrar Mi Caja
                    </button>
                </div>
            </div>
        </div>
    );
}

/* ── History table ──────────────────────────────────────────────────── */
function HistorialTable({
    sesiones,
    meta,
    page,
    loading,
    search,
    filtroEstado,
    isAdmin,
    userId,
    onSearch,
    onFiltro,
    onPage,
    onDetalle,
    onCerrar,
}) {
    const cols = isAdmin
        ? [
              "#",
              "Cajero",
              "Apertura",
              "M. Inicial",
              "S. Sistema",
              "M. Real",
              "Diferencia",
              "Estado",
              "",
          ]
        : [
              "#",
              "Apertura",
              "M. Inicial",
              "S. Sistema",
              "M. Real",
              "Diferencia",
              "Estado",
              "",
          ];

    return (
        <div
            className="bg-white rounded-2xl overflow-hidden"
            style={{
                border: `1px solid ${C.border}`,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
        >
            {/* Table toolbar */}
            <div
                className="flex items-center justify-between flex-wrap gap-3 px-5 py-4"
                style={{ borderBottom: `1px solid ${C.border}` }}
            >
                <div>
                    <h3
                        className="text-base font-bold m-0"
                        style={{ color: C.text }}
                    >
                        Historial de Sesiones
                    </h3>
                    <p
                        className="text-xs m-0 mt-0.5"
                        style={{ color: C.textMuted }}
                    >
                        Registro completo de aperturas y cierres de caja
                    </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    <select
                        value={filtroEstado}
                        onChange={(e) => onFiltro(e.target.value)}
                        className="px-3 py-2 border border-[#e2e8f0] rounded-lg text-sm outline-none bg-white cursor-pointer"
                        style={{ color: C.textMid }}
                    >
                        <option value="Todos">Todos los estados</option>
                        <option value="Abierta">Abierta</option>
                        <option value="Cerrada">Cerrada</option>
                    </select>
                    <div className="relative">
                        <i
                            className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-xs"
                            style={{ color: C.textMuted }}
                        />
                        <input
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            placeholder="Buscar cajero..."
                            className="pl-8 pr-3 py-2 border border-[#e2e8f0] rounded-lg text-sm outline-none w-44"
                            style={{ color: C.textMid }}
                        />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table
                    className="w-full"
                    style={{ borderCollapse: "collapse" }}
                >
                    <thead>
                        <tr
                            style={{
                                background: "#f8fafc",
                                borderBottom: `1px solid ${C.border}`,
                            }}
                        >
                            {cols.map((h) => (
                                <th
                                    key={h}
                                    className="px-4 py-3 text-left whitespace-nowrap"
                                    style={{
                                        fontSize: "0.68rem",
                                        fontWeight: 700,
                                        letterSpacing: "0.05em",
                                        textTransform: "uppercase",
                                        color: C.textMuted,
                                    }}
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
                                    colSpan={cols.length}
                                    className="py-12 text-center"
                                >
                                    <i
                                        className="bi bi-hourglass-split text-2xl block mb-2"
                                        style={{ color: C.accent }}
                                    />
                                    <p
                                        className="text-sm m-0"
                                        style={{ color: C.textMuted }}
                                    >
                                        Cargando historial...
                                    </p>
                                </td>
                            </tr>
                        ) : sesiones.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={cols.length}
                                    className="py-14 text-center"
                                >
                                    <i
                                        className="bi bi-inbox text-4xl block mb-2 opacity-30"
                                        style={{ color: C.textMuted }}
                                    />
                                    <p
                                        className="text-sm m-0"
                                        style={{ color: C.textMuted }}
                                    >
                                        No hay sesiones registradas
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            sesiones.map((s) => {
                                const isOpen = s.Estado === "Abierta";
                                const dif = Number(s.Diferencia ?? 0);
                                const canClose =
                                    isOpen &&
                                    (isAdmin || s.UsuarioId == userId);

                                return (
                                    <tr
                                        key={s.CajaSesionId}
                                        style={{
                                            borderBottom: `1px solid #f1f5f9`,
                                        }}
                                        className="hover:bg-[#fafbfd] transition-colors"
                                    >
                                        <td
                                            className="px-4 py-3 font-mono text-sm"
                                            style={{ color: C.textMuted }}
                                        >
                                            #{s.CajaSesionId}
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-3">
                                                <p
                                                    className="text-sm font-semibold m-0 whitespace-nowrap"
                                                    style={{ color: C.text }}
                                                >
                                                    {s.NombreCompleto?.trim() ||
                                                        "—"}
                                                </p>
                                                <p
                                                    className="text-xs m-0"
                                                    style={{
                                                        color: C.textMuted,
                                                    }}
                                                >
                                                    {s.Username}
                                                </p>
                                            </td>
                                        )}
                                        <td
                                            className="px-4 py-3 text-sm whitespace-nowrap"
                                            style={{ color: C.textMid }}
                                        >
                                            {fmtDate(s.FechaApertura)}
                                        </td>
                                        <td
                                            className="px-4 py-3 text-sm font-semibold whitespace-nowrap"
                                            style={{ color: C.text }}
                                        >
                                            {fmt(s.MontoApertura)}
                                        </td>
                                        <td
                                            className="px-4 py-3 text-sm font-semibold whitespace-nowrap"
                                            style={{ color: C.text }}
                                        >
                                            {s.MontoCierreSistema != null ? (
                                                fmt(s.MontoCierreSistema)
                                            ) : (
                                                <span
                                                    style={{
                                                        color: C.textMuted,
                                                    }}
                                                    className="font-normal"
                                                >
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td
                                            className="px-4 py-3 text-sm font-semibold whitespace-nowrap"
                                            style={{ color: C.text }}
                                        >
                                            {s.MontoCierreReal != null ? (
                                                fmt(s.MontoCierreReal)
                                            ) : (
                                                <span
                                                    style={{
                                                        color: C.textMuted,
                                                    }}
                                                    className="font-normal"
                                                >
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {s.Diferencia != null ? (
                                                <span
                                                    className="text-sm font-bold"
                                                    style={{
                                                        color:
                                                            dif >= 0
                                                                ? C.green
                                                                : C.red,
                                                    }}
                                                >
                                                    {dif >= 0 ? "+" : ""}
                                                    {fmt(s.Diferencia)}
                                                </span>
                                            ) : (
                                                <span
                                                    className="text-sm"
                                                    style={{
                                                        color: C.textMuted,
                                                    }}
                                                >
                                                    —
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <EstadoBadge estado={s.Estado} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    onClick={() =>
                                                        onDetalle(
                                                            s.CajaSesionId,
                                                        )
                                                    }
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer transition-colors hover:bg-[#f1f5f9]"
                                                    style={{
                                                        border: `1px solid ${C.border}`,
                                                        background: "white",
                                                        color: C.textMuted,
                                                    }}
                                                    title="Ver detalle"
                                                >
                                                    <i className="bi bi-eye text-sm" />
                                                </button>
                                                {canClose && (
                                                    <button
                                                        onClick={() =>
                                                            onCerrar(
                                                                s.CajaSesionId,
                                                            )
                                                        }
                                                        className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer border-none transition-colors hover:opacity-80"
                                                        style={{
                                                            background:
                                                                C.redSoft,
                                                            color: C.red,
                                                        }}
                                                        title="Cerrar caja"
                                                    >
                                                        <i className="bi bi-lock text-sm" />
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
            {meta && meta.last_page > 1 && (
                <div
                    className="flex items-center justify-between px-5 py-4"
                    style={{ borderTop: `1px solid ${C.border}` }}
                >
                    <p className="text-xs m-0" style={{ color: C.textMuted }}>
                        Mostrando {meta.from ?? 0}–{meta.to ?? 0} de{" "}
                        {meta.total ?? 0} sesiones
                    </p>
                    <div className="flex gap-1.5">
                        <PaginationBtn
                            disabled={page === 1}
                            onClick={() => onPage((p) => p - 1)}
                            icon="bi-chevron-left"
                        />
                        {Array.from(
                            { length: Math.min(5, meta.last_page) },
                            (_, i) => {
                                const p = i + Math.max(1, page - 2);
                                if (p > meta.last_page) return null;
                                return (
                                    <button
                                        key={p}
                                        onClick={() => onPage(p)}
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-semibold border cursor-pointer transition-all"
                                        style={{
                                            border: `1px solid ${p === page ? C.accent : C.border}`,
                                            background:
                                                p === page ? C.accent : "white",
                                            color:
                                                p === page
                                                    ? "white"
                                                    : C.textMid,
                                        }}
                                    >
                                        {p}
                                    </button>
                                );
                            },
                        )}
                        <PaginationBtn
                            disabled={page === meta.last_page}
                            onClick={() => onPage((p) => p + 1)}
                            icon="bi-chevron-right"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

function PaginationBtn({ disabled, onClick, icon }) {
    return (
        <button
            disabled={disabled}
            onClick={onClick}
            className="w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f1f5f9]"
            style={{
                border: `1px solid ${C.border}`,
                background: "white",
                color: C.textMid,
            }}
        >
            <i className={`bi ${icon} text-xs`} />
        </button>
    );
}
