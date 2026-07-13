import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

/* ── Design tokens ────────────────────────────────────── */
const SB = {
    bg:         '#0b1120',
    accent:     '#4CB8EF',
    accentSoft: 'rgba(76,184,239,0.10)',
    accentLine: 'rgba(76,184,239,0.25)',
    accentGlow: 'rgba(76,184,239,0.18)',
    text:       '#7a8ca4',
    textMid:    '#a8b9ce',
    textBright: '#d8e4f0',
    hoverBg:    'rgba(255,255,255,0.045)',
    activeBg:   'rgba(76,184,239,0.10)',
    border:     'rgba(255,255,255,0.06)',
    divider:    'rgba(255,255,255,0.05)',
};

/* ── Helpers ──────────────────────────────────────────── */
const setHover  = (e, on) => {
    e.currentTarget.style.background = on ? SB.hoverBg    : 'transparent';
    e.currentTarget.style.color      = on ? SB.textBright : SB.text;
};
const setActive = (e, on) => {
    e.currentTarget.style.background   = on ? SB.activeBg : SB.hoverBg;
    e.currentTarget.style.color        = on ? SB.accent   : SB.textBright;
};

/* ── Section label ────────────────────────────────────── */
function SectionLabel({ children }) {
    return (
        <div style={{
            padding: '18px 18px 5px',
            fontSize: '0.61rem', fontWeight: 700,
            letterSpacing: '1.8px', textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.22)',
            userSelect: 'none',
        }}>
            {children}
        </div>
    );
}

/* ── NavItem (top-level link) ─────────────────────────── */
function NavItem({ href, icon, children, active }) {
    return (
        <a
            href={href}
            className="flex items-center gap-3 no-underline text-[0.845rem] font-medium transition-all duration-200 cursor-pointer"
            style={{
                padding:      '10px 16px',
                margin:       '1px 8px',
                borderRadius: '10px',
                color:        active ? SB.accent     : SB.text,
                background:   active ? SB.activeBg   : 'transparent',
                boxShadow:    active ? `inset 3px 0 0 ${SB.accent}, 0 0 18px ${SB.accentGlow}` : 'none',
                fontWeight:   active ? 600 : 500,
            }}
            onMouseEnter={e => { if (!active) setHover(e, true); }}
            onMouseLeave={e => { if (!active) setHover(e, false); }}
        >
            <i
                className={`bi ${icon} text-[1rem]`}
                style={{ color: active ? SB.accent : 'inherit', opacity: active ? 1 : 0.65, flexShrink: 0, width: 18, textAlign: 'center' }}
            />
            <span>{children}</span>
        </a>
    );
}

/* ── NavGroup (collapsible section) ──────────────────── */
function NavGroup({ id, icon, label, openGroup, onToggle, children }) {
    const open = openGroup === id;
    return (
        <div style={{ margin: '1px 8px', borderRadius: 10 }}>
            {/* Header button */}
            <button
                onClick={() => onToggle(id)}
                className="w-full flex items-center gap-3 text-[0.845rem] font-medium transition-all duration-200 cursor-pointer select-none text-left"
                style={{
                    padding:      '10px 16px',
                    borderRadius: 10, border: 'none',
                    color:      open ? SB.accent     : SB.text,
                    background: open ? SB.accentSoft : 'transparent',
                }}
                onMouseEnter={e => { if (!open) { e.currentTarget.style.background = SB.hoverBg; e.currentTarget.style.color = SB.textBright; } }}
                onMouseLeave={e => { if (!open) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = SB.text; } }}
            >
                <i
                    className={`bi ${icon} text-[1rem]`}
                    style={{ color: open ? SB.accent : 'inherit', opacity: open ? 1 : 0.65, flexShrink: 0, width: 18, textAlign: 'center' }}
                />
                <span style={{ flex: 1 }}>{label}</span>
                <i
                    className={`bi bi-chevron-right text-[0.68rem] transition-transform duration-250 ${open ? 'rotate-90' : ''}`}
                    style={{ opacity: open ? 0.7 : 0.35 }}
                />
            </button>

            {/* Children with connecting line */}
            {open && (
                <div style={{
                    margin: '2px 0 6px 22px',
                    paddingLeft: '12px',
                    borderLeft: `1.5px solid ${SB.accentLine}`,
                }}>
                    {children}
                </div>
            )}
        </div>
    );
}

