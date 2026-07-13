import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const categorias = [
    { slug: "guitarras", label: "Guitarras", img: "/img/guitarras.png" },
    { slug: "ukeleles", label: "Ukeleles", img: "/img/ukeleles.png" },
    { slug: "violines", label: "Violines", img: "/img/violines.png" },
    { slug: "teclados", label: "Teclados", img: "/img/teclados.png" },
    { slug: "baterias", label: "Baterías", img: "/img/baterias.png" },
    {
        slug: "viento",
        label: "Vientos",
        img: "https://amadeus123.com/cdn/shop/files/TB200.png?v=1720918836",
    },
    { slug: "accesorios", label: "Accesorios", img: "/img/accesorios.png" },
];

const promociones = [
    {
        id: 84,
        slug: "guitarras",
        img: "https://audiomusica.vtexassets.com/arquivos/ids/162777-800-auto?v=638648567836730000&width=800&height=auto&aspect=true",
        nombre: "Guitarra acústica Ibanez GA3 OAM Open Pore Ambar",
        precioAntes: "S/ 769.00",
    },
    {
        id: 68,
        slug: "teclados",
        img: "https://audiomusica.vtexassets.com/arquivos/ids/158895-800-auto?v=638073207249930000&width=800&height=auto&aspect=true",
        nombre: "Teclado Casio CT-S410C2 Casiotone - Black",
        precioAntes: "S/ 1350.00",
    },
];

const brandLogos = [
    { src: "/img/marcas/marcas01.jpg", alt: "Marca 1" },
    { src: "/img/marcas/marca02.png", alt: "Marca 2" },
    { src: "/img/marcas/marca03.png", alt: "Marca 3" },
    { src: "/img/marcas/marca04.jpg", alt: "Marca 4" },
    { src: "/img/marcas/marca05.jpg", alt: "Marca 5" },
    { src: "/img/marcas/marca06.png", alt: "Marca 6" },
    { src: "/img/marcas/marca07.png", alt: "Marca 7" },
    { src: "/img/marcas/marca08.png", alt: "Marca 8" },
    { src: "/img/marcas/marca09.png", alt: "Marca 9" },
    { src: "/img/marcas/marca10.webp", alt: "Marca 10" },
];

const infoCards = [
    {
        icon: "bi-truck",
        title: "Envíos a todo el Perú",
        sub: "Rápido y seguro",
    },
    {
        icon: "bi-chat-dots",
        title: "Contáctanos",
        sub: "(+51) 979 224 000",
    },
    {
        icon: "bi-clock",
        title: "Horarios de atención",
        sub: "Lunes a sábado de 10am a 8pm",
    },
    {
        icon: "bi-geo-alt",
        title: "Encuéntranos",
        sub: "Av. Juan Cuglivan #884",
        bold: "CHICLAYO",
    },
];

const heroProducts = [
    {
        slug: "guitarras",
        label: "Guitarra acústica",
        img: "/img/guitarra.png",
        text: "/img/guitarra-text.png",
        productClass:
            "max-w-[530px] max-h-[700px] max-lg:max-w-[420px] max-md:max-w-[290px] max-md:max-h-[400px]",
        textClass: "max-w-[620px] max-lg:max-w-[480px] max-md:max-w-[320px]",
        glow: "rgba(34,211,238,0.25)",
    },
    {
        slug: "guitarras",
        label: "Guitarra eléctrica",
        img: "/img/guitarra electrica.png",
        text: "/img/guitarra electrica-text.png",
        productClass:
            "max-w-[520px] max-h-[680px] max-lg:max-w-[410px] max-md:max-w-[280px] max-md:max-h-[390px]",
        textClass: "max-w-[620px] max-lg:max-w-[480px] max-md:max-w-[320px]",
        glow: "rgba(167,139,250,0.25)",
    },
    {
        slug: "baterias",
        label: "Batería acústica",
        img: "/img/bateria.png",
        text: "/img/bareria-text.png",
        productClass:
            "max-w-[600px] max-h-[500px] max-lg:max-w-[460px] max-md:max-w-[310px] max-md:max-h-[270px]",
        textClass: "max-w-[620px] max-lg:max-w-[480px] max-md:max-w-[320px]",
        glow: "rgba(251,146,60,0.25)",
    },
    {
        slug: "teclados",
        label: "Teclado musical",
        img: "/img/teclado.png",
        text: "/img/teclado-text.png",
        productClass:
            "max-w-[640px] max-h-[460px] max-lg:max-w-[480px] max-md:max-w-[320px] max-md:max-h-[270px]",
        textClass: "max-w-[620px] max-lg:max-w-[480px] max-md:max-w-[320px]",
        glow: "rgba(34,211,238,0.25)",
    },
];

