import { useState, useRef, useEffect } from "react";

const SECTION_MAP = {
    "guitarras":              "/catalogo/guitarras",
    "guitarra":               "/catalogo/guitarras",
    "ukeleles":               "/catalogo/ukeleles",
    "ukelele":                "/catalogo/ukeleles",
    "ukulele":                "/catalogo/ukeleles",
    "violines":               "/catalogo/violines",
    "violin":                 "/catalogo/violines",
    "violín":                 "/catalogo/violines",
    "teclados":               "/catalogo/teclados",
    "teclado":                "/catalogo/teclados",
    "baterias":               "/catalogo/baterias",
    "baterías":               "/catalogo/baterias",
    "bateria":                "/catalogo/baterias",
    "viento":                 "/catalogo/viento",
    "vientos":                "/catalogo/viento",
    "instrumentos de viento": "/catalogo/viento",
    "accesorios":             "/catalogo/accesorios",
    "accesorio":              "/catalogo/accesorios",
    "audio":                  "/catalogo/accesorios",
    "microfonos":             "/catalogo/accesorios",
    "micrófonos":             "/catalogo/accesorios",
    "microfono":              "/catalogo/accesorios",
};

function normalize(str) {
    return str.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

function resolveUrl(rawName) {
    const key = normalize(rawName);
    if (SECTION_MAP[key]) return SECTION_MAP[key];
    // Buscar coincidencia parcial (ej: "Instrumentos de Viento" → "viento")
    for (const [mapKey, url] of Object.entries(SECTION_MAP)) {
        if (key.includes(normalize(mapKey)) || normalize(mapKey).includes(key)) return url;
    }
    return "/catalogo";
}

function renderBotText(text) {
    // Captura todo lo que viene después de "sección de" hasta punto, coma o fin de línea
    const regex = /secci[oó]n\s+de\s+([A-ZÁÉÍÓÚÜña-záéíóúü][a-zA-ZÁÉÍÓÚÜÑáéíóúüñ\s]*?)(?=[.,!?\n]|$)/gi;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));

        const fullMatch  = match[0];          // "sección de Instrumentos de Viento"
        const sectionRaw = match[1].trim();   // "Instrumentos de Viento"
        const url        = resolveUrl(sectionRaw);

        parts.push(
            <a
                key={match.index}
                href={url}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold no-underline transition-all duration-200 cursor-pointer"
                style={{ background: "rgba(0,169,214,0.18)", border: "1px solid rgba(0,169,214,0.45)", color: "#007ea7" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(0,169,214,0.28)"; e.currentTarget.style.color = "#005f7f"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(0,169,214,0.18)"; e.currentTarget.style.color = "#007ea7"; }}
            >
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                </svg>
                {sectionRaw}
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
            </a>
        );
        lastIndex = match.index + fullMatch.length;
    }

    if (lastIndex < text.length) parts.push(text.slice(lastIndex));
    return parts.length > 1 ? parts : text;
}

