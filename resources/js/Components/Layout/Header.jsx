import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../Cart/CartContext';

const socialLinks = [
    { href: 'https://www.facebook.com/colmemusic?locale=es_LA',         img: '/img/facebook.svg',  alt: 'Facebook' },
    { href: 'https://www.instagram.com/MeggaMusic_instrumentos/',        img: '/img/instagram.svg', alt: 'Instagram' },
    { href: 'https://www.tiktok.com/@MeggaMusiccix',                     img: '/img/tiktok.svg',    alt: 'TikTok' },
    { href: 'https://www.youtube.com/channel/UCBYloQzyO20TZfttyNlC_Lg', img: '/img/youtube.svg',   alt: 'YouTube' },
];

const categorias = [
    { to: '/catalogo/guitarras',  label: 'Guitarras' },
    { to: '/catalogo/ukeleles',   label: 'Ukeleles' },
    { to: '/catalogo/violines',   label: 'Violines' },
    { to: '/catalogo/teclados',   label: 'Teclados' },
    { to: '/catalogo/baterias',   label: 'Baterías' },
    { to: '/catalogo/viento',     label: 'Viento' },
    { to: '/catalogo/accesorios', label: 'Accesorios' },
];

export default function Header() {
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const isActive = (path) => location.pathname === path;
    const { setOpen, count } = useCart();

    return (
        <>
            <style>{`
                .nav-link-underline {
                    position: relative;
                }
                .nav-link-underline::after {
                    content: '';
                    position: absolute;
                    bottom: -2px;
                    left: 50%;
                    right: 50%;
                    height: 2px;
                    background: linear-gradient(90deg, #00a9d6, #007ea7);
                    border-radius: 2px;
                    transition: left 0.25s ease, right 0.25s ease;
                }
                .nav-link-underline:hover::after,
                .nav-link-underline.active::after {
                    left: 0;
                    right: 0;
                }
                .dropdown-menu {
                    opacity: 0;
                    visibility: hidden;
                    transform: translateY(8px);
                    transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
                }
                .dropdown-parent:hover .dropdown-menu {
                    opacity: 1;
                    visibility: visible;
                    transform: translateY(0);
                }
            `}</style>

            <header className="w-full fixed top-0 z-100000 font-poppins">

                {/* ── Barra superior ── */}
                <div className="hidden md:block w-full"
                     style={{ background: "linear-gradient(90deg, #0096bd 0%, #00a9d6 50%, #00bde8 100%)" }}>
                    <div className="max-w-[85%] mx-auto h-10.5 flex justify-between items-center">

                        {/* Redes sociales */}
                        <div className="flex items-center gap-1">
                            {socialLinks.map(({ href, img, alt }) => (
                                <a
                                    key={alt}
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center justify-center w-7 h-7 rounded-full transition-all duration-200 hover:bg-white/20"
                                    aria-label={alt}
                                >
                                    <img src={img} alt={alt} className="w-3.75 h-3.75" />
                                </a>
                            ))}
                        </div>

                        {/* Teléfono */}
                        <a
                            href="https://wa.me/51967271498?text=Hola%2C%20me%20gustar%C3%ADa%20recibir%20m%C3%A1s%20informaci%C3%B3n"
                            className="flex items-center gap-2 no-underline group"
                        >
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors duration-200">
                                <img src="/img/phone.svg" alt="" className="h-3 w-3" />
                            </span>
                            <span className="text-white text-[0.82rem] font-medium tracking-wide">
                                967 271 498
                            </span>
                        </a>
                    </div>
                </div>

                {/* ── Barra principal ── */}
                <div
                    className="w-full h-18 max-md:h-20 relative"
                    style={{
                        background: "rgba(255,255,255,0.92)",
                        backdropFilter: "blur(14px)",
                        WebkitBackdropFilter: "blur(14px)",
                        borderBottom: "1px solid rgba(0,169,214,0.15)",
                        boxShadow: "0 4px 24px rgba(0,126,167,0.10)",
                    }}
                >
                    <div className="max-w-[85%] max-md:max-w-[98%] mx-auto flex justify-between items-center h-full">

                        {/* Logo */}
                        <Link to="/" className="shrink-0">
                            <img src="/img/logo-principal.png" alt="MeggaMusic" className="w-37.5 max-md:w-32.5" />
                        </Link>

                        {/* ── Links desktop ── */}
                        <nav className="hidden md:flex items-center gap-1">

                            <Link
                                to="/"
                                className={`nav-link-underline${isActive('/') ? ' active' : ''} no-underline font-medium px-4 py-2 text-[14.5px] transition-colors duration-200 rounded-lg
                                    ${isActive('/') ? 'text-[#007ea7]' : 'text-[#1a1a2e] hover:text-[#007ea7]'}`}
                            >
                                Inicio
                            </Link>

                            {/* Dropdown: Nosotros */}
                            <div className="dropdown-parent relative">
                                <Link
                                    to="/nosotros"
                                    className="nav-link-underline no-underline font-medium text-[#1a1a2e] hover:text-[#007ea7] px-4 py-2 text-[14.5px] transition-colors duration-200 flex items-center gap-1"
                                >
                                    Nosotros
                                    <svg className="w-3 h-3 opacity-60 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </Link>
                                <div className="dropdown-menu absolute top-[calc(100%+10px)] left-0 min-w-45 rounded-2xl overflow-hidden z-50"
                                     style={{
                                         background: "rgba(255,255,255,0.97)",
                                         border: "1px solid rgba(0,169,214,0.18)",
                                         boxShadow: "0 16px 40px rgba(0,126,167,0.14), 0 4px 12px rgba(0,0,0,0.06)",
                                     }}>
                                    <div className="h-0.75 w-full" style={{ background: "linear-gradient(90deg, #00a9d6, #007ea7)" }} />
                                    <div className="py-2 px-1">
                                        <Link to="/nosotros"           className="block px-4 py-2.5 text-[13.5px] font-medium text-[#333] hover:text-[#007ea7] hover:bg-[#eaf8fc] rounded-xl transition-all duration-150 no-underline">Misión y Visión</Link>
                                        <Link to="/nosotros#ubicacion" className="block px-4 py-2.5 text-[13.5px] font-medium text-[#333] hover:text-[#007ea7] hover:bg-[#eaf8fc] rounded-xl transition-all duration-150 no-underline">Ubicación</Link>
                                    </div>
                                </div>
                            </div>

                            {/* Dropdown: Productos */}
                            <div className="dropdown-parent relative">
                                <button className="nav-link-underline no-underline font-medium text-[#1a1a2e] hover:text-[#007ea7] px-4 py-2 text-[14.5px] transition-colors duration-200 flex items-center gap-1 bg-transparent border-none cursor-pointer">
                                    Productos
                                    <svg className="w-3 h-3 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div className="dropdown-menu absolute top-[calc(100%+10px)] left-0 min-w-42.5 rounded-2xl overflow-hidden z-50"
                                     style={{
                                         background: "rgba(255,255,255,0.97)",
                                         border: "1px solid rgba(0,169,214,0.18)",
                                         boxShadow: "0 16px 40px rgba(0,126,167,0.14), 0 4px 12px rgba(0,0,0,0.06)",
                                     }}>
                                    <div className="h-0.75 w-full" style={{ background: "linear-gradient(90deg, #00a9d6, #007ea7)" }} />
                                    <div className="py-2 px-1">
                                        {categorias.map(({ to, label }) => (
                                            <Link key={to} to={to} className="block px-4 py-2.5 text-[13.5px] font-medium text-[#333] hover:text-[#007ea7] hover:bg-[#eaf8fc] rounded-xl transition-all duration-150 no-underline">
                                                {label}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <Link
                                to="/contacto"
                                className={`nav-link-underline${isActive('/contacto') ? ' active' : ''} no-underline font-medium px-4 py-2 text-[14.5px] transition-colors duration-200
                                    ${isActive('/contacto') ? 'text-[#007ea7]' : 'text-[#1a1a2e] hover:text-[#007ea7]'}`}
                            >
                                Contacto
                            </Link>
                        </nav>

                        {/* ── Iconos carrito + perfil ── */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setOpen(true)}
                                className="relative flex items-center justify-center w-10 h-10 rounded-xl cursor-pointer bg-transparent border-none transition-all duration-200 hover:bg-[#eaf8fc] group"
                                aria-label="Abrir carrito"
                            >
                                <img src="/img/cart.svg" alt="Carrito" className="w-5.5 transition-transform duration-200 group-hover:scale-110" />
                                {count > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 flex items-center justify-center rounded-full text-[10px] font-bold text-white px-1"
                                          style={{ background: '#fe5611', boxShadow: '0 2px 6px rgba(254,86,17,0.5)' }}>
                                        {count}
                                    </span>
                                )}
                            </button>

                            <a
                                href="/login"
                                className="flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 hover:bg-[#eaf8fc] group"
                            >
                                <img src="/img/user.svg" alt="Login" className="w-5.5 transition-transform duration-200 group-hover:scale-110" />
                            </a>

                            {/* Botón hamburguesa mobile */}
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                aria-label="Toggle menu"
                                className={[
                                    'md:hidden flex flex-col justify-center items-center cursor-pointer',
                                    'w-10 h-10 rounded-xl border-none transition-all duration-300',
                                    menuOpen
                                        ? 'bg-[#007ea7]'
                                        : 'bg-linear-to-br from-[#00a9d6] to-[#007ea7]',
                                ].join(' ')}
                                style={{ boxShadow: '0 4px 14px rgba(0,169,214,0.4)' }}
                            >
                                <span className={`bg-white h-[2.5px] w-5 rounded block transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-1.75' : 'mb-1.25'}`} />
                                <span className={`bg-white h-[2.5px] w-5 rounded block transition-all duration-300 ${menuOpen ? 'opacity-0' : 'mb-1.25'}`} />
                                <span className={`bg-white h-[2.5px] w-5 rounded block transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-1.75' : ''}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* ── Menú mobile ── */}
                <div
                    className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? 'max-h-150 opacity-100' : 'max-h-0 opacity-0'}`}
                    style={{
                        background: "rgba(255,255,255,0.98)",
                        backdropFilter: "blur(14px)",
                        borderBottom: menuOpen ? "1px solid rgba(0,169,214,0.15)" : "none",
                        boxShadow: menuOpen ? "0 8px 24px rgba(0,126,167,0.12)" : "none",
                    }}
                >
                    <nav className="px-5 py-4 flex flex-col gap-1">
                        <Link
                            to="/"
                            onClick={() => setMenuOpen(false)}
                            className={`px-4 py-3 rounded-xl text-[14px] font-medium no-underline transition-all duration-150
                                ${isActive('/') ? 'bg-[#eaf8fc] text-[#007ea7]' : 'text-[#1a1a2e] hover:bg-[#f4fbff] hover:text-[#007ea7]'}`}
                        >
                            Inicio
                        </Link>

                        <Link
                            to="/nosotros"
                            onClick={() => setMenuOpen(false)}
                            className="px-4 py-3 rounded-xl text-[14px] font-medium text-[#1a1a2e] hover:bg-[#f4fbff] hover:text-[#007ea7] no-underline transition-all duration-150"
                        >
                            Nosotros
                        </Link>

                        {/* Categorías en mobile */}
                        <div className="px-4 py-2">
                            <p className="text-[11px] font-semibold tracking-widest text-[#00a9d6] uppercase mb-2">Productos</p>
                            <div className="grid grid-cols-2 gap-1">
                                {categorias.map(({ to, label }) => (
                                    <Link
                                        key={to}
                                        to={to}
                                        onClick={() => setMenuOpen(false)}
                                        className="px-3 py-2 rounded-lg text-[13px] font-medium text-[#333] hover:bg-[#eaf8fc] hover:text-[#007ea7] no-underline transition-all duration-150"
                                    >
                                        {label}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <Link
                            to="/contacto"
                            onClick={() => setMenuOpen(false)}
                            className="px-4 py-3 rounded-xl text-[14px] font-medium text-[#1a1a2e] hover:bg-[#f4fbff] hover:text-[#007ea7] no-underline transition-all duration-150"
                        >
                            Contacto
                        </Link>
                    </nav>
                </div>

            </header>
        </>
    );
}
