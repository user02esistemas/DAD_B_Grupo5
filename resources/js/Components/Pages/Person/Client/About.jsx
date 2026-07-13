import { Link } from "react-router-dom";

const compromisos = [
    {
        icon: "bi-shield-check",
        title: "Garantía",
        text: "1 año de garantía en todos nuestros productos.",
    },
    {
        icon: "bi-tags",
        title: "Precios",
        text: "Te ofrecemos los mejores precios del mercado todos los días.",
    },
    {
        icon: "bi-headset",
        title: "Servicio",
        text: "Te brindamos el mejor servicio de la mano de amables y expertos asesores.",
    },
    {
        icon: "bi-journal-text",
        title: "Libro de Reclamaciones",
        text: "Atendemos tus reclamos y quejas de forma clara y oportuna.",
        to: "/libro-reclamaciones",
    },
];

export default function About() {
    return (
        <div className="font-poppins">
            {/* ── Nosotros ── */}
            <section className="mt-[68px] w-full bg-[#f4fbff] py-16 md:mt-[93px] max-md:py-12">
                <div className="mx-auto max-w-[88%]">
                    <div className="mb-10 text-center">
                        <span className="inline-flex rounded-full bg-white px-5 py-2 text-sm font-bold uppercase tracking-[1px] text-[#007ea7] shadow-[0_8px_22px_rgba(0,126,167,0.10)]">
                            Nosotros
                        </span>
                        <h1 className="mx-auto mt-5 max-w-[760px] text-[2.6rem] font-extrabold leading-tight text-[#10293b] max-md:text-[2rem]">
                            Megga Music Chiclayo
                        </h1>
                        <p className="mx-auto mt-3 max-w-[760px] text-[1.05rem] leading-8 text-[#435466]">
                            Instrumentos, accesorios y asesoría musical para
                            encontrar el sonido que buscas.
                        </p>
                    </div>

                    <div className="grid grid-cols-[1.05fr_0.95fr] items-center gap-10 rounded-lg border border-[#c7edf8] bg-white p-8 shadow-[0_18px_45px_rgba(0,75,115,0.12)] max-lg:grid-cols-1 max-md:p-4">
                        <div className="overflow-hidden rounded-lg bg-[#eaf7ff]">
                            <img
                                src="/img/nosotros.png"
                                alt="Portada Megga Music Chiclayo"
                                className="block aspect-[16/9] h-auto w-full object-contain"
                            />
                        </div>

                        <div className="max-lg:text-center">
                            <h2 className="text-[2rem] font-bold leading-tight text-[#10293b] max-md:text-[1.7rem]">
                                Sonido, calidad y atención cercana
                            </h2>
                            <p className="mt-5 text-[1rem] leading-8 text-[#435466]">
                                En Megga Music Chiclayo creemos en el poder de
                                la música para conectar emociones y culturas.
                                Ofrecemos instrumentos y accesorios que inspiran,
                                desde sonidos clásicos hasta propuestas modernas.
                            </p>
                            <p className="mt-4 text-[1rem] leading-8 text-[#435466]">
                                Nuestro compromiso es brindar productos de
                                calidad, atención personalizada y una experiencia
                                agradable para músicos de todos los niveles.
                            </p>

                            <div className="mt-7 grid grid-cols-3 gap-3 max-sm:grid-cols-1">
                                {[
                                    ["Calidad", "Productos confiables"],
                                    ["Asesoría", "Atención personalizada"],
                                    ["Chiclayo", "Av. Juan Cuglivan #884"],
                                ].map(([title, text]) => (
                                    <div
                                        key={title}
                                        className="rounded-lg border border-[#c9eef8] bg-[#fbfdff] p-4"
                                    >
                                        <strong className="block text-[#007ea7]">
                                            {title}
                                        </strong>
                                        <span className="mt-1 block text-sm leading-5 text-[#667481]">
                                            {text}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Misión y Visión ── */}
            <section id="myv" className="w-full py-20">
                <div className="mx-auto max-w-[90%]">
                    <div className="mb-10 text-center">
                        <span className="inline-flex rounded-full bg-[#e4f8ff] px-5 py-2 text-sm font-bold uppercase tracking-[1px] text-[#007ea7]">
                            Misión y Visión
                        </span>
                    </div>

                    <div className="flex flex-wrap justify-center gap-8">
                    {[
                        {
                            title: "Misión",
                            icon: "bi-bullseye",
                            text: "Brindar instrumentos y accesorios de calidad que inspiren creatividad y pasión musical en cada cliente.",
                        },
                        {
                            title: "Visión",
                            icon: "bi-eye",
                            text: "Ser líderes en la venta de instrumentos musicales, destacando por excelencia y compromiso con la música.",
                        },
                    ].map(({ title, icon, text }) => (
                        <div
                            key={title}
                            className="w-[520px] max-w-full rounded-lg border border-[#c7edf8] bg-white px-9 py-8 shadow-[0_14px_32px_rgba(0,126,167,0.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(0,126,167,0.16)]"
                        >
                            <div className="flex items-start gap-5 max-md:flex-col max-md:items-center max-md:text-center">
                                <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#e4f8ff] text-[2rem] text-[#007ea7] shadow-[0_10px_24px_rgba(0,169,214,0.14)]">
                                    <i className={`bi ${icon}`} />
                                </span>
                                <div>
                                    <h3 className="m-0 text-[1.45rem] font-bold text-[#007ea7]">
                                        {title}
                                    </h3>
                                    <p className="mt-3 text-[16px] leading-7 text-[#435466]">
                                    {text}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    </div>
                </div>
            </section>

            {/* ── Nuestro Compromiso ── */}
            <section id="compromiso" className="w-full mb-[15vh]">
                <div className="max-w-[90%] mx-auto">
                    <h3 className="text-[#007ea7] font-semibold pb-[25px] text-[2rem] uppercase max-md:text-center">
                        Nuestro compromiso
                    </h3>
                    <div className="my-[35px] w-full flex text-center justify-center flex-wrap gap-[28px]">
                        {compromisos.map(({ icon, title, text, to }) => (
                            <div
                                key={title}
                                className="w-[285px] rounded-lg border border-[#c7edf8] bg-white p-7 shadow-[0_12px_28px_rgba(0,126,167,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(0,126,167,0.16)]"
                            >
                                <span className="mx-auto flex h-[86px] w-[86px] items-center justify-center rounded-full bg-[#e4f8ff] text-[2.4rem] text-[#007ea7] shadow-[0_10px_24px_rgba(0,169,214,0.18)]">
                                    <i className={`bi ${icon}`} />
                                </span>
                                <h4 className="mt-6 text-[1.25rem] font-bold text-[#007ea7]">
                                    {title}
                                </h4>
                                <p className="mt-3 text-[16px] font-medium leading-7 text-[#435466]">
                                    {text}
                                </p>
                                {to && (
                                    <Link
                                        to={to}
                                        className="mt-5 inline-flex rounded-lg bg-[#00a9d6] px-5 py-3 text-sm font-bold text-white no-underline transition-colors hover:bg-[#007ea7]"
                                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                    >
                                        Ver libro
                                    </Link>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Ubicación ── */}
            <section
                id="ubicacion"
                className="w-full mb-[15vh] bg-[#f4fbff] py-16"
            >
                <div className="max-w-[90%] mx-auto">
                    <h3 className="text-[#007ea7] text-[2rem] mb-10 uppercase text-center font-semibold">
                        Ubicación
                    </h3>
                    <div className="grid grid-cols-[0.8fr_1.2fr] gap-8 items-stretch max-lg:grid-cols-1">
                        <div className="flex flex-col justify-center rounded-lg border border-[#c7edf8] bg-white p-8 shadow-[0_10px_30px_rgba(0,126,167,0.10)]">
                            <span className="text-[#00a9d6] text-sm font-bold uppercase tracking-[1px]">
                                Visítanos
                            </span>
                            <h4 className="mt-3 mb-4 text-[1.8rem] leading-tight font-bold text-[#123047]">
                                Megga Music Chiclayo
                            </h4>
                            <p className="text-[#435466] leading-7 mb-6">
                                Encuentra instrumentos, accesorios y
                                asesoramiento musical en nuestra tienda.
                            </p>

                            <div className="space-y-4 text-[#263746]">
                                <p className="flex items-start gap-3 m-0">
                                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e4f8ff] text-[#007ea7]">
                                        <i className="bi bi-geo-alt-fill" />
                                    </span>
                                    <span>
                                        Av. Juan Cuglivan #884, Chiclayo - Perú
                                    </span>
                                </p>
                                <p className="flex items-start gap-3 m-0">
                                    <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e4f8ff] text-[#007ea7]">
                                        <i className="bi bi-telephone-fill" />
                                    </span>
                                    <span>967 271 498</span>
                                </p>
                            </div>

                            <a
                                href="https://maps.app.goo.gl/fdgAHTrecU9CHhrWA"
                                target="_blank"
                                rel="noreferrer"
                                className="mt-8 inline-flex w-fit items-center gap-2 rounded-lg bg-[#00a9d6] px-6 py-3 text-white no-underline font-semibold shadow-[0_10px_22px_rgba(0,169,214,0.25)] transition-colors hover:bg-[#007ea7]"
                            >
                                <i className="bi bi-map" />
                                Cómo llegar
                            </a>
                        </div>

                        <div className="relative min-h-[420px] overflow-hidden rounded-lg border border-[#c7edf8] shadow-[0_14px_34px_rgba(0,75,115,0.14)] max-md:min-h-[320px]">
                            <iframe
                                src="https://www.google.com/maps?q=Megga%20Music%20Chiclayo%2C%20Av.%20Juan%20Cuglivan%20884%2C%20Chiclayo%2C%20Peru&output=embed"
                                className="absolute inset-0 h-full w-full border-0"
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Ubicación Megga Music"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
