import { useState, useEffect, useCallback, useRef } from 'react';
import AdminLayout from '../../Layout/AdminLayout';
import api from '../../../Services/api';

/* ─── Constantes SUNAT ──────────────────────────────────────────── */
const TIPO_LABEL = { 1: 'Boleta', 2: 'Factura' };
const TIPO_BADGE = {
    1: { cls: 'bg-blue-50 text-blue-700 border-blue-200',   dot: 'bg-blue-500' },
    2: { cls: 'bg-purple-50 text-purple-700 border-purple-200', dot: 'bg-purple-500' },
};
const ESTADO_BADGE = {
    Aceptado:  { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    Pendiente: { cls: 'bg-amber-50  text-amber-700  border-amber-200',    dot: 'bg-amber-400' },
    Rechazado: { cls: 'bg-red-50    text-red-700    border-red-200',       dot: 'bg-red-500' },
    Error:     { cls: 'bg-red-50    text-red-700    border-red-200',       dot: 'bg-red-500' },
    Anulado:   { cls: 'bg-slate-100 text-slate-500  border-slate-200',     dot: 'bg-slate-400' },
};

const MOTIVOS_NC = [
    { code: '01', label: 'Anulación de la operación',      desc: 'Cancela totalmente el comprobante. El documento queda sin efecto ante SUNAT.',               impact: 'Anula total',  ic: 'red'   },
    { code: '02', label: 'Anulación por error en el RUC',  desc: 'Corrige el RUC o DNI del cliente consignado en el comprobante original.',                   impact: 'Anula total',  ic: 'red'   },
    { code: '03', label: 'Corrección en la descripción',   desc: 'Corrige un error en la descripción de los bienes o servicios facturados.',                   impact: 'Corrección',   ic: 'blue'  },
    { code: '04', label: 'Descuento global',               desc: 'Aplica un descuento sobre el monto total del comprobante original.',                         impact: 'Descuento',    ic: 'amber' },
    { code: '05', label: 'Descuento por ítem',             desc: 'Aplica un descuento sobre uno o más ítems específicos del comprobante.',                     impact: 'Descuento',    ic: 'amber' },
    { code: '06', label: 'Devolución total',               desc: 'El cliente devuelve todos los productos. La operación queda sin efecto ante SUNAT.',          impact: 'Anula total',  ic: 'red'   },
    { code: '07', label: 'Devolución por ítem',            desc: 'El cliente devuelve parte de los bienes. Solo se anula el valor de los ítems devueltos.',     impact: 'Parcial',      ic: 'amber' },
    { code: '08', label: 'Bonificación',                   desc: 'Se otorga una bonificación adicional al cliente no contemplada en el comprobante original.',  impact: 'Reducción',    ic: 'amber' },
    { code: '09', label: 'Disminución en el valor',        desc: 'Reduce el precio o valor de los bienes o servicios pactados en el comprobante.',              impact: 'Reducción',    ic: 'amber' },
    { code: '10', label: 'Otros conceptos',                desc: 'Otros motivos de crédito no comprendidos en los códigos SUNAT anteriores.',                  impact: 'Crédito',      ic: 'slate' },
];

const MOTIVOS_ND = [
    { code: '01', label: 'Intereses por mora',             desc: 'Se cobran intereses adicionales al cliente por pago fuera del plazo acordado.',              impact: 'Cargo mora',   ic: 'red'   },
    { code: '02', label: 'Aumento en el valor',            desc: 'Se incrementa el valor de los bienes o servicios facturados en el comprobante original.',    impact: 'Cargo valor',  ic: 'amber' },
    { code: '03', label: 'Penalidades / otros conceptos',  desc: 'Se aplican penalidades contractuales u otros cargos adicionales al cliente.',                impact: 'Penalidad',    ic: 'amber' },
];

const IMPACT_CLS = {
    red:   'bg-red-50 text-red-700 border-red-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    blue:  'bg-blue-50 text-blue-700 border-blue-200',
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
};

/* ─── Utilidades ────────────────────────────────────────────────── */
const money = (v) => `S/ ${parseFloat(v || 0).toFixed(2)}`;

function inputCls(extra = '') {
    return `w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 outline-none
            focus:border-[#00a9d6] focus:ring-2 focus:ring-[#00a9d6]/20 transition-all placeholder:text-slate-300 ${extra}`;
}

/* ─── PDF Viewer Modal ──────────────────────────────────────────── */
function PdfModal({ row, onClose }) {
    const iframeRef = useRef(null);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const h = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [onClose]);

    const handlePrint = () => {
        try { iframeRef.current?.contentWindow?.print(); }
        catch { window.open(row.UrlPdf, '_blank'); }
    };

    const eb = ESTADO_BADGE[row.Estado];
    const tb = TIPO_BADGE[row.TipoComprobante];

    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                 style={{ width: 'min(940px,96vw)', height: 'min(90vh,840px)' }}>
                <div className="flex items-center gap-3 px-5 py-4 shrink-0"
                     style={{ background: 'linear-gradient(100deg,#0b1120,#132038)', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                         style={{ background:'rgba(254,86,17,0.15)', border:'1px solid rgba(254,86,17,0.3)' }}>
                        <i className="bi bi-file-earmark-pdf text-[#fe5611] text-lg" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-sm">
                            {TIPO_LABEL[row.TipoComprobante]}&nbsp;
                            <span className="font-mono">{row.Serie}-{row.Numero}</span>
                        </p>
                        <p className="text-slate-400 text-xs truncate mt-0.5">{row.ClienteNombre} · {row.TipoDocumento}: {row.ClienteDocumento}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        {tb && <span className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${tb.cls}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${tb.dot}`} />{TIPO_LABEL[row.TipoComprobante]}
                        </span>}
                        {eb && <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${eb.cls}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${eb.dot}`} />{row.Estado}
                        </span>}
                        <DarkBtn onClick={onClose}><i className="bi bi-x-lg text-sm" /></DarkBtn>
                    </div>
                </div>

                <div className="flex-1 overflow-hidden relative bg-slate-200">
                    {row.UrlPdf ? (
                        <>
                            {!loaded && <Spinner label="Cargando PDF…" />}
                            <iframe ref={iframeRef} src={row.UrlPdf} className="w-full h-full border-none"
                                    title={`${row.Serie}-${row.Numero}`} onLoad={() => setLoaded(true)} />
                        </>
                    ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-slate-400">
                            <i className="bi bi-file-earmark-pdf text-5xl mb-3 opacity-20" style={{ color:'#fe5611' }} />
                            <p className="text-sm font-semibold text-slate-500">PDF no disponible</p>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2 px-5 py-3.5 shrink-0 border-t border-slate-100 bg-slate-50">
                    <div className="flex-1 text-sm">
                        <span className="font-black text-slate-800">{money(row.Total)}</span>
                        <span className="text-slate-300 mx-2">·</span>
                        <span className="text-slate-400 text-xs">{row.CreatedAt?.slice(0,10)}</span>
                    </div>
                    {row.UrlPdf && <>
                        <a href={row.UrlPdf} download target="_blank" rel="noopener noreferrer"
                           className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold no-underline"
                           style={{ background:'linear-gradient(135deg,#0096bd,#00a9d6)', color:'#fff', boxShadow:'0 2px 8px rgba(0,169,214,0.3)' }}>
                            <i className="bi bi-download text-xs" /> Descargar
                        </a>
                        <GrayBtn onClick={handlePrint}><i className="bi bi-printer text-xs" /> Imprimir</GrayBtn>
                    </>}
                    {row.UrlXml && (
                        <a href={row.UrlXml} target="_blank" rel="noopener noreferrer"
                           className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold no-underline bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors">
                            <i className="bi bi-file-earmark-code text-xs" /> Ver XML
                        </a>
                    )}
                    <GrayBtn onClick={onClose}><i className="bi bi-x text-sm" /> Cerrar</GrayBtn>
                </div>
            </div>
        </ModalOverlay>
    );
}

/* ─── Modal Anulación ───────────────────────────────────────────── */
function AnularModal({ row, onClose, onSuccess }) {
    const [motivo, setMotivo] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError]     = useState('');
    const esBoleta = (int) => parseInt(row.TipoComprobante) === 1;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!motivo.trim()) { setError('Ingresa el motivo de anulación.'); return; }
        setLoading(true); setError('');
        try {
            const { data } = await api.post(`/admin/comprobantes/${row.ComprobanteElectronicoId}/anular`, { motivo });
            onSuccess(data.mensaje);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al procesar la anulación.');
        }
        setLoading(false);
    };

    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                {/* Header rojo */}
                <div className="px-6 py-5" style={{ background:'linear-gradient(135deg,#7f1d1d,#dc2626)' }}>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-white/15">
                            <i className="bi bi-x-circle-fill text-white text-lg" />
                        </div>
                        <h2 className="text-white font-bold text-base">Anular Comprobante</h2>
                    </div>
                    <p className="text-red-200 text-xs ml-12">
                        {parseInt(row.TipoComprobante) === 1
                            ? 'Se enviará una Comunicación de Baja a SUNAT.'
                            : 'Para facturas se recomienda emitir una Nota de Crédito (motivo 01).'}
                    </p>
                </div>

                {/* Info comprobante */}
                <div className="mx-6 mt-4 mb-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-200 flex items-center justify-center">
                            <i className="bi bi-receipt text-slate-500 text-sm" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800 text-sm font-mono">
                                {TIPO_LABEL[row.TipoComprobante]} {row.Serie}-{row.Numero}
                            </p>
                            <p className="text-slate-500 text-xs">{row.ClienteNombre} · {money(row.Total)}</p>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="px-6 pb-6">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                        Motivo de anulación <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        value={motivo} onChange={e => setMotivo(e.target.value)}
                        rows={3} maxLength={200}
                        placeholder="Ej: Error en los datos del cliente"
                        className={inputCls()}
                    />
                    <p className="text-slate-300 text-xs mt-1 text-right">{motivo.length}/200</p>

                    {error && <ErrorMsg msg={error} />}

                    <div className="flex gap-2 mt-4">
                        <GrayBtn onClick={onClose} type="button" full>Cancelar</GrayBtn>
                        <button type="submit" disabled={loading}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white border-none cursor-pointer disabled:opacity-60 transition-all"
                                style={{ background:'linear-gradient(135deg,#dc2626,#991b1b)' }}>
                            {loading ? <><i className="bi bi-arrow-repeat animate-spin" /> Anulando…</> : <><i className="bi bi-x-circle" /> Confirmar Anulación</>}
                        </button>
                    </div>
                </form>
            </div>
        </ModalOverlay>
    );
}