function TypingDots() {
    return (
        <div className="flex items-center gap-1.5 px-4 py-3">
            <style>{`@keyframes chat-bounce{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-5px);opacity:1}}`}</style>
            {[0, 1, 2].map(i => (
                <span key={i} className="block h-2 w-2 rounded-full"
                    style={{ background: "#00a9d6", animation: `chat-bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
            ))}
        </div>
    );
}

const QUICK = [
    "¿Qué guitarras tienen?",
    "¿Tienen teclados?",
    "¿Cuánto cuesta una batería?",
    "¿Qué micrófono me sirve?",
];

export default function ChatMeggaMusic() {
    const STORAGE_KEY = "megga_chat_mensajes";
    const OPEN_KEY    = "megga_chat_open";

    const [open, setOpen] = useState(() => {
        try { return sessionStorage.getItem(OPEN_KEY) === "1"; } catch { return false; }
    });
    const [mensaje, setMensaje]   = useState("");
    const [loading, setLoading]   = useState(false);
    const [mensajes, setMensajes] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) return JSON.parse(saved);
        } catch {}
        return [{ from: "bot", text: "¡Hola! Soy el asistente de MeggaMusic. Puedo ayudarte a elegir guitarras, teclados, baterías, micrófonos y más. ¿En qué te ayudo hoy?" }];
    });

    const bottomRef = useRef(null);

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(mensajes)); } catch {}
    }, [mensajes]);

    useEffect(() => {
        try { sessionStorage.setItem(OPEN_KEY, open ? "1" : "0"); } catch {}
    }, [open]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [mensajes, loading]);

    const enviar = async (texto) => {
        if (!texto || loading) return;
        setMensajes(prev => [...prev, { from: "user", text: texto }]);
        setMensaje("");
        setLoading(true);
        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
            const res   = await fetch("/chat-productos", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-TOKEN": token },
                body: JSON.stringify({ mensaje: texto }),
            });
            const data = await res.json();
            setMensajes(prev => [...prev, { from: "bot", text: data.respuesta || data.message || `Error (${res.status}).` }]);
        } catch {
            setMensajes(prev => [...prev, { from: "bot", text: "No pude conectar con el asistente. Intenta nuevamente." }]);
        } finally {
            setLoading(false);
        }
    };

    const limpiar = () => setMensajes([{
        from: "bot",
        text: "¡Hola! Soy el asistente de MeggaMusic. Puedo ayudarte a elegir guitarras, teclados, baterías, micrófonos y más. ¿En qué te ayudo hoy?",
    }]);

    return (
        <>
            <style>{`
                @keyframes chat-slide-up {
                    from { opacity:0; transform:translateY(16px) scale(0.97); }
                    to   { opacity:1; transform:translateY(0)     scale(1); }
                }
                @keyframes chat-pulse {
                    0%,100% { box-shadow:0 0 0 0 rgba(0,169,214,0.45), 0 10px 28px rgba(0,126,167,0.4); }
                    50%     { box-shadow:0 0 0 10px rgba(0,169,214,0),  0 10px 28px rgba(0,126,167,0.4); }
                }
                .chat-scrollbar::-webkit-scrollbar { width:4px; }
                .chat-scrollbar::-webkit-scrollbar-track { background:transparent; }
                .chat-scrollbar::-webkit-scrollbar-thumb { background:rgba(0,169,214,0.3); border-radius:4px; }
                .chat-scrollbar::-webkit-scrollbar-thumb:hover { background:rgba(0,169,214,0.6); }
            `}</style>

            {/* ── Botón flotante ── */}
            <button
                onClick={() => setOpen(v => !v)}
                aria-label={open ? "Cerrar chat" : "Abrir chat MeggaMusic"}
                className="fixed bottom-6 right-24 z-[9998] flex h-15 w-15 items-center justify-center rounded-full text-white cursor-pointer border-none transition-all duration-300 hover:-translate-y-1 hover:scale-110 max-sm:bottom-24 max-sm:right-5"
                style={{
                    background: "linear-gradient(135deg, #00a9d6, #007ea7)",
                    boxShadow: open ? "0 10px 28px rgba(0,126,167,0.4)" : undefined,
                    animation: open ? "none" : "chat-pulse 2.5s ease-in-out infinite",
                }}
            >
                {open
                    ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    : <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20 2H4a2 2 0 00-2 2v18l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2zm-2 10H6V10h12v2zm0-4H6V6h12v2z"/></svg>
                }
            </button>

            {/* ── Panel del chat ── */}
            {open && (
                <div
                    className="fixed bottom-24 right-24 z-[9998] flex w-[340px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden max-sm:bottom-44 max-sm:right-4"
                    style={{
                        borderRadius: "18px",
                        animation: "chat-slide-up 0.26s cubic-bezier(0.34,1.4,0.64,1) both",
                        boxShadow: "0 20px 60px rgba(0,0,0,0.25), 0 4px 20px rgba(0,126,167,0.18), 0 0 0 1px rgba(0,169,214,0.12)",
                        background: "#f8fbff",
                    }}
                >
                    {/* ── Header ── */}
                    <div
                        className="relative flex items-center justify-between px-4 py-3 overflow-hidden"
                        style={{ background: "linear-gradient(135deg, #0a2d44 0%, #00718f 60%, #00a9d6 100%)" }}
                    >
                        {/* Dot pattern decorativo */}
                        <div className="absolute inset-0 pointer-events-none opacity-[0.07]"
                             style={{ backgroundImage: "radial-gradient(circle,#fff 1px,transparent 1px)", backgroundSize: "20px 20px" }} />

                        {/* Orb glow */}
                        <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full pointer-events-none"
                             style={{ background: "radial-gradient(circle, rgba(255,255,255,0.12) 0%, transparent 70%)" }} />

                        <div className="relative flex items-center gap-3">
                            {/* Avatar con icono musical */}
                            <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl"
                                 style={{ background: "rgba(255,255,255,0.15)", border: "1.5px solid rgba(255,255,255,0.25)", backdropFilter: "blur(8px)" }}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                                </svg>
                                {/* Dot verde online */}
                                <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#0a2d44]"
                                      style={{ background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
                            </div>

                            <div>
                                <p className="m-0 text-[0.92rem] font-black tracking-wide text-white leading-tight">MeggaMusic</p>
                                <p className="m-0 text-[0.72rem] font-medium leading-snug" style={{ color: "rgba(255,255,255,0.7)" }}>
                                    Asistente virtual · En línea
                                </p>
                            </div>
                        </div>

                        {/* Botones acción */}
                        <div className="relative flex items-center gap-2">
                            <button
                                onClick={limpiar}
                                title="Nueva conversación"
                                aria-label="Limpiar conversación"
                                className="flex h-9 w-9 items-center justify-center rounded-xl text-white cursor-pointer border-none transition-all duration-200 hover:scale-105"
                                style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/>
                                </svg>
                            </button>
                            <button
                                onClick={() => setOpen(false)}
                                aria-label="Cerrar chat"
                                className="flex h-9 w-9 items-center justify-center rounded-xl text-white cursor-pointer border-none transition-all duration-200 hover:scale-105"
                                style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* ── Mensajes ── */}
                    <div
                        className="chat-scrollbar flex-1 space-y-4 overflow-y-auto p-4"
                        style={{ minHeight: "140px", maxHeight: "260px", background: "#f0f7fc" }}
                    >
                        {/* Sello de inicio */}
                        <div className="flex items-center gap-2 py-1">
                            <div className="flex-1 h-px" style={{ background: "rgba(0,126,167,0.15)" }} />
                            <span className="text-[0.68rem] font-semibold px-2 py-0.5 rounded-full"
                                  style={{ color: "#5a8fa8", background: "rgba(0,126,167,0.08)" }}>Hoy</span>
                            <div className="flex-1 h-px" style={{ background: "rgba(0,126,167,0.15)" }} />
                        </div>

                        {mensajes.map((m, i) => (
                            <div key={i} className={`flex items-end gap-2 ${m.from === "user" ? "justify-end" : "justify-start"}`}>

                                {/* Avatar bot */}
                                {m.from === "bot" && (
                                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl mb-0.5"
                                         style={{ background: "linear-gradient(135deg, #007ea7, #00a9d6)", boxShadow: "0 2px 8px rgba(0,126,167,0.3)" }}>
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                                        </svg>
                                    </div>
                                )}

                                {/* Burbuja */}
                                <div
                                    className="max-w-[78%] text-[0.88rem] leading-relaxed"
                                    style={
                                        m.from === "user"
                                            ? {
                                                background: "linear-gradient(135deg, #00a9d6, #007ea7)",
                                                color: "#fff",
                                                borderRadius: "18px 18px 4px 18px",
                                                padding: "10px 14px",
                                                boxShadow: "0 4px 14px rgba(0,126,167,0.3)",
                                            }
                                            : {
                                                background: "#fff",
                                                color: "#1e3a4a",
                                                borderRadius: "4px 18px 18px 18px",
                                                padding: "10px 14px",
                                                border: "1px solid rgba(0,169,214,0.15)",
                                                boxShadow: "0 2px 10px rgba(0,0,0,0.07)",
                                            }
                                    }
                                >
                                    {m.from === "bot" ? renderBotText(m.text) : m.text}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex items-end gap-2 justify-start">
                                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-xl"
                                     style={{ background: "linear-gradient(135deg, #007ea7, #00a9d6)", boxShadow: "0 2px 8px rgba(0,126,167,0.3)" }}>
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                                    </svg>
                                </div>
                                <div className="rounded-2xl bg-white shadow-sm" style={{ border: "1px solid rgba(0,169,214,0.15)", borderRadius: "4px 18px 18px 18px" }}>
                                    <TypingDots />
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* ── Sugerencias rápidas ── */}
                    {mensajes.length <= 2 && !loading && (
                        <div className="px-3 py-2 flex flex-col gap-1.5" style={{ background: "#f0f7fc", borderTop: "1px solid rgba(0,169,214,0.12)" }}>
                            <div className="flex gap-1.5 overflow-x-auto pb-0.5" style={{ scrollbarWidth: "none" }}>
                                {QUICK.map(q => (
                                    <button
                                        key={q}
                                        onClick={() => { setMensaje(q); setTimeout(() => enviar(q), 0); }}
                                        className="rounded-full px-2.5 py-1 text-[0.7rem] font-medium cursor-pointer border-none transition-all duration-200 whitespace-nowrap shrink-0"
                                        style={{ background: "#fff", border: "1.5px solid rgba(0,169,214,0.3)", color: "#007ea7", boxShadow: "0 1px 4px rgba(0,126,167,0.08)" }}
                                        onMouseEnter={e => { e.currentTarget.style.background = "#e8f7fc"; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = "#fff"; }}
                                    >
                                        {q}
                                    </button>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                                <a
                                    href="/catalogo"
                                    className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-[0.75rem] font-bold no-underline transition-all duration-200 hover:-translate-y-0.5"
                                    style={{ background: "linear-gradient(135deg, #00a9d6, #007ea7)", color: "#fff", boxShadow: "0 4px 12px rgba(0,126,167,0.3)" }}
                                >
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                                    </svg>
                                    Ver catálogo
                                </a>
                                <a
                                    href="https://wa.me/51967271498?text=Hola%2C%20quisiera%20cotizar%20un%20instrumento"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-[0.75rem] font-bold no-underline transition-all duration-200 hover:-translate-y-0.5"
                                    style={{ background: "linear-gradient(135deg, #16a34a, #15803d)", color: "#fff", boxShadow: "0 4px 12px rgba(21,128,61,0.25)" }}
                                >
                                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                                    </svg>
                                    WhatsApp
                                </a>
                            </div>
                        </div>
                    )}

                    {/* ── Input ── */}
                    <div
                        className="flex items-center gap-2 px-3 py-2"
                        style={{ background: "#fff", borderTop: "1px solid rgba(0,169,214,0.12)" }}
                    >
                        <input
                            value={mensaje}
                            onChange={e => setMensaje(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") enviar(mensaje.trim()); }}
                            placeholder="Escribe tu consulta..."
                            className="min-w-0 flex-1 rounded-2xl px-4 py-3 text-[0.88rem] outline-none transition-all duration-200"
                            style={{
                                background: "#f0f7fc",
                                border: "1.5px solid rgba(0,169,214,0.2)",
                                color: "#1e3a4a",
                            }}
                            onFocus={e => { e.target.style.borderColor = "#00a9d6"; e.target.style.boxShadow = "0 0 0 3px rgba(0,169,214,0.12)"; }}
                            onBlur={e  => { e.target.style.borderColor = "rgba(0,169,214,0.2)"; e.target.style.boxShadow = "none"; }}
                        />
                        <button
                            onClick={() => enviar(mensaje.trim())}
                            disabled={loading || !mensaje.trim()}
                            aria-label="Enviar mensaje"
                            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl text-white cursor-pointer border-none transition-all duration-200 hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed"
                            style={{ background: "linear-gradient(135deg, #00a9d6, #007ea7)", boxShadow: "0 4px 14px rgba(0,126,167,0.35)" }}
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                            </svg>
                        </button>
                    </div>

                    {/* ── Footer marca ── */}
                    <div className="flex items-center justify-center gap-1.5 py-2"
                         style={{ background: "#fff", borderTop: "1px solid rgba(0,169,214,0.08)" }}>
                        <img src="/img/icono.png" alt="" className="h-4 w-4 object-contain opacity-60" />
                        <span className="text-[0.65rem] font-semibold tracking-wide" style={{ color: "#8aabba" }}>
                            Powered by <span style={{ color: "#007ea7" }}>MeggaMusic</span>
                        </span>
                    </div>
                </div>
            )}
        </>
    );
}
