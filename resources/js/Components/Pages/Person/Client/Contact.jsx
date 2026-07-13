import { useState } from "react";
import { Link } from "react-router-dom";

const infoItems = [
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M12 2C8.14 2 5 5.14 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
            </svg>
        ),
        label: "Dirección",
        value: "Av. Juan Cuglivan #884",
        sub: "Chiclayo, Perú",
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.24.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2Z" />
            </svg>
        ),
        label: "Teléfono / WhatsApp",
        value: "967 271 498",
        href: "https://wa.me/51967271498?text=Hola%2C%20me%20gustar%C3%ADa%20recibir%20m%C3%A1s%20informaci%C3%B3n",
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
            </svg>
        ),
        label: "Correo electrónico",
        value: "ventas@meggamusicperu.com",
        href: "mailto:ventas@meggamusicperu.com",
    },
    {
        icon: (
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2Zm.5 5v5.25l4.5 2.67-.75 1.23L11 13V7h1.5Z" />
            </svg>
        ),
        label: "Horario de atención",
        value: "Lunes a Sábado",
        sub: "10:00 am – 8:00 pm",
    },
];

const socialLinks = [
    { href: "https://www.facebook.com/colmemusic?locale=es_LA", label: "Facebook", icon: "/img/facebook.svg" },
    { href: "https://www.instagram.com/MeggaMusic_instrumentos/", label: "Instagram", icon: "/img/instagram.svg" },
    { href: "https://www.tiktok.com/@MeggaMusiccix", label: "TikTok", icon: "/img/tiktok.svg" },
    { href: "https://www.youtube.com/channel/UCBYloQzyO20TZfttyNlC_Lg", label: "YouTube", icon: "/img/youtube.svg" },
];