/* ── NavSub (child item inside group) ────────────────── */
function NavSub({ to, href, icon, children, active }) {
    const base = {
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '8px 10px',
        margin: '1px 0',
        borderRadius: 8,
        fontSize: '0.815rem',
        textDecoration: 'none',
        transition: 'all 0.18s ease',
        cursor: 'pointer',
    };
    const activeStyle = { ...base, color: SB.accent,   background: SB.accentSoft, fontWeight: 600 };
    const normalStyle = { ...base, color: SB.text,     background: 'transparent' };

    const onEnter = (e, isActive) => { if (!isActive) { e.currentTarget.style.background = SB.hoverBg; e.currentTarget.style.color = SB.textBright; } };
    const onLeave = (e, isActive) => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = SB.text; } };

    const iconEl = <i className={`bi ${icon} text-[0.85rem]`} style={{ opacity: 0.6, flexShrink: 0, width: 14, textAlign: 'center' }} />;

    if (to) {
        return (
            <NavLink
                to={to}
                style={({ isActive }) => isActive ? activeStyle : normalStyle}
                onMouseEnter={e => { onEnter(e, window.location.pathname.startsWith(to)); }}
                onMouseLeave={e => { onLeave(e, window.location.pathname.startsWith(to)); }}
            >
                {iconEl}{children}
            </NavLink>
        );
    }

    return (
        <a
            href={href}
            style={active ? activeStyle : normalStyle}
            onMouseEnter={e => onEnter(e, active)}
            onMouseLeave={e => onLeave(e, active)}
        >
            {iconEl}{children}
        </a>
    );
}