export default function Home() {
    const [activeHeroProduct, setActiveHeroProduct] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setActiveHeroProduct(
                (current) => (current + 1) % heroProducts.length,
            );
        }, 3600);

        return () => clearInterval(timer);
    }, []);

    const getHeroSlideState = (index) => {
        if (activeHeroProduct === index) {
            return "z-20 opacity-100";
        }

        return "pointer-events-none z-0 opacity-0";
    };

    const getHeroProductState = (index) => {
        if (activeHeroProduct === index) {
            return "translate-x-0 scale-100 opacity-100";
        }

        const previousIndex =
            (activeHeroProduct - 1 + heroProducts.length) % heroProducts.length;

        return index === previousIndex
            ? "-translate-x-[24%] scale-[0.94] opacity-0"
            : "translate-x-[24%] scale-[0.94] opacity-0";
    };

    return (
        <div className="font-poppins">
            <style>
                {`
                    @keyframes brand-marquee {
                        from { transform: translateX(0); }
                        to { transform: translateX(-50%); }
                    }
                    @keyframes hero-glow-pulse {
                        0%, 100% { opacity: 0.55; transform: scale(1); }
                        50%       { opacity: 0.85; transform: scale(1.06); }
                    }
                    .hero-dot-grid {
                        background-image: radial-gradient(circle, rgba(0,169,214,0.18) 1px, transparent 1px);
                        background-size: 28px 28px;
                    }
                `}
            </style>

            {/* ── Hero principal ── */}
            <section className="relative mt-20 h-150 overflow-hidden md:mt-26.5 max-xl:h-165 max-md:h-160"
                     style={{ background: "#eaf7ff" }}>

                {/* Portada original con overlay oscuro */}
                <img
                    src="/img/portada.png"
                    alt="Portada Megga Music"
                    className="absolute inset-0 h-full w-full object-cover object-[left_top] opacity-100"
                />

                {/* Grilla de puntos decorativa */}
                <div className="hero-dot-grid absolute inset-0 pointer-events-none" />

                {/* Orb de luz cyan izquierdo */}
                <div
                    className="absolute left-[3%] top-[15%] w-[380px] h-[380px] rounded-full pointer-events-none"
                    style={{
                        background: "radial-gradient(circle, rgba(0,169,214,0.18) 0%, transparent 70%)",
                        animation: "hero-glow-pulse 4s ease-in-out infinite",
                    }}
                />

                {/* Orb de luz derecho */}
                <div
                    className="absolute right-[8%] bottom-0 w-[300px] h-[300px] rounded-full pointer-events-none"
                    style={{
                        background: "radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)",
                        animation: "hero-glow-pulse 4s ease-in-out infinite 2s",
                    }}
                />

                {/* Productos animados - lado derecho (igual que antes) */}
                <div
                    className="absolute inset-y-0 right-[2%] flex w-[53%] items-center justify-end overflow-hidden max-lg:w-[58%] max-md:inset-x-0 max-md:bottom-4 max-md:top-auto max-md:h-[280px] max-md:w-full max-md:px-4"
                    aria-label="Ofertas destacadas"
                >
                    {heroProducts.map((item, index) => (
                        <Link
                            key={item.label}
                            to={`/catalogo/${item.slug}`}
                            className={[
                                "absolute inset-0 grid grid-cols-[minmax(260px,0.98fr)_minmax(240px,1.02fr)] items-center gap-5 no-underline",
                                "transition-opacity duration-500 ease-out",
                                "max-lg:grid-cols-[minmax(180px,0.92fr)_minmax(200px,1.08fr)] max-lg:gap-3",
                                "max-md:grid-cols-[0.96fr_1.04fr] max-md:px-4",
                                getHeroSlideState(index),
                            ].join(" ")}
                        >
                            <div className="justify-self-end max-md:max-w-[270px]">
                                <img
                                    src={item.text}
                                    alt={`Precio de ${item.label}`}
                                    className={`block w-full object-contain ${item.textClass || "max-w-[620px] max-lg:max-w-[480px] max-md:max-w-[320px]"}`}
                                />
                            </div>
                            <img
                                src={item.img}
                                alt={item.label}
                                className={`w-full justify-self-center object-contain transition-all duration-700 ease-out ${getHeroProductState(index)} ${item.productClass}`}
                                style={{ filter: `drop-shadow(0 0 28px ${item.glow})` }}
                            />
                        </Link>
                    ))}
                </div>

                {/* Dots de navegación */}
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                    {heroProducts.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setActiveHeroProduct(i)}
                            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer border-none
                                ${i === activeHeroProduct
                                    ? "w-7 bg-[#00c8ff]"
                                    : "w-1.5 bg-white/25 hover:bg-white/50"}`}
                            aria-label={`Slide ${i + 1}`}
                        />
                    ))}
                </div>
            </section>

            {/* ── Promociones ── */}
            <section className="py-[60px] text-center">
                <h2 className="text-[2.4rem] font-extrabold mb-[35px] relative after:content-[''] after:block after:w-[120px] after:h-1 after:rounded-[10px] after:bg-[#00a9d6] after:mx-auto after:mt-[10px]">
                    Promociones
                </h2>
                <div className="flex justify-center items-start gap-[25px] flex-wrap px-5">
                    {promociones.map((promo) => (
                        <div
                            key={promo.id}
                            data-id={promo.id}
                            className="relative bg-white rounded-[18px] overflow-hidden w-[280px] min-h-[380px] shadow-[0_5px_20px_rgba(0,0,0,0.08)] transition-all duration-[350ms] hover:-translate-y-[10px] hover:scale-[1.02] hover:shadow-[0_12px_30px_rgba(0,169,214,0.25)]"
                        >
                            <img
                                src={promo.img}
                                alt={promo.nombre}
                                className="w-full h-[200px] object-contain bg-white p-[15px] transition-transform duration-300 hover:scale-[1.08]"
                            />
                            <div className="p-[18px_16px] text-left bg-white">
                                <h3 className="text-[1rem] font-bold text-[#333] mb-2 min-h-[45px]">
                                    {promo.nombre}
                                </h3>
                                <p className="line-through text-[#999] text-[0.9rem]">
                                    Antes: {promo.precioAntes}
                                </p>
                                <p className="text-[0.85rem] text-[#666] mt-2 mb-3">
                                    <strong>Precio:</strong>{" "}
                                    <span className="precio-producto text-[1.2rem] font-bold text-[#007ea7]">
                                        Cargando...
                                    </span>
                                </p>
                                <Link
                                    to={`/catalogo/${promo.slug}`}
                                    className="block bg-gradient-to-br from-[#00a9d6] to-[#007ea7] py-3 text-center rounded-[10px] text-white font-bold no-underline tracking-[0.5px] transition-all duration-300 hover:from-[#20c4ee] hover:to-[#006a86] hover:-translate-y-[3px]"
                                >
                                    Ver oferta
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="pb-16 pt-2">
                <div className="mx-auto max-w-[90%] overflow-hidden rounded-lg border border-[#d7eef6] bg-white py-8 shadow-[0_10px_28px_rgba(0,126,167,0.08)]">
                    <h2 className="mb-7 text-center text-[1.6rem] font-bold uppercase text-[#007ea7]">
                        Marcas que trabajamos
                    </h2>

                    <div className="relative overflow-hidden">
                        <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-20 bg-gradient-to-r from-white to-transparent" />
                        <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-20 bg-gradient-to-l from-white to-transparent" />

                        <div
                            className="flex w-max items-center hover:[animation-play-state:paused]"
                            style={{ animation: "brand-marquee 26s linear infinite" }}
                        >
                            {[0, 1].map((copy) => (
                                <div
                                    key={copy}
                                    className="flex shrink-0 items-center gap-6 px-3"
                                    aria-hidden={copy === 1}
                                >
                                    {brandLogos.map((logo) => (
                                        <div
                                            key={`${copy}-${logo.src}`}
                                            className="flex h-[96px] min-w-[180px] items-center justify-center rounded-lg border border-[#e7f4f8] bg-[#fbfdff] px-7 shadow-sm transition-transform duration-300 hover:-translate-y-1 max-md:h-[82px] max-md:min-w-[150px] max-md:px-5"
                                        >
                                            <img
                                                src={logo.src}
                                                alt={logo.alt}
                                                className="max-h-[62px] max-w-full object-contain transition-transform duration-300 hover:scale-105 max-md:max-h-[52px]"
                                            />
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ── Productos / Categorías ── */}
            <section id="productos" className="w-full my-[6vh] mb-[12vh]">
                <div className="max-w-[85%] mx-auto">
                    <p className="text-center text-[2rem] font-semibold uppercase">
                        Productos
                    </p>
                    <div className="mt-[5vh] flex justify-between flex-wrap gap-[50px]">
                        {categorias.map((cat) => (
                            <div
                                key={cat.slug}
                                className="group relative w-[313px] h-[313px] overflow-hidden rounded-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.1)] cursor-pointer"
                            >
                                <img
                                    src={cat.img}
                                    alt={cat.label}
                                    className="w-full h-full object-cover border border-[#ddd] rounded-[10px] transition-transform duration-300 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-[rgba(0,126,167,0.72)] flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <Link
                                        to={`/catalogo/${cat.slug}`}
                                        className="text-white text-[2rem] font-semibold tracking-[0.5px] text-center no-underline"
                                    >
                                        {cat.label}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Información antes del footer ── */}
            <section className="bg-[#f4fbff] py-14">
                <div className="mx-auto max-w-[90%]">
                    <div className="grid grid-cols-4 gap-5 max-xl:grid-cols-2 max-md:grid-cols-1">
                        {infoCards.map(({ icon, title, sub, bold }) => (
                            <div
                                key={title}
                                className="group relative overflow-hidden rounded-lg border border-[#c9eef8] bg-white p-6 shadow-[0_10px_26px_rgba(0,126,167,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(0,169,214,0.18)]"
                            >
                                <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[#00a9d6] to-[#007ea7]" />
                                <div className="flex items-start gap-4">
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e3f8ff] text-[1.8rem] text-[#007ea7] transition-colors duration-300 group-hover:bg-[#00a9d6] group-hover:text-white">
                                        <i className={`bi ${icon}`} />
                                    </span>

                                    <div>
                                        <h5 className="m-0 text-[1.08rem] font-bold text-[#0f2230]">
                                            {title}
                                        </h5>
                                        {bold && (
                                            <span className="mt-2 block text-sm font-bold uppercase tracking-[0.5px] text-[#007ea7]">
                                                {bold}
                                            </span>
                                        )}
                                        <p className="m-0 mt-2 text-[0.95rem] font-medium leading-6 text-[#5c6b78]">
                                            {sub}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