export default function Contact() {
    const [form, setForm]       = useState({ nombre: "", email: "", telefono: "", asunto: "", mensaje: "" });
    const [sent, setSent]       = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError]     = useState("");

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");
            const res   = await fetch("/api/contacto", {
                method:  "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept:          "application/json",
                    "X-CSRF-TOKEN":  token,
                },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) {
                const msgs = data.errors
                    ? Object.values(data.errors).flat().join(" ")
                    : (data.message || "Error al enviar. Intenta nuevamente.");
                setError(msgs);
            } else {
                setSent(true);
            }
        } catch {
            setError("No se pudo conectar con el servidor. Intenta más tarde.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="font-poppins bg-[#f4fbff] min-h-screen">

            {/* ── Hero banner ── */}
            <div
                className="relative pt-28 pb-16 md:pt-36 overflow-hidden"
                style={{ background: "linear-gradient(135deg, #0d2233 0%, #0a3352 60%, #0096bd 100%)" }}
            >
                {/* Dot grid */}
                <div
                    className="absolute inset-0 pointer-events-none opacity-[0.06]"
                    style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "28px 28px" }}
                />
                {/* Glow orb */}
                <div className="absolute right-[10%] top-0 w-72 h-72 rounded-full pointer-events-none"
                     style={{ background: "radial-gradient(circle, rgba(0,169,214,0.25) 0%, transparent 70%)" }} />

                <div className="relative max-w-[86%] mx-auto text-center">
                    <span className="inline-block px-4 py-1.5 rounded-full text-[0.72rem] font-semibold tracking-[0.35em] uppercase text-white/70 border border-white/20 mb-5">
                        Estamos para ayudarte
                    </span>
                    <h1 className="text-[2.8rem] max-md:text-[2rem] font-extrabold text-white leading-tight mb-4">
                        Contáctanos
                    </h1>
                    <p className="text-white/60 text-[1rem] max-w-[500px] mx-auto leading-7">
                        Escríbenos, llámanos o visítanos. Respondemos en menos de 24 horas.
                    </p>
                </div>
            </div>

            {/* ── Contenido principal ── */}
            <div className="max-w-[88%] mx-auto py-16 max-lg:max-w-[94%]">
                <div className="grid grid-cols-[1.1fr_0.9fr] gap-10 items-start max-lg:grid-cols-1">

                    {/* ── FORMULARIO (izquierda) ── */}
                    <div
                        className="rounded-3xl p-8 max-md:p-6"
                        style={{
                            background: "rgba(255,255,255,0.95)",
                            border: "1px solid rgba(0,169,214,0.12)",
                            boxShadow: "0 20px 60px rgba(0,126,167,0.10), 0 4px 16px rgba(0,0,0,0.04)",
                        }}
                    >
                        {/* Línea decorativa superior */}
                        <div className="h-1 w-full rounded-full mb-8" style={{ background: "linear-gradient(90deg, #00a9d6, #007ea7)" }} />

                        <h2 className="text-[1.55rem] font-bold text-[#0f2230] mb-1">Envíanos un mensaje</h2>
                        <p className="text-[#5c7080] text-[0.88rem] mb-7">Completa el formulario y nos pondremos en contacto contigo.</p>

                        {sent ? (
                            <div className="flex flex-col items-center justify-center py-14 text-center gap-4">
                                <div className="w-16 h-16 rounded-full flex items-center justify-center"
                                     style={{ background: "linear-gradient(135deg, #00a9d6, #007ea7)" }}>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5} className="w-8 h-8">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="text-[1.3rem] font-bold text-[#0f2230]">¡Mensaje enviado!</h3>
                                <p className="text-[#5c7080] text-[0.9rem] max-w-[300px]">Gracias por contactarnos. Te responderemos pronto.</p>
                                <button
                                    onClick={() => { setSent(false); setForm({ nombre: "", email: "", telefono: "", asunto: "", mensaje: "" }); }}
                                    className="mt-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer border-none transition-all duration-200 hover:-translate-y-0.5"
                                    style={{ background: "linear-gradient(135deg, #00a9d6, #007ea7)", boxShadow: "0 4px 14px rgba(0,169,214,0.35)" }}
                                >
                                    Enviar otro mensaje
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                {/* Fila: nombre + teléfono */}
                                <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="nombre" className="text-[0.8rem] font-semibold text-[#3a5068] tracking-wide">
                                            Nombre completo <span className="text-[#00a9d6]">*</span>
                                        </label>
                                        <input
                                            id="nombre"
                                            name="nombre"
                                            type="text"
                                            required
                                            value={form.nombre}
                                            onChange={handleChange}
                                            placeholder="Tu nombre"
                                            className="px-4 py-3 rounded-xl text-[0.9rem] text-[#1a1a2e] outline-none transition-all duration-200"
                                            style={{
                                                border: "1.5px solid #d4eef8",
                                                background: "#f8fdff",
                                            }}
                                            onFocus={e => { e.target.style.borderColor = "#00a9d6"; e.target.style.boxShadow = "0 0 0 3px rgba(0,169,214,0.12)"; }}
                                            onBlur={e => { e.target.style.borderColor = "#d4eef8"; e.target.style.boxShadow = "none"; }}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="telefono" className="text-[0.8rem] font-semibold text-[#3a5068] tracking-wide">
                                            Teléfono
                                        </label>
                                        <input
                                            id="telefono"
                                            name="telefono"
                                            type="tel"
                                            value={form.telefono}
                                            onChange={handleChange}
                                            placeholder="Tu número"
                                            className="px-4 py-3 rounded-xl text-[0.9rem] text-[#1a1a2e] outline-none transition-all duration-200"
                                            style={{ border: "1.5px solid #d4eef8", background: "#f8fdff" }}
                                            onFocus={e => { e.target.style.borderColor = "#00a9d6"; e.target.style.boxShadow = "0 0 0 3px rgba(0,169,214,0.12)"; }}
                                            onBlur={e => { e.target.style.borderColor = "#d4eef8"; e.target.style.boxShadow = "none"; }}
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="email" className="text-[0.8rem] font-semibold text-[#3a5068] tracking-wide">
                                        Correo electrónico <span className="text-[#00a9d6]">*</span>
                                    </label>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        required
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="tucorreo@email.com"
                                        className="px-4 py-3 rounded-xl text-[0.9rem] text-[#1a1a2e] outline-none transition-all duration-200"
                                        style={{ border: "1.5px solid #d4eef8", background: "#f8fdff" }}
                                        onFocus={e => { e.target.style.borderColor = "#00a9d6"; e.target.style.boxShadow = "0 0 0 3px rgba(0,169,214,0.12)"; }}
                                        onBlur={e => { e.target.style.borderColor = "#d4eef8"; e.target.style.boxShadow = "none"; }}
                                    />
                                </div>

                                {/* Asunto */}
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="asunto" className="text-[0.8rem] font-semibold text-[#3a5068] tracking-wide">
                                        Asunto <span className="text-[#00a9d6]">*</span>
                                    </label>
                                    <input
                                        id="asunto"
                                        name="asunto"
                                        type="text"
                                        required
                                        value={form.asunto}
                                        onChange={handleChange}
                                        placeholder="¿En qué podemos ayudarte?"
                                        className="px-4 py-3 rounded-xl text-[0.9rem] text-[#1a1a2e] outline-none transition-all duration-200"
                                        style={{ border: "1.5px solid #d4eef8", background: "#f8fdff" }}
                                        onFocus={e => { e.target.style.borderColor = "#00a9d6"; e.target.style.boxShadow = "0 0 0 3px rgba(0,169,214,0.12)"; }}
                                        onBlur={e => { e.target.style.borderColor = "#d4eef8"; e.target.style.boxShadow = "none"; }}
                                    />
                                </div>

                                {/* Mensaje */}
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="mensaje" className="text-[0.8rem] font-semibold text-[#3a5068] tracking-wide">
                                        Mensaje <span className="text-[#00a9d6]">*</span>
                                    </label>
                                    <textarea
                                        id="mensaje"
                                        name="mensaje"
                                        required
                                        rows={5}
                                        value={form.mensaje}
                                        onChange={handleChange}
                                        placeholder="Escribe tu consulta aquí..."
                                        className="px-4 py-3 rounded-xl text-[0.9rem] text-[#1a1a2e] outline-none resize-none transition-all duration-200"
                                        style={{ border: "1.5px solid #d4eef8", background: "#f8fdff" }}
                                        onFocus={e => { e.target.style.borderColor = "#00a9d6"; e.target.style.boxShadow = "0 0 0 3px rgba(0,169,214,0.12)"; }}
                                        onBlur={e => { e.target.style.borderColor = "#d4eef8"; e.target.style.boxShadow = "none"; }}
                                    />
                                </div>

                                {error && (
                                    <div className="flex items-start gap-2 px-4 py-3 rounded-xl text-[0.85rem]"
                                         style={{ background: "#fff5f5", border: "1px solid rgba(239,68,68,0.25)", color: "#b91c1c" }}>
                                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 mt-0.5 flex-shrink-0"><path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z"/></svg>
                                        {error}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="mt-2 w-full py-3.5 rounded-xl font-bold text-[0.95rem] text-white border-none cursor-pointer transition-all duration-200 hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    style={{
                                        background: loading ? "#5bb8d4" : "linear-gradient(135deg, #00a9d6, #007ea7)",
                                        boxShadow: "0 6px 20px rgba(0,169,214,0.35)",
                                    }}
                                >
                                    {loading ? (
                                        <>
                                            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="white" strokeWidth="4" />
                                                <path className="opacity-75" fill="white" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                                            </svg>
                                            Enviando...
                                        </>
                                    ) : (
                                        <>
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                            Enviar mensaje
                                        </>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>

                    {/* ── INFO (derecha) ── */}
                    <div className="flex flex-col gap-5">

                        {/* Cards de info */}
                        {infoItems.map(({ icon, label, value, sub, href }) => (
                            <div
                                key={label}
                                className="group rounded-2xl p-5 flex items-start gap-4 transition-all duration-200 hover:-translate-y-0.5"
                                style={{
                                    background: "rgba(255,255,255,0.95)",
                                    border: "1px solid rgba(0,169,214,0.12)",
                                    boxShadow: "0 8px 24px rgba(0,126,167,0.07)",
                                }}
                            >
                                <span className="flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center text-[#007ea7] transition-all duration-200 group-hover:text-white"
                                      style={{ background: "#e3f8ff", groupHoverBackground: "#00a9d6" }}
                                      onMouseEnter={e => { e.currentTarget.style.background = "#00a9d6"; e.currentTarget.style.color = "white"; }}
                                      onMouseLeave={e => { e.currentTarget.style.background = "#e3f8ff"; e.currentTarget.style.color = "#007ea7"; }}
                                >
                                    {icon}
                                </span>
                                <div>
                                    <p className="text-[0.75rem] font-semibold tracking-wide uppercase text-[#00a9d6] mb-0.5">{label}</p>
                                    {href ? (
                                        <a
                                            href={href}
                                            target={href.startsWith("http") ? "_blank" : undefined}
                                            rel={href.startsWith("http") ? "noreferrer" : undefined}
                                            className="text-[#0f2230] font-semibold text-[0.95rem] no-underline hover:text-[#007ea7] transition-colors"
                                        >
                                            {value}
                                        </a>
                                    ) : (
                                        <p className="text-[#0f2230] font-semibold text-[0.95rem] m-0">{value}</p>
                                    )}
                                    {sub && <p className="text-[#5c7080] text-[0.82rem] mt-0.5 m-0">{sub}</p>}
                                </div>
                            </div>
                        ))}

                        {/* Redes sociales */}
                        <div
                            className="rounded-2xl p-5"
                            style={{
                                background: "rgba(255,255,255,0.95)",
                                border: "1px solid rgba(0,169,214,0.12)",
                                boxShadow: "0 8px 24px rgba(0,126,167,0.07)",
                            }}
                        >
                            <p className="text-[0.75rem] font-semibold tracking-wide uppercase text-[#00a9d6] mb-3">Síguenos en</p>
                            <div className="flex gap-3">
                                {socialLinks.map(({ href, label, icon }) => (
                                    <a
                                        key={label}
                                        href={href}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={label}
                                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                                        style={{ background: "#00a9d6" }}
                                        onMouseEnter={e => e.currentTarget.style.background = "#007ea7"}
                                        onMouseLeave={e => e.currentTarget.style.background = "#00a9d6"}
                                    >
                                        <img src={icon} alt={label} className="w-5 h-5 object-contain" />
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* ── Libro de Reclamaciones ── */}
                        <Link
                            to="/libro-reclamaciones"
                            className="group rounded-2xl p-5 flex items-center gap-4 no-underline transition-all duration-200 hover:-translate-y-0.5"
                            style={{
                                background: "linear-gradient(135deg, #fff8f5 0%, #fff3ee 100%)",
                                border: "1.5px solid rgba(254,86,17,0.2)",
                                boxShadow: "0 8px 24px rgba(254,86,17,0.08)",
                            }}
                        >
                            <span className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:scale-110"
                                  style={{ background: "linear-gradient(135deg, #fe5611, #e04000)" }}>
                                <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm-1 1.5L18.5 9H13V3.5ZM8 17h8v1.5H8V17Zm0-3h8v1.5H8V14Zm0-3h5v1.5H8V11Z" />
                                </svg>
                            </span>
                            <div className="flex-1">
                                <p className="text-[0.75rem] font-semibold tracking-wide uppercase text-[#fe5611] mb-0.5">Atención al cliente</p>
                                <p className="text-[#0f2230] font-bold text-[0.98rem] m-0">Libro de Reclamaciones</p>
                                <p className="text-[#7a5a50] text-[0.8rem] mt-0.5 m-0">Registra tu queja o reclamo aquí</p>
                            </div>
                            <svg viewBox="0 0 24 24" fill="none" stroke="#fe5611" strokeWidth={2} className="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>

                        {/* Mapa embed */}
                        <div className="rounded-2xl overflow-hidden" style={{ boxShadow: "0 8px 24px rgba(0,126,167,0.10)", border: "1px solid rgba(0,169,214,0.12)" }}>
                            <iframe
                                title="Ubicación MeggaMusic"
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.0!2d-79.846!3d-6.778!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sAv.+Juan+Cuglivan+884%2C+Chiclayo!5e0!3m2!1ses!2spe!4v1"
                                width="100%"
                                height="200"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