/* ── AdminLayout ──────────────────────────────────────── */
export default function AdminLayout({ title, icon, children }) {
    const [user, setUser]           = useState(null);
    const [sidebarOpen, setSidebar] = useState(false);
    const [clock, setClock]         = useState('');
    const [clockDate, setClockDate] = useState('');
    const [openGroup, setOpenGroup] = useState(null);
    const location = useLocation();
    const rol = user?.rol ?? '';
    const permisos = user?.permisos ?? [];
    const esAdmin = ['Administrador', 'Gerente'].includes(rol);
    const tienePermiso = (...nombres) => esAdmin || nombres.some(nombre => permisos.includes(nombre));
    const tieneClientes = tienePermiso('Ver Clientes');
    const tieneTrabajadores = tienePermiso('Ver Trabajadores');
    const tieneUsuarios = tienePermiso('Ver Usuarios');
    const tieneProveedores = tienePermiso('Ver Proveedores');
    const tieneCategorias = tienePermiso('Ver Categorías', 'Ver CategorÃ­as');
    const tieneProductos = tienePermiso('Ver Productos');
    const tieneCompras = tienePermiso('Ver Compras');
    const tieneVentas = tienePermiso('Ver Ventas');
    const tieneCalendario = tienePermiso('Ver Calendario');
    const tieneCajas = tienePermiso('Ver Cajas');
    const tieneFacturacion = tienePermiso('Ver Comprobantes');
    const puedeVerPedidosWeb = tienePermiso('Ver Pedidos Web', 'Gestionar Envios', 'Gestionar Envíos', 'Gestionar Recojos');
    const tienePreguntas = tienePermiso('Ver Preguntas');
    const tieneCalificaciones = tienePermiso('Ver Calificaciones');

    useEffect(() => {
        fetch('/api/auth/me')
            .then(r => r.ok ? r.json() : null)
            .then(data => { if (!data) window.location.href = '/login'; else setUser(data); })
            .catch(() => { window.location.href = '/login'; });
    }, []);

    useEffect(() => {
        const tick = () => {
            const now = new Date();
            setClock(now.toLocaleTimeString('es-PE'));
            setClockDate(now.toLocaleDateString('es-PE', { weekday: 'short', day: '2-digit', month: 'short' }));
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const p = location.pathname;
        if (['/admin/clientes', '/admin/trabajadores', '/admin/usuarios', '/admin/proveedores'].some(r => p.startsWith(r))) {
            setOpenGroup('personas');
        } else if (['/admin/categorias', '/admin/productos'].some(r => p.startsWith(r))) {
            setOpenGroup('inventario');
        } else if (p.startsWith('/admin/pedidos')) {
            setOpenGroup('pedidos');
        } else if (['/admin/cajas', '/admin/balances', '/admin/pagos-trabajadores'].some(r => p.startsWith(r))) {
            setOpenGroup('finanzas');
        } else if (['/admin/ventas', '/admin/compras', '/admin/cotizaciones', '/admin/comprobantes'].some(r => p.startsWith(r))) {
            setOpenGroup('comercial');
        } else if (['/admin/mi-asistencia', '/admin/asistencias'].some(r => p.startsWith(r))) {
            setOpenGroup('asistencia');
        } else if (p.startsWith('/admin/acerca-sistema')) {
            setOpenGroup('sistema');
        } else if (['/admin/preguntas', '/admin/calificaciones'].some(r => p.startsWith(r))) {
            setOpenGroup('atencion');
        }
    }, [location.pathname]);

    const toggle = (id) => setOpenGroup(openGroup === id ? null : id);

    const handleLogout = () => {
        const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
        fetch('/logout', { method: 'POST', headers: { 'X-CSRF-TOKEN': token, 'Content-Type': 'application/json' } })
            .then(() => { window.location.href = '/login'; });
    };

    return (
        <div className="flex min-h-screen">

            {/* Mobile overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-[1500] md:hidden"
                    style={{ background: 'rgba(0,0,0,0.70)', backdropFilter: 'blur(3px)' }}
                    onClick={() => setSidebar(false)}
                />
            )}

            {/* ── Sidebar ──────────────────────────────── */}
            <aside
                className={`fixed top-0 left-0 h-screen flex flex-col z-[99] transition-transform duration-300
                    ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
                style={{
                    width: 256, minWidth: 256,
                    background: SB.bg,
                    borderRight: `1px solid ${SB.border}`,
                    boxShadow: '4px 0 24px rgba(0,0,0,0.30)',
                }}
            >
                {/* Top accent bar */}
                <div className="absolute top-0 left-0 right-0 h-[2px]"
                    style={{ background: `linear-gradient(90deg, transparent 0%, ${SB.accent} 40%, ${SB.accent} 60%, transparent 100%)` }} />

                {/* ── Brand area ────────────────────── */}
                <div
                    className="flex flex-col items-center justify-center px-5 flex-shrink-0 relative overflow-hidden"
                    style={{
                        minHeight: 96,
                        borderBottom: `1px solid ${SB.border}`,
                        background: 'linear-gradient(160deg, #040e1e 0%, #071528 50%, #0b1120 100%)',
                    }}
                >
                    {/* Glow blob */}
                    <div style={{
                        position: 'absolute', top: -30, left: '50%', transform: 'translateX(-50%)',
                        width: 180, height: 80,
                        background: 'radial-gradient(ellipse, rgba(76,184,239,0.16) 0%, transparent 70%)',
                        pointerEvents: 'none',
                    }} />
                    <img
                        src="/img/logo-principal.png"
                        alt="Megga Music"
                        className="relative z-10"
                        style={{ maxWidth: 140, height: 'auto', filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.5)) brightness(1.05)' }}
                    />
                    <span style={{
                        fontSize: '0.6rem', fontWeight: 700, letterSpacing: '2px',
                        textTransform: 'uppercase', color: 'rgba(255,255,255,0.28)',
                        marginTop: 6, position: 'relative', zIndex: 1,
                    }}>
                        Panel Administrativo
                    </span>
                </div>

                {/* ── Navigation ────────────────────── */}
                <nav
                    className="flex-1 overflow-y-auto overflow-x-hidden py-2"
                    style={{ scrollbarWidth: 'thin', scrollbarColor: `${SB.accentLine} transparent` }}
                >
                    <SectionLabel>General</SectionLabel>

                    <NavItem href="/dashboard" icon="bi-speedometer2" active={location.pathname === '/dashboard'}>
                        Dashboard
                    </NavItem>

                    {(tieneClientes || tieneTrabajadores || tieneUsuarios || tieneProveedores) && <>
                        <SectionLabel>Gestión de personas</SectionLabel>
                        <NavGroup id="personas" icon="bi-people" label="Personas y accesos" openGroup={openGroup} onToggle={toggle}>
                            {tieneClientes && <NavSub to="/admin/clientes" icon="bi-person">Clientes</NavSub>}
                            {tieneTrabajadores && <NavSub to="/admin/trabajadores" icon="bi-person-lines-fill">Trabajadores</NavSub>}
                            {tieneUsuarios && <NavSub to="/admin/usuarios" icon="bi-person-badge">Usuarios</NavSub>}
                            {tieneProveedores && <NavSub to="/admin/proveedores" icon="bi-truck">Proveedores</NavSub>}
                        </NavGroup>
                    </>}

                    {(tieneCategorias || tieneProductos) && <>
                        <SectionLabel>Catálogo e inventario</SectionLabel>
                        <NavGroup id="inventario" icon="bi-box-seam" label="Catálogo" openGroup={openGroup} onToggle={toggle}>
                            {tieneCategorias && <NavSub to="/admin/categorias" icon="bi-grid-3x3-gap">Categorías</NavSub>}
                            {tieneProductos && <NavSub to="/admin/productos" icon="bi-box2-heart">Productos</NavSub>}
                        </NavGroup>
                    </>}

                    {(tieneCompras || tieneVentas || tieneFacturacion || puedeVerPedidosWeb) && <>
                        <SectionLabel>Gestión de compras y ventas</SectionLabel>
                        {(tieneCompras || tieneVentas || tieneFacturacion) && (
                            <NavGroup id="comercial" icon="bi-cash-coin" label="Compras y ventas" openGroup={openGroup} onToggle={toggle}>
                                {tieneVentas && <NavSub to="/admin/ventas" icon="bi-graph-up-arrow">Ventas</NavSub>}
                                {tieneCompras && <NavSub to="/admin/compras" icon="bi-basket3">Compras</NavSub>}
                                {tieneVentas && <NavSub to="/admin/cotizaciones" icon="bi-file-earmark-text">Cotizaciones</NavSub>}
                                {tieneFacturacion && <NavSub to="/admin/comprobantes" icon="bi-receipt-cutoff">Facturación / Notas y Anulaciones</NavSub>}
                            </NavGroup>
                        )}
                        {puedeVerPedidosWeb && (
                            <NavGroup id="pedidos" icon="bi-globe" label="Pedidos web" openGroup={openGroup} onToggle={toggle}>
                                {tienePermiso('Ver Pedidos Web') && <NavSub to="/admin/pedidos" icon="bi-list-ul">Todos los pedidos</NavSub>}
                                {tienePermiso('Gestionar Envios', 'Gestionar Envíos') && <NavSub to="/admin/pedidos-envio" icon="bi-truck">Para envío</NavSub>}
                                {tienePermiso('Gestionar Recojos') && <NavSub to="/admin/pedidos-recojo" icon="bi-shop">Para recojo</NavSub>}
                            </NavGroup>
                        )}
                    </>}

                    {(tienePreguntas || tieneCalificaciones) && <>
                        <SectionLabel>Atención al cliente</SectionLabel>
                        <NavGroup id="atencion" icon="bi-headset" label="Clientes" openGroup={openGroup} onToggle={toggle}>
                            {tienePreguntas && <NavSub to="/admin/preguntas" icon="bi-question-circle">Preguntas</NavSub>}
                            {tieneCalificaciones && <NavSub to="/admin/calificaciones" icon="bi-star">Calificaciones</NavSub>}
                        </NavGroup>
                    </>}

                    {(tieneCajas || rol === 'Administrador') && <>
                        <SectionLabel>Caja y finanzas</SectionLabel>
                        <NavGroup id="finanzas" icon="bi-wallet2" label="Caja y balances" openGroup={openGroup} onToggle={toggle}>
                            {tieneCajas && <NavSub to="/admin/cajas" icon="bi-cash-stack">Cajas</NavSub>}
                            {rol === 'Administrador' && <NavSub to="/admin/balances" icon="bi-bar-chart-line">Balances</NavSub>}
                            {rol === 'Administrador' && <NavSub to="/admin/pagos-trabajadores" icon="bi-currency-dollar">Pagos de trabajadores</NavSub>}
                        </NavGroup>
                    </>}

                    <SectionLabel>Operaciones internas</SectionLabel>
                    <NavGroup id="asistencia" icon="bi-clipboard-check" label="Asistencia" openGroup={openGroup} onToggle={toggle}>
                        <NavSub to="/admin/mi-asistencia" icon="bi-clock-history">Mi asistencia</NavSub>
                        {esAdmin && <NavSub to="/admin/asistencias" icon="bi-calendar-check">Control de asistencias</NavSub>}
                    </NavGroup>
                    {tieneCalendario && (
                        <NavGroup id="agenda" icon="bi-calendar-week" label="Agenda" openGroup={openGroup} onToggle={toggle}>
                            <NavSub to="/admin/calendario" icon="bi-calendar-event">Calendario</NavSub>
                        </NavGroup>
                    )}

                    {esAdmin && <>
                        <SectionLabel>Reportes y control</SectionLabel>
                        <NavGroup id="reportes" icon="bi-bar-chart-line" label="Reportes" openGroup={openGroup} onToggle={toggle}>
                            <NavSub href="#" icon="bi-graph-up">Ventas</NavSub>
                            <NavSub href="#" icon="bi-bag-check">Compras</NavSub>
                            <NavSub href="#" icon="bi-box-seam">Inventario</NavSub>
                            <NavSub href="#" icon="bi-wallet2">Finanzas</NavSub>
                        </NavGroup>
                        <NavGroup id="seguridad" icon="bi-shield-lock" label="Seguridad" openGroup={openGroup} onToggle={toggle}>
                            <NavSub href="#" icon="bi-activity">Auditoría de acciones</NavSub>
                            <NavSub href="#" icon="bi-person-check">Actividad de usuarios</NavSub>
                        </NavGroup>
                    </>}

                    <SectionLabel>Sistema</SectionLabel>

                    <NavGroup id="sistema" icon="bi-info-circle" label="Acerca del sistema" openGroup={openGroup} onToggle={toggle}>
                        <NavSub to="/admin/acerca-sistema" icon="bi-award">Información</NavSub>
                    </NavGroup>

                    {/* ── Logout ────────────────────── */}
                    <div style={{ margin: '10px 8px 8px', paddingTop: 10, borderTop: `1px solid ${SB.divider}` }}>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 text-[0.845rem] font-medium transition-all duration-200 cursor-pointer text-left"
                            style={{
                                padding: '10px 16px', borderRadius: 10,
                                border: `1px solid transparent`,
                                background: 'transparent',
                                color: SB.text,
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.background    = 'rgba(239,68,68,0.10)';
                                e.currentTarget.style.color         = '#fca5a5';
                                e.currentTarget.style.borderColor   = 'rgba(239,68,68,0.20)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.background  = 'transparent';
                                e.currentTarget.style.color       = SB.text;
                                e.currentTarget.style.borderColor = 'transparent';
                            }}
                        >
                            <i className="bi bi-box-arrow-right text-[1rem]" style={{ opacity: 0.65, flexShrink: 0, width: 18, textAlign: 'center' }} />
                            <span>Cerrar sesión</span>
                        </button>
                    </div>
                </nav>
            </aside>

            {/* ── Content area ─────────────────────────── */}
            <div
                className="flex flex-col min-h-screen bg-[#f1f5f9] w-full transition-all duration-300"
                style={{ marginLeft: 256 }}
            >
                {/* Topbar */}
                <header
                    className="sticky top-0 w-full bg-white flex items-center justify-between gap-5 z-10 flex-shrink-0"
                    style={{
                        height: 120,
                        paddingLeft: '2rem', paddingRight: '2rem',
                        borderLeft:   '6px solid #4CB8EF',
                        borderBottom: '2.5px solid rgba(76,184,239,0.25)',
                        boxShadow:    '0 12px 50px 12px rgba(0,0,0,0.05)',
                    }}
                >
                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setSidebar(true)}
                        className="md:hidden text-2xl text-[#64748b] p-1 rounded-lg hover:bg-[#f0f9ff] hover:text-[#4CB8EF] border-none bg-transparent cursor-pointer"
                    >
                        <i className="bi bi-list" />
                    </button>

                    {/* Title */}
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        <i
                            className={`${icon} flex-shrink-0`}
                            style={{ fontSize: 'clamp(1.6rem,2.5vw,2rem)', color: '#4CB8EF', filter: 'drop-shadow(0 2px 4px rgba(76,184,239,0.30))' }}
                        />
                        <h2
                            className="m-0 font-black text-[#0f172a] whitespace-nowrap overflow-hidden text-ellipsis"
                            style={{ fontSize: 'clamp(1.4rem,2.2vw,1.9rem)', letterSpacing: '-0.01em' }}
                        >
                            {title}
                        </h2>
                    </div>

                    {/* User + Clock */}
                    <div className="flex items-center gap-4 flex-shrink-0">
                        {user && (
                            <span
                                className="hidden sm:flex items-center gap-2 rounded-full text-sm text-[#334155] whitespace-nowrap overflow-hidden text-ellipsis"
                                style={{
                                    maxWidth: 340, padding: '9px 22px',
                                    background: 'linear-gradient(135deg,#f0f9ff 0%,#fff 100%)',
                                    border: '1.5px solid rgba(76,184,239,0.25)',
                                    boxShadow: '0 2px 8px rgba(76,184,239,0.10)',
                                }}
                            >
                                <i className="bi bi-person-circle text-[#4CB8EF]" style={{ fontSize: '1.75rem' }} />
                                <strong className="text-[#4CB8EF] font-bold">{user.nombre}</strong>
                                <span>({user.rol})</span>
                            </span>
                        )}
                        <div
                            className="flex flex-col items-center justify-center text-center flex-shrink-0 font-mono font-semibold text-[#1e293b]"
                            style={{
                                minWidth: 75, padding: '12px',
                                fontSize: 'clamp(1rem,1.8vw,1.4rem)', letterSpacing: '0.04em', lineHeight: 1.3,
                                background: 'rgba(255,255,255,0.80)', backdropFilter: 'blur(8px)',
                                border: '1px solid rgba(76,184,239,0.20)', borderRadius: 28,
                                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                            }}
                        >
                            <span>{clock}</span>
                            <span
                                className="font-sans font-medium uppercase tracking-widest text-[#4CB8EF] w-full whitespace-nowrap"
                                style={{ fontSize: '0.6rem', marginTop: 10, paddingTop: 5, borderTop: '1px dashed rgba(76,184,239,0.30)' }}
                            >
                                {clockDate}
                            </span>
                        </div>
                    </div>
                </header>

                {/* Main content */}
                <main className="flex-1 p-6 w-full box-border">
                    {children}
                </main>
            </div>
        </div>
    );
}
