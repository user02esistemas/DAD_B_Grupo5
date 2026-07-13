import { Link } from 'react-router-dom';

const footerLinks = [
    { to: '/', label: 'PORTADA' },
    { to: '/nosotros', label: 'NOSOTROS' },
    { to: '/catalogo', label: 'PRODUCTOS' },
    { to: '/libro-reclamaciones', label: 'LIBRO DE RECLAMACIONES' },
    { href: '#footer', label: 'PREGUNTAS FRECUENTES' },
    { href: '#footer', label: 'CONTACTO' },
];

const socialLinks = [
    { href: 'https://www.facebook.com/colmemusic?locale=es_LA', icon: '/img/facebook.svg', label: 'Facebook' },
    { href: 'https://www.instagram.com/MeggaMusic_instrumentos/', icon: '/img/instagram.svg', label: 'Instagram' },
    { href: 'https://www.tiktok.com/@MeggaMusiccix', icon: '/img/tiktok.svg', label: 'TikTok' },
    { href: 'https://www.youtube.com/channel/UCBYloQzyO20TZfttyNlC_Lg', icon: '/img/youtube.svg', label: 'YouTube' },
];

const contactItems = [
    {
        label: 'Chiclayo - Peru',
        icon: (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#00b8e6]" aria-hidden="true">
                <path d="M12 2C8.14 2 5 5.14 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.86-3.14-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5Z" />
            </svg>
        ),
    },
    {
        label: '967 271 498',
        href: 'https://wa.me/51967271498',
        icon: (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#00b8e6]" aria-hidden="true">
                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.24.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2Z" />
            </svg>
        ),
    },
    {
        label: 'ventas@meggamusicperu.com',
        href: 'mailto:ventas@meggamusicperu.com',
        icon: (
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-[#00b8e6]" aria-hidden="true">
                <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 4-8 5-8-5V6l8 5 8-5v2Z" />
            </svg>
        ),
    },
];

function FooterLink({ item }) {
    const className = 'block py-3 text-white no-underline text-[15px] font-medium border-b border-dashed border-white/25 hover:text-[#51d8ff] transition-colors';

    if (item.to) {
        return (
            <Link to={item.to} className={className} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                {item.label}
            </Link>
        );
    }

    return (
        <a href={item.href} className={className}>
            {item.label}
        </a>
    );
}

export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer id="footer" className="relative w-full bg-[#16486f] text-white font-poppins border-t-[3px] border-[#00a9d6]">
            <div className="max-w-[86%] mx-auto pt-20 pb-8 max-lg:max-w-[92%] max-md:pt-12">
                <div className="grid grid-cols-[1.35fr_1fr_1fr_1fr] gap-12 items-start max-lg:grid-cols-2 max-md:grid-cols-1 max-md:gap-9">
                    <div>
                        <Link to="/" className="inline-flex items-center gap-3 no-underline">
                            <img src="/img/icono.png" alt="Megga Music" className="w-[64px] h-[64px] object-contain" />
                            <span className="text-white text-[2.2rem] leading-none font-extrabold tracking-normal max-md:text-[1.9rem]">
                                meggamusic
                            </span>
                        </Link>
                    </div>

                    <div className="space-y-5">
                        {contactItems.map(({ label, href, icon }) => {
                            const content = (
                                <>
                                    <span className="shrink-0">{icon}</span>
                                    <span>{label}</span>
                                </>
                            );

                            return href ? (
                                <a
                                    key={label}
                                    href={href}
                                    target={href.startsWith('http') ? '_blank' : undefined}
                                    rel={href.startsWith('http') ? 'noreferrer' : undefined}
                                    className="flex items-center gap-3 text-white no-underline text-[15px] hover:text-[#51d8ff] transition-colors"
                                >
                                    {content}
                                </a>
                            ) : (
                                <div key={label} className="flex items-center gap-3 text-white text-[15px]">
                                    {content}
                                </div>
                            );
                        })}
                    </div>

                    <nav aria-label="Enlaces del footer">
                        {footerLinks.map((item) => (
                            <FooterLink key={item.label} item={item} />
                        ))}
                    </nav>

                    <div className="flex items-start gap-5 max-md:flex-col">
                        <p className="m-0 text-[16px] font-medium">Siguenos en:</p>
                        <div className="flex flex-wrap gap-3">
                            {socialLinks.map(({ href, icon, label }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={label}
                                    className="w-[52px] h-[52px] rounded-full bg-[#00a9d6] flex items-center justify-center shadow-[0_8px_18px_rgba(0,0,0,0.16)] hover:bg-[#20c4ee] hover:-translate-y-1 transition-all"
                                >
                                    <img src={icon} alt="" className="w-6 h-6 object-contain" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-14 pt-5 border-t border-dashed border-white/30 flex items-center justify-between gap-5 max-md:flex-col max-md:items-start">
                    <p className="m-0 text-[15px]">
                        meggamusic - Todos los derechos reservados | version 1.0
                    </p>
                    <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="w-[50px] h-[50px] rounded-full bg-white/25 text-white border-none cursor-pointer flex items-center justify-center hover:bg-[#00a9d6] transition-colors"
                        aria-label="Volver arriba"
                    >
                        <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-current stroke-2" aria-hidden="true">
                            <path d="M12 19V5" strokeLinecap="round" />
                            <path d="m5 12 7-7 7 7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </footer>
    );
}