/* ─── Modal Nota de Crédito ─────────────────────────────────────── */
function NotaCreditoModal({ row, onClose, onSuccess }) {
    const [motCod, setMotCod] = useState('01');
    const [items, setItems]   = useState([{ descripcion: '', cantidad: 1, precio_unitario: '' }]);
    const [loading, setLoading] = useState(false);
    const [error, setError]   = useState('');
    const [result, setResult] = useState(null);
    const [pdfLoaded, setPdfLoaded] = useState(false);
    const iframeRef = useRef(null);

    const selMotivo = MOTIVOS_NC.find(m => m.code === motCod);
    const total = items.reduce((s, it) => s + (parseFloat(it.cantidad)||0)*(parseFloat(it.precio_unitario)||0), 0);
    const subtotal = total / 1.18;
    const igv = total - subtotal;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validItems = items.filter(it => it.descripcion && it.cantidad > 0 && it.precio_unitario > 0);
        if (!validItems.length) { setError('Agrega al menos un ítem válido.'); return; }
        setLoading(true); setError('');
        try {
            const { data } = await api.post(
                `/admin/comprobantes/${row.ComprobanteElectronicoId}/nota-credito`,
                { motivo_codigo: motCod, motivo_descripcion: selMotivo?.label ?? '', items: validItems }
            );
            setResult(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al emitir la nota de crédito.');
        }
        setLoading(false);
    };

    /* ── Vista PDF después de emitir ── */
    if (result) {
        const nota = result.nota;
        const pdfUrl = nota?.UrlPdf || (nota?.NotaId ? `/api/admin/notas/${nota.NotaId}/pdf` : null);
        const handleClose = () => { onSuccess(result.mensaje); onClose(); };
        return (
            <ModalOverlay onClose={handleClose}>
                <div className="bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                     style={{ width:'min(920px,96vw)', height:'min(90vh,820px)' }}>
                    {/* Header */}
                    <div className="flex items-center gap-3 px-5 py-4 shrink-0"
                         style={{ background:'linear-gradient(135deg,#064e3b,#059669)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
                        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                            <i className="bi bi-file-earmark-check-fill text-white text-xl" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white font-bold text-sm">Nota de Crédito emitida correctamente</p>
                            <p className="text-emerald-200 text-xs font-mono mt-0.5">
                                {nota?.Serie}-{nota?.Numero} &nbsp;·&nbsp; {nota?.Estado} &nbsp;·&nbsp;
                                <span className="font-semibold">{TIPO_LABEL[row.TipoComprobante]} {row.Serie}-{row.Numero}</span>
                            </p>
                        </div>
                        <span className="text-white font-black text-xl shrink-0">{money(nota?.Total)}</span>
                        <DarkBtn onClick={handleClose}><i className="bi bi-x-lg text-sm" /></DarkBtn>
                    </div>

                    {/* Motivo summary strip */}
                    <div className="px-5 py-2.5 bg-emerald-50 border-b border-emerald-100 flex items-center gap-3 shrink-0">
                        <span className="font-mono font-black text-emerald-700 text-xs bg-emerald-100 px-2 py-0.5 rounded-lg">{selMotivo?.code}</span>
                        <span className="text-emerald-800 font-semibold text-xs">{selMotivo?.label}</span>
                        <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full border ${IMPACT_CLS[selMotivo?.ic] || IMPACT_CLS.slate}`}>{selMotivo?.impact}</span>
                    </div>

                    {/* PDF viewer */}
                    <div className="flex-1 overflow-hidden relative bg-slate-200">
                        {pdfUrl ? (
                            <>
                                {!pdfLoaded && <Spinner label="Generando documento PDF…" />}
                                <iframe ref={iframeRef} src={pdfUrl} title={`${nota?.Serie}-${nota?.Numero}`}
                                        className="w-full h-full border-none"
                                        onLoad={() => setPdfLoaded(true)} />
                            </>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-center p-8">
                                <i className="bi bi-file-earmark-check-fill text-6xl mb-4 opacity-60" style={{ color:'#059669' }} />
                                <p className="font-black text-slate-800 text-xl mb-2">Nota emitida</p>
                                <p className="text-slate-500 text-sm">{result.mensaje}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex flex-wrap items-center gap-2 px-5 py-3.5 border-t border-slate-100 bg-slate-50 shrink-0">
                        <p className="flex-1 text-xs text-slate-500 truncate">{result.mensaje}</p>
                        {pdfUrl && <>
                            <a href={pdfUrl} download target="_blank" rel="noopener noreferrer"
                               className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold no-underline text-white"
                               style={{ background:'linear-gradient(135deg,#0096bd,#00a9d6)', boxShadow:'0 2px 8px rgba(0,169,214,0.3)' }}>
                                <i className="bi bi-download text-xs" /> Descargar
                            </a>
                            <GrayBtn onClick={() => { try { iframeRef.current?.contentWindow?.print(); } catch { window.open(pdfUrl,'_blank'); } }}>
                                <i className="bi bi-printer text-xs" /> Imprimir
                            </GrayBtn>
                        </>}
                        {nota?.UrlXml && (
                            <a href={nota.UrlXml} target="_blank" rel="noopener noreferrer"
                               className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold no-underline bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors">
                                <i className="bi bi-file-earmark-code text-xs" /> Ver XML
                            </a>
                        )}
                        <GrayBtn onClick={handleClose}><i className="bi bi-check text-sm" /> Cerrar</GrayBtn>
                    </div>
                </div>
            </ModalOverlay>
        );
    }

    /* ── Formulario de emisión ── */
    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[94vh] flex flex-col">
                {/* Header */}
                <div className="px-6 py-5 shrink-0" style={{ background:'linear-gradient(135deg,#064e3b,#059669)' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                            <i className="bi bi-file-earmark-minus-fill text-white text-lg" />
                        </div>
                        <div>
                            <h2 className="text-white font-bold text-base">Nota de Crédito Electrónica</h2>
                            <p className="text-emerald-200 text-xs">
                                Tipo doc. 07 — Serie {parseInt(row.TipoComprobante) === 1 ? 'BC01' : 'FC01'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                    <div className="px-6 pt-4">
                        <ComprobanteRef row={row} color="emerald" />
                    </div>

                    <form id="ncForm" onSubmit={handleSubmit} className="px-6 pb-6 pt-3 space-y-4">

                        {/* Motivo cards */}
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                                Motivo SUNAT <span className="text-red-500">*</span>
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {MOTIVOS_NC.map(m => {
                                    const sel = motCod === m.code;
                                    return (
                                        <button key={m.code} type="button" onClick={() => setMotCod(m.code)}
                                                className={`text-left p-3 rounded-xl border-2 cursor-pointer transition-all ${sel ? 'border-emerald-400 bg-emerald-50' : 'border-slate-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/40'}`}>
                                            <div className="flex items-center justify-between gap-1 mb-1.5">
                                                <span className="font-mono font-black text-xs text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-lg">{m.code}</span>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${IMPACT_CLS[m.ic]}`}>{m.impact}</span>
                                            </div>
                                            <p className="font-bold text-slate-800 text-xs leading-tight">{m.label}</p>
                                            {sel && <p className="text-slate-500 text-[10px] leading-snug mt-1.5 border-t border-emerald-100 pt-1.5">{m.desc}</p>}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Aviso legal según motivo */}
                        {selMotivo && (
                            <div className={`flex gap-2.5 p-3 rounded-xl border ${selMotivo.ic === 'red' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'}`}>
                                <i className={`bi bi-info-circle-fill shrink-0 mt-0.5 text-sm ${selMotivo.ic === 'red' ? 'text-red-500' : 'text-amber-500'}`} />
                                <div>
                                    <p className={`text-xs font-bold mb-0.5 ${selMotivo.ic === 'red' ? 'text-red-700' : 'text-amber-700'}`}>
                                        Efecto legal (SUNAT)
                                    </p>
                                    <p className={`text-xs ${selMotivo.ic === 'red' ? 'text-red-600' : 'text-amber-600'}`}>
                                        {selMotivo.desc}
                                        {(motCod === '01' || motCod === '06') && ' El comprobante original quedará registrado como Anulado.'}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Items */}
                        <ItemsEditor items={items} setItems={setItems} label="Ítems a acreditar (precio con IGV)" />

                        {/* Total preview */}
                        <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-emerald-600 font-semibold">Total Nota de Crédito</p>
                                    <p className="text-[10px] text-emerald-500 mt-0.5">
                                        Subtotal: {money(subtotal)} + IGV 18%: {money(igv)}
                                    </p>
                                </div>
                                <span className="text-emerald-800 font-black text-2xl">{money(total)}</span>
                            </div>
                        </div>

                        {error && <ErrorMsg msg={error} />}
                    </form>
                </div>

                {/* Footer */}
                <div className="flex gap-2 px-6 py-4 border-t border-slate-100 shrink-0">
                    <GrayBtn onClick={onClose} full>Cancelar</GrayBtn>
                    <button form="ncForm" type="submit" disabled={loading}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white border-none cursor-pointer disabled:opacity-60 transition-all"
                            style={{ background:'linear-gradient(135deg,#059669,#065f46)' }}>
                        {loading
                            ? <><i className="bi bi-arrow-repeat animate-spin" /> Emitiendo…</>
                            : <><i className="bi bi-file-earmark-plus" /> Emitir Nota de Crédito</>}
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
}

/* ─── Modal Nota de Débito ──────────────────────────────────────── */
function NotaDebitoModal({ row, onClose, onSuccess }) {
    const [motCod, setMotCod] = useState('01');
    const [items, setItems]   = useState([{ descripcion: '', cantidad: 1, precio_unitario: '' }]);
    const [loading, setLoading] = useState(false);
    const [error, setError]   = useState('');
    const [result, setResult] = useState(null);
    const [pdfLoaded, setPdfLoaded] = useState(false);
    const iframeRef = useRef(null);

    const selMotivo = MOTIVOS_ND.find(m => m.code === motCod);
    const total = items.reduce((s, it) => s + (parseFloat(it.cantidad)||0)*(parseFloat(it.precio_unitario)||0), 0);
    const subtotal = total / 1.18;
    const igv = total - subtotal;

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validItems = items.filter(it => it.descripcion && it.cantidad > 0 && it.precio_unitario > 0);
        if (!validItems.length) { setError('Agrega al menos un ítem válido.'); return; }
        setLoading(true); setError('');
        try {
            const { data } = await api.post(
                `/admin/comprobantes/${row.ComprobanteElectronicoId}/nota-debito`,
                { motivo_codigo: motCod, motivo_descripcion: selMotivo?.label ?? '', items: validItems }
            );
            setResult(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al emitir la nota de débito.');
        }
        setLoading(false);
    };

    /* ── Vista PDF después de emitir ── */
    if (result) {
        const nota = result.nota;
        const pdfUrl = nota?.UrlPdf || (nota?.NotaId ? `/api/admin/notas/${nota.NotaId}/pdf` : null);
        const handleClose = () => { onSuccess(result.mensaje); onClose(); };
        return (
            <ModalOverlay onClose={handleClose}>
                <div className="bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                     style={{ width:'min(920px,96vw)', height:'min(90vh,820px)' }}>
                    {/* Header */}
                    <div className="flex items-center gap-3 px-5 py-4 shrink-0"
                         style={{ background:'linear-gradient(135deg,#78350f,#d97706)', borderBottom:'1px solid rgba(255,255,255,0.1)' }}>
                        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                            <i className="bi bi-file-earmark-check-fill text-white text-xl" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-white font-bold text-sm">Nota de Débito emitida correctamente</p>
                            <p className="text-amber-200 text-xs font-mono mt-0.5">
                                {nota?.Serie}-{nota?.Numero} &nbsp;·&nbsp; {nota?.Estado} &nbsp;·&nbsp;
                                <span className="font-semibold">{TIPO_LABEL[row.TipoComprobante]} {row.Serie}-{row.Numero}</span>
                            </p>
                        </div>
                        <span className="text-white font-black text-xl shrink-0">{money(nota?.Total)}</span>
                        <DarkBtn onClick={handleClose}><i className="bi bi-x-lg text-sm" /></DarkBtn>
                    </div>

                    {/* Motivo summary strip */}
                    <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-100 flex items-center gap-3 shrink-0">
                        <span className="font-mono font-black text-amber-700 text-xs bg-amber-100 px-2 py-0.5 rounded-lg">{selMotivo?.code}</span>
                        <span className="text-amber-800 font-semibold text-xs">{selMotivo?.label}</span>
                        <span className={`ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full border ${IMPACT_CLS[selMotivo?.ic] || IMPACT_CLS.slate}`}>{selMotivo?.impact}</span>
                    </div>

                    {/* PDF viewer */}
                    <div className="flex-1 overflow-hidden relative bg-slate-200">
                        {pdfUrl ? (
                            <>
                                {!pdfLoaded && <Spinner label="Generando documento PDF…" />}
                                <iframe ref={iframeRef} src={pdfUrl} title={`${nota?.Serie}-${nota?.Numero}`}
                                        className="w-full h-full border-none"
                                        onLoad={() => setPdfLoaded(true)} />
                            </>
                        ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 text-center p-8">
                                <i className="bi bi-file-earmark-check-fill text-6xl mb-4 opacity-60" style={{ color:'#d97706' }} />
                                <p className="font-black text-slate-800 text-xl mb-2">Nota emitida</p>
                                <p className="text-slate-500 text-sm">{result.mensaje}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex flex-wrap items-center gap-2 px-5 py-3.5 border-t border-slate-100 bg-slate-50 shrink-0">
                        <p className="flex-1 text-xs text-slate-500 truncate">{result.mensaje}</p>
                        {pdfUrl && <>
                            <a href={pdfUrl} download target="_blank" rel="noopener noreferrer"
                               className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold no-underline text-white"
                               style={{ background:'linear-gradient(135deg,#0096bd,#00a9d6)', boxShadow:'0 2px 8px rgba(0,169,214,0.3)' }}>
                                <i className="bi bi-download text-xs" /> Descargar
                            </a>
                            <GrayBtn onClick={() => { try { iframeRef.current?.contentWindow?.print(); } catch { window.open(pdfUrl,'_blank'); } }}>
                                <i className="bi bi-printer text-xs" /> Imprimir
                            </GrayBtn>
                        </>}
                        {nota?.UrlXml && (
                            <a href={nota.UrlXml} target="_blank" rel="noopener noreferrer"
                               className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold no-underline bg-slate-200 text-slate-600 hover:bg-slate-300 transition-colors">
                                <i className="bi bi-file-earmark-code text-xs" /> Ver XML
                            </a>
                        )}
                        <GrayBtn onClick={handleClose}><i className="bi bi-check text-sm" /> Cerrar</GrayBtn>
                    </div>
                </div>
            </ModalOverlay>
        );
    }

    /* ── Formulario de emisión ── */
    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[94vh] flex flex-col">
                {/* Header */}
                <div className="px-6 py-5 shrink-0" style={{ background:'linear-gradient(135deg,#78350f,#d97706)' }}>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                            <i className="bi bi-file-earmark-plus-fill text-white text-lg" />
                        </div>
                        <div>
                            <h2 className="text-white font-bold text-base">Nota de Débito Electrónica</h2>
                            <p className="text-amber-200 text-xs">
                                Tipo doc. 08 — Serie {parseInt(row.TipoComprobante) === 1 ? 'BD01' : 'FD01'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                    <div className="px-6 pt-4">
                        <ComprobanteRef row={row} color="amber" />
                    </div>

                    <form id="ndForm" onSubmit={handleSubmit} className="px-6 pb-6 pt-3 space-y-4">

                        {/* Motivo cards — 1 column (3 items) */}
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                                Motivo SUNAT <span className="text-red-500">*</span>
                            </p>
                            <div className="flex flex-col gap-2">
                                {MOTIVOS_ND.map(m => {
                                    const sel = motCod === m.code;
                                    return (
                                        <button key={m.code} type="button" onClick={() => setMotCod(m.code)}
                                                className={`text-left p-3 rounded-xl border-2 cursor-pointer transition-all ${sel ? 'border-amber-400 bg-amber-50' : 'border-slate-100 bg-white hover:border-amber-200 hover:bg-amber-50/40'}`}>
                                            <div className="flex items-center gap-3">
                                                <span className="font-mono font-black text-xs text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-lg shrink-0">{m.code}</span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-slate-800 text-xs">{m.label}</p>
                                                    {sel && <p className="text-slate-500 text-[10px] leading-snug mt-1">{m.desc}</p>}
                                                </div>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${IMPACT_CLS[m.ic]}`}>{m.impact}</span>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Aviso legal */}
                        {selMotivo && (
                            <div className="flex gap-2.5 p-3 rounded-xl border bg-amber-50 border-amber-100">
                                <i className="bi bi-exclamation-triangle-fill text-amber-500 shrink-0 mt-0.5 text-sm" />
                                <div>
                                    <p className="text-xs font-bold text-amber-700 mb-0.5">Efecto legal (SUNAT)</p>
                                    <p className="text-xs text-amber-600">{selMotivo.desc}</p>
                                </div>
                            </div>
                        )}

                        {/* Items */}
                        <ItemsEditor items={items} setItems={setItems} label="Ítems a debitar (precio con IGV)" />

                        {/* Total preview */}
                        <div className="rounded-xl bg-amber-50 border border-amber-100 px-4 py-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-amber-600 font-semibold">Total Nota de Débito</p>
                                    <p className="text-[10px] text-amber-500 mt-0.5">
                                        Subtotal: {money(subtotal)} + IGV 18%: {money(igv)}
                                    </p>
                                </div>
                                <span className="text-amber-800 font-black text-2xl">{money(total)}</span>
                            </div>
                        </div>

                        {error && <ErrorMsg msg={error} />}
                    </form>
                </div>

                {/* Footer */}
                <div className="flex gap-2 px-6 py-4 border-t border-slate-100 shrink-0">
                    <GrayBtn onClick={onClose} full>Cancelar</GrayBtn>
                    <button form="ndForm" type="submit" disabled={loading}
                            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold text-white border-none cursor-pointer disabled:opacity-60 transition-all"
                            style={{ background:'linear-gradient(135deg,#d97706,#78350f)' }}>
                        {loading
                            ? <><i className="bi bi-arrow-repeat animate-spin" /> Emitiendo…</>
                            : <><i className="bi bi-file-earmark-plus" /> Emitir Nota de Débito</>}
                    </button>
                </div>
            </div>
        </ModalOverlay>
    );
}

/* ─── Notas drawer (historial) ──────────────────────────────────── */
function NotasDrawer({ row, onClose }) {
    const [notas, setNotas]     = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/admin/comprobantes/${row.ComprobanteElectronicoId}/notas`)
            .then(r => setNotas(r.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [row]);

    return (
        <ModalOverlay onClose={onClose}>
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden max-h-[88vh] flex flex-col">
                <div className="px-6 py-5 shrink-0 flex items-center gap-3"
                     style={{ background:'linear-gradient(135deg,#0b1120,#1a2d4a)', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                    <i className="bi bi-clock-history text-[#4CB8EF] text-xl" />
                    <div>
                        <h2 className="text-white font-bold text-base">Historial de Notas</h2>
                        <p className="text-slate-400 text-xs">{TIPO_LABEL[row.TipoComprobante]} {row.Serie}-{row.Numero}</p>
                    </div>
                    <button onClick={onClose} className="ml-auto w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 text-slate-400 border-none cursor-pointer hover:bg-white/20 transition-colors">
                        <i className="bi bi-x-lg text-sm" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <Spinner label="Cargando historial…" />
                    ) : notas.length === 0 ? (
                        <div className="text-center py-10 text-slate-300">
                            <i className="bi bi-inbox text-4xl mb-2 block opacity-40" />
                            <p className="text-sm text-slate-400">Sin notas emitidas para este comprobante</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {notas.map(n => {
                                const isNC = n.TipoNota === 'credito';
                                return (
                                    <div key={n.NotaId}
                                         className={`p-4 rounded-xl border ${isNC ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'}`}>
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${isNC ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
                                                    {isNC ? 'NC' : 'ND'}
                                                </span>
                                                <span className="font-mono font-bold text-slate-800 text-sm">{n.Serie}-{n.Numero}</span>
                                            </div>
                                            <span className="font-black text-slate-800 text-sm">{money(n.Total)}</span>
                                        </div>
                                        <p className="text-slate-600 text-xs mt-1.5">
                                            <span className={`font-bold ${isNC ? 'text-emerald-700' : 'text-amber-700'}`}>{n.MotivoCodigo}</span>
                                            {' – '}{n.MotivoDescripcion}
                                        </p>
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-slate-400 text-xs">{n.created_at?.slice(0,10)}</span>
                                            <div className="flex gap-1.5">
                                                {n.UrlPdf && (
                                                    <a href={n.UrlPdf} target="_blank" rel="noopener noreferrer"
                                                       className="text-xs text-slate-500 hover:text-slate-700 no-underline flex items-center gap-1">
                                                        <i className="bi bi-file-earmark-pdf" /> PDF
                                                    </a>
                                                )}
                                                {n.UrlXml && (
                                                    <a href={n.UrlXml} target="_blank" rel="noopener noreferrer"
                                                       className="text-xs text-slate-500 hover:text-slate-700 no-underline flex items-center gap-1 ml-2">
                                                        <i className="bi bi-file-earmark-code" /> XML
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="px-6 py-4 border-t border-slate-100 shrink-0">
                    <GrayBtn onClick={onClose} full><i className="bi bi-x" /> Cerrar</GrayBtn>
                </div>
            </div>
        </ModalOverlay>
    );
}

/* ─── Componentes reutilizables ─────────────────────────────────── */
function ModalOverlay({ children, onClose }) {
    return (
        <div className="fixed inset-0 z-9998 flex items-center justify-center p-3 md:p-6"
             style={{ background:'rgba(8,14,28,0.85)', backdropFilter:'blur(8px)' }}
             onClick={e => e.target === e.currentTarget && onClose()}>
            {children}
        </div>
    );
}

function ComprobanteRef({ row, color = 'slate' }) {
    const colors = {
        emerald: 'bg-emerald-50 border-emerald-100',
        amber:   'bg-amber-50 border-amber-100',
        slate:   'bg-slate-50 border-slate-100',
    };
    return (
        <div className={`p-3.5 rounded-xl border mb-1 ${colors[color] || colors.slate}`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="font-mono font-bold text-slate-800 text-sm">
                        {TIPO_LABEL[row.TipoComprobante]} {row.Serie}-{row.Numero}
                    </p>
                    <p className="text-slate-500 text-xs mt-0.5">{row.ClienteNombre}</p>
                </div>
                <p className="font-black text-slate-700">{money(row.Total)}</p>
            </div>
        </div>
    );
}

function ItemsEditor({ items, setItems, label }) {
    const add = () => setItems(p => [...p, { descripcion:'', cantidad:1, precio_unitario:'' }]);
    const remove = (i) => setItems(p => p.filter((_, idx) => idx !== i));
    const change = (i, field, val) => setItems(p => p.map((it, idx) => idx === i ? { ...it, [field]: val } : it));

    return (
        <div>
            <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">{label}</label>
                <button type="button" onClick={add}
                        className="text-xs font-semibold text-[#00a9d6] hover:text-[#007ea7] bg-transparent border-none cursor-pointer flex items-center gap-1">
                    <i className="bi bi-plus-circle" /> Agregar ítem
                </button>
            </div>
            <div className="space-y-2">
                {items.map((it, i) => (
                    <div key={i} className="grid grid-cols-[1fr_80px_90px_32px] gap-2 items-center">
                        <input value={it.descripcion} onChange={e => change(i, 'descripcion', e.target.value)}
                               placeholder="Descripción" className={inputCls('text-xs')} />
                        <input value={it.cantidad} onChange={e => change(i, 'cantidad', e.target.value)}
                               type="number" min="0.01" step="0.01" placeholder="Cant."
                               className={inputCls('text-xs text-center')} />
                        <input value={it.precio_unitario} onChange={e => change(i, 'precio_unitario', e.target.value)}
                               type="number" min="0" step="0.01" placeholder="P.U."
                               className={inputCls('text-xs')} />
                        {items.length > 1 ? (
                            <button type="button" onClick={() => remove(i)}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-100 border-none cursor-pointer transition-colors">
                                <i className="bi bi-trash text-xs" />
                            </button>
                        ) : <div />}
                    </div>
                ))}
            </div>
        </div>
    );
}

function SuccessCard({ icon, color, title, msg, nota, onClose }) {
    return (
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                 style={{ background: `${color}20`, border:`2px solid ${color}40` }}>
                <i className={`bi ${icon} text-3xl`} style={{ color }} />
            </div>
            <h3 className="text-slate-800 font-black text-lg mb-2">{title}</h3>
            <p className="text-slate-500 text-sm mb-4">{msg}</p>
            {nota && (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 mb-4 text-left">
                    <p className="text-xs text-slate-400 mb-1">Documento emitido</p>
                    <p className="font-mono font-bold text-slate-700">{nota.Serie}-{nota.Numero}</p>
                    <p className="text-xs text-slate-500 mt-0.5">Total: {money(nota.Total)} · {nota.Estado}</p>
                    {nota.UrlPdf && (
                        <a href={nota.UrlPdf} target="_blank" rel="noopener noreferrer"
                           className="text-xs text-[#00a9d6] no-underline flex items-center gap-1 mt-1.5">
                            <i className="bi bi-file-earmark-pdf" /> Ver PDF
                        </a>
                    )}
                </div>
            )}
            <button onClick={onClose}
                    className="w-full py-2.5 rounded-xl text-white text-sm font-bold border-none cursor-pointer"
                    style={{ background:`linear-gradient(135deg,${color},${color}cc)` }}>
                Aceptar
            </button>
        </div>
    );
}

function ErrorMsg({ msg }) {
    return (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-100 mt-2">
            <i className="bi bi-exclamation-circle-fill text-red-500 text-sm mt-0.5 shrink-0" />
            <p className="text-red-700 text-xs">{msg}</p>
        </div>
    );
}

function Spinner({ label }) {
    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50/80 z-10">
            <i className="bi bi-arrow-repeat animate-spin text-3xl text-slate-400 mb-2" />
            {label && <span className="text-xs text-slate-400">{label}</span>}
        </div>
    );
}

function GrayBtn({ children, onClick, type = 'button', full = false }) {
    return (
        <button type={type} onClick={onClick}
                className={`${full ? 'flex-1 ' : ''}flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 border-none cursor-pointer transition-colors`}>
            {children}
        </button>
    );
}

function DarkBtn({ children, onClick }) {
    return (
        <button onClick={onClick}
                className="w-8 h-8 flex items-center justify-center rounded-lg border-none cursor-pointer transition-colors"
                style={{ background:'rgba(255,255,255,0.08)', color:'#94a3b8' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,80,80,0.25)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}>
            {children}
        </button>
    );
}

/* ─── Stat Card ─────────────────────────────────────────────────── */
function StatCard({ icon, label, value, subtitle, gradient, textColor }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: gradient }}>
                <i className={`bi ${icon} text-white text-xl`} />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p>
                <p className="text-2xl font-black leading-none" style={{ color: textColor }}>{value ?? '—'}</p>
                {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
        </div>
    );
}

/* ─── Toast ─────────────────────────────────────────────────────── */
function Toast({ msg, onClose }) {
    useEffect(() => {
        const t = setTimeout(onClose, 4500);
        return () => clearTimeout(t);
    }, [onClose]);
    return (
        <div className="fixed bottom-6 right-6 z-9999 flex items-center gap-3 px-5 py-3.5 rounded-2xl text-white shadow-2xl text-sm font-semibold"
             style={{ background:'linear-gradient(135deg,#059669,#047857)' }}>
            <i className="bi bi-check-circle-fill text-base shrink-0" />
            <span className="flex-1">{msg}</span>
            <button onClick={onClose} className="bg-transparent border-none text-white/70 hover:text-white cursor-pointer text-lg leading-none ml-1">&times;</button>
        </div>
    );
}

/* ─── Componente principal ──────────────────────────────────────── */
export default function Comprobantes() {
    const [rows, setRows]         = useState([]);
    const [total, setTotal]       = useState(0);
    const [page, setPage]         = useState(1);
    const [pages, setPages]       = useState(1);
    const [search, setSearch]     = useState('');
    const [tipo, setTipo]         = useState('');
    const [estado, setEstado]     = useState('');
    const [loading, setLoading]   = useState(false);
    const [stats, setStats]       = useState(null);
    const [toast, setToast]       = useState('');
    // Modales
    const [pdfRow,    setPdfRow]    = useState(null);
    const [anularRow, setAnularRow] = useState(null);
    const [ncRow,     setNcRow]     = useState(null);
    const [ndRow,     setNdRow]     = useState(null);
    const [notasRow,  setNotasRow]  = useState(null);

    const load = useCallback(async (p = 1, q = search, t = tipo, e = estado) => {
        setLoading(true);
        try {
            const { data } = await api.get('/admin/comprobantes', {
                params: { page: p, search: q, tipo: t || undefined, estado: e || undefined },
            });
            setRows(data.data);
            setTotal(data.total);
            setPage(data.current_page);
            setPages(data.last_page);
        } catch {}
        setLoading(false);
    }, [search, tipo, estado]);

    const loadStats = useCallback(async () => {
        try { const { data } = await api.get('/admin/comprobantes/stats'); setStats(data); } catch {}
    }, []);

    useEffect(() => { load(1); loadStats(); }, []);

    const doSearch = (q) => { setSearch(q);  load(1, q, tipo, estado); };
    const doTipo   = (t) => { setTipo(t);    load(1, search, t, estado); };
    const doEstado = (e) => { setEstado(e);  load(1, search, tipo, e); };

    const onActionSuccess = (msg) => {
        setToast(msg);
        load(page);
        loadStats();
    };

    const canAnular = (r) => r.Estado !== 'Anulado' && (r.EstadoAnulacion ?? '') !== 'Anulado';

    return (
        <AdminLayout title="Comprobantes Electrónicos" icon="bi bi-receipt">
            {/* Modales */}
            {pdfRow    && <PdfModal row={pdfRow} onClose={() => setPdfRow(null)} />}
            {anularRow && <AnularModal row={anularRow} onClose={() => setAnularRow(null)} onSuccess={onActionSuccess} />}
            {ncRow     && <NotaCreditoModal row={ncRow} onClose={() => setNcRow(null)} onSuccess={onActionSuccess} />}
            {ndRow     && <NotaDebitoModal  row={ndRow} onClose={() => setNdRow(null)} onSuccess={onActionSuccess} />}
            {notasRow  && <NotasDrawer row={notasRow} onClose={() => setNotasRow(null)} />}
            {toast     && <Toast msg={toast} onClose={() => setToast('')} />}

            {/* Stats */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                <StatCard icon="bi-receipt" label="Total" value={stats?.total ?? '…'} subtitle="emitidos"
                          gradient="linear-gradient(135deg,#64748b,#334155)" textColor="#334155" />
                <StatCard icon="bi-file-text" label="Boletas" value={stats?.boletas ?? '…'}
                          gradient="linear-gradient(135deg,#60a5fa,#2563eb)" textColor="#1d4ed8" />
                <StatCard icon="bi-building" label="Facturas" value={stats?.facturas ?? '…'}
                          gradient="linear-gradient(135deg,#c084fc,#7c3aed)" textColor="#6d28d9" />
                <StatCard icon="bi-check-circle" label="Aceptados" value={stats?.aceptados ?? '…'}
                          subtitle={stats?.total_monto ? money(stats.total_monto) : undefined}
                          gradient="linear-gradient(135deg,#34d399,#059669)" textColor="#065f46" />
            </div>

            {/* Tabla */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-slate-100">
                    <div className="flex-1 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 min-w-50">
                        <i className="bi bi-search text-slate-400 text-sm" />
                        <input value={search} onChange={e => doSearch(e.target.value)}
                               placeholder="Buscar cliente, serie, número…"
                               className="border-none outline-none bg-transparent text-sm text-slate-700 w-full placeholder:text-slate-400" />
                        {search && (
                            <button onClick={() => doSearch('')} className="text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer">
                                <i className="bi bi-x text-base" />
                            </button>
                        )}
                    </div>
                    <select value={tipo} onChange={e => doTipo(e.target.value)}
                            className="px-3 py-2.5 rounded-xl text-sm border border-slate-200 bg-slate-50 text-slate-700 outline-none cursor-pointer">
                        <option value="">Todos los tipos</option>
                        <option value="1">Boleta</option>
                        <option value="2">Factura</option>
                    </select>
                    <select value={estado} onChange={e => doEstado(e.target.value)}
                            className="px-3 py-2.5 rounded-xl text-sm border border-slate-200 bg-slate-50 text-slate-700 outline-none cursor-pointer">
                        <option value="">Todos los estados</option>
                        <option value="Aceptado">Aceptado</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Rechazado">Rechazado</option>
                        <option value="Error">Error</option>
                        <option value="Anulado">Anulado</option>
                    </select>
                    <span className="text-xs text-slate-400 ml-auto font-medium">
                        {loading ? 'Cargando…' : `${total} resultado${total !== 1 ? 's' : ''}`}
                    </span>
                </div>

                {/* Leyenda de acciones */}
                <div className="flex flex-wrap items-center gap-3 px-5 py-2.5 bg-slate-50 border-b border-slate-100 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#fe5611] inline-block" /> Ver PDF</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Anular</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Nota de Crédito</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Nota de Débito</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block" /> Historial de Notas</span>
                </div>

                {/* Contenido */}
                <div className="overflow-x-auto px-5 pb-5 pt-3">
                    {loading ? (
                        <div className="text-center py-16 text-slate-400 relative" style={{ minHeight: 120 }}>
                            <Spinner label="Cargando comprobantes…" />
                        </div>
                    ) : rows.length === 0 ? (
                        <div className="text-center py-16 text-slate-300">
                            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                                 style={{ background:'rgba(254,86,17,0.06)', border:'2px dashed rgba(254,86,17,0.15)' }}>
                                <i className="bi bi-receipt text-3xl opacity-40" style={{ color:'#fe5611' }} />
                            </div>
                            <p className="text-sm font-semibold text-slate-400">Sin comprobantes</p>
                            <p className="text-xs text-slate-300 mt-1">Prueba con otros filtros</p>
                        </div>
                    ) : (
                        <table className="w-full text-sm min-w-240">
                            <thead>
                                <tr className="border-b border-slate-100 text-left">
                                    {['#','Tipo','Serie / N°','Cliente','Doc.','Total','Estado','Fecha','Acciones'].map((h, i) => (
                                        <th key={i} className={`pb-3 text-slate-400 font-bold text-[11px] uppercase tracking-wide ${h === 'Total' ? 'text-right' : ''} ${h === 'Acciones' ? 'text-right' : ''}`}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map(r => {
                                    const tb  = TIPO_BADGE[r.TipoComprobante];
                                    const eb  = ESTADO_BADGE[r.Estado] || ESTADO_BADGE['Pendiente'];
                                    const anulado = r.Estado === 'Anulado' || (r.EstadoAnulacion ?? '') === 'Anulado';
                                    return (
                                        <tr key={r.ComprobanteElectronicoId}
                                            className={`border-b border-slate-50 transition-colors ${anulado ? 'opacity-60 bg-slate-50/40' : 'hover:bg-slate-50/60'}`}>
                                            <td className="py-3.5 text-slate-300 text-xs font-mono">{r.ComprobanteElectronicoId}</td>

                                            <td className="py-3.5">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${tb?.cls || 'bg-slate-50 text-slate-600 border-slate-100'}`}>
                                                    {tb && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${tb.dot}`} />}
                                                    {TIPO_LABEL[r.TipoComprobante] || r.TipoComprobante}
                                                </span>
                                            </td>

                                            <td className="py-3.5">
                                                <span className="font-mono font-bold text-slate-800 text-xs bg-slate-50 border border-slate-100 rounded-lg px-2 py-1">
                                                    {r.Serie}-{r.Numero}
                                                </span>
                                            </td>

                                            <td className="py-3.5 max-w-37.5">
                                                <p className="text-slate-800 font-semibold text-sm truncate">{r.ClienteNombre}</p>
                                            </td>

                                            <td className="py-3.5">
                                                <span className="text-slate-500 text-xs font-mono">{r.TipoDocumento}: {r.ClienteDocumento}</span>
                                            </td>

                                            <td className="py-3.5 text-right font-black text-slate-800 text-sm">{money(r.Total)}</td>

                                            <td className="py-3.5">
                                                <div>
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${eb.cls}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${eb.dot}`} />
                                                        {r.Estado}
                                                    </span>
                                                    {anulado && r.MotivoAnulacion && (
                                                        <p className="text-[10px] text-slate-400 mt-0.5 max-w-30 truncate" title={r.MotivoAnulacion}>
                                                            {r.MotivoAnulacion}
                                                        </p>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="py-3.5 text-slate-400 text-xs whitespace-nowrap">{r.CreatedAt?.slice(0,10)}</td>

                                            {/* Acciones */}
                                            <td className="py-3.5">
                                                <div className="flex items-center justify-end gap-1">
                                                    {/* Ver PDF */}
                                                    {r.UrlPdf && (
                                                        <ActionBtn
                                                            onClick={() => setPdfRow(r)}
                                                            style={{ background:'linear-gradient(135deg,#fe5611,#d94000)', color:'#fff', boxShadow:'0 2px 6px rgba(254,86,17,0.3)' }}
                                                            icon="bi-eye-fill" label="Ver"
                                                        />
                                                    )}

                                                    {/* Anular */}
                                                    {canAnular(r) && (
                                                        <ActionBtn
                                                            onClick={() => setAnularRow(r)}
                                                            title="Anular comprobante"
                                                            style={{ background:'#fef2f2', color:'#dc2626', border:'1px solid #fecaca' }}
                                                            icon="bi-x-circle"
                                                        />
                                                    )}

                                                    {/* Nota Crédito */}
                                                    {!anulado && (
                                                        <ActionBtn
                                                            onClick={() => setNcRow(r)}
                                                            title="Emitir Nota de Crédito"
                                                            style={{ background:'#f0fdf4', color:'#059669', border:'1px solid #bbf7d0' }}
                                                            icon="bi-file-earmark-minus"
                                                        />
                                                    )}

                                                    {/* Nota Débito */}
                                                    {!anulado && (
                                                        <ActionBtn
                                                            onClick={() => setNdRow(r)}
                                                            title="Emitir Nota de Débito"
                                                            style={{ background:'#fffbeb', color:'#d97706', border:'1px solid #fde68a' }}
                                                            icon="bi-file-earmark-plus"
                                                        />
                                                    )}

                                                    {/* Historial notas */}
                                                    <ActionBtn
                                                        onClick={() => setNotasRow(r)}
                                                        title="Ver historial de notas"
                                                        style={{ background:'#f8fafc', color:'#64748b', border:'1px solid #e2e8f0' }}
                                                        icon="bi-clock-history"
                                                    />

                                                    {/* Descargar PDF */}
                                                    {r.UrlPdf && (
                                                        <a href={r.UrlPdf} download target="_blank" rel="noopener noreferrer"
                                                           className="w-8 h-8 flex items-center justify-center rounded-lg no-underline transition-colors cursor-pointer"
                                                           style={{ background:'#f1f5f9', color:'#475569' }}
                                                           title="Descargar PDF"
                                                           onMouseEnter={e => e.currentTarget.style.background = '#e2e8f0'}
                                                           onMouseLeave={e => e.currentTarget.style.background = '#f1f5f9'}>
                                                            <i className="bi bi-download text-xs" />
                                                        </a>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Paginación */}
                {pages > 1 && (
                    <div className="flex items-center justify-between px-5 pb-4 pt-2 border-t border-slate-50">
                        <span className="text-xs text-slate-400">{total} comprobantes en total</span>
                        <div className="flex items-center gap-1">
                            <button onClick={() => load(page - 1)} disabled={page === 1}
                                    className="w-8 h-8 rounded-lg text-xs bg-slate-100 text-slate-500 hover:bg-slate-200 disabled:opacity-30 border-none cursor-pointer transition-colors">
                                <i className="bi bi-chevron-left" />
                            </button>
                            {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(n => (
                                <button key={n} onClick={() => load(n)}
                                        className="w-8 h-8 rounded-lg text-xs font-bold border-none cursor-pointer transition-all"
                                        style={n === page
                                            ? { background:'linear-gradient(135deg,#fe5611,#d94000)', color:'#fff', boxShadow:'0 2px 6px rgba(254,86,17,0.35)' }
                                            : { background:'#f1f5f9', color:'#475569' }}>
                                    {n}
                                </button>
                            ))}
                            <button onClick={() => load(page + 1)} disabled={page === pages}
                                    className="w-8 h-8 rounded-lg text-xs bg-slate-100 text-slate-500 hover:bg-slate-200 disabled:opacity-30 border-none cursor-pointer transition-colors">
                                <i className="bi bi-chevron-right" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}

function ActionBtn({ onClick, icon, label, title, style = {} }) {
    return (
        <button
            onClick={onClick}
            title={title}
            className={`${label ? 'flex items-center gap-1.5 px-3' : 'w-8 flex items-center justify-center'} h-8 rounded-lg text-xs font-bold border-none cursor-pointer transition-all`}
            style={style}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.82'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
        >
            <i className={`bi ${icon} text-xs`} />
            {label && <span className="hidden sm:inline">{label}</span>}
        </button>
    );
}
