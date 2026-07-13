@php
    $rol      = session('roles', '');
    $permisos = session('permisos', []);
    $current  = Route::currentRouteName() ?? '';
    $esAdmin  = in_array($rol, ['Administrador', 'Gerente'], true);

    $tieneClientes     = $esAdmin || in_array('Ver Clientes', $permisos, true);
    $tieneTrabajadores = $esAdmin || in_array('Ver Trabajadores', $permisos, true);
    $tieneUsuarios     = $esAdmin || in_array('Ver Usuarios', $permisos, true);
    $tieneProveedores  = $esAdmin || in_array('Ver Proveedores', $permisos, true);
    $tieneCategorias   = $esAdmin || in_array('Ver Categorías', $permisos, true) || in_array('Ver CategorÃ­as', $permisos, true);
    $tieneProductos    = $esAdmin || in_array('Ver Productos', $permisos, true);
    $tieneCompras      = $esAdmin || in_array('Ver Compras', $permisos, true);
    $tieneVentas       = $esAdmin || in_array('Ver Ventas', $permisos, true);
    $tieneCalendario   = $esAdmin || in_array('Ver Calendario', $permisos, true);
    $tieneCajas        = $esAdmin || in_array('Ver Cajas', $permisos, true);
    $tieneFacturacion  = $esAdmin || in_array('Ver Comprobantes', $permisos, true);

    $puedeVerPedidosWeb = $esAdmin
        || in_array('Ver Pedidos Web', $permisos, true)
        || in_array('Gestionar Envios', $permisos, true)
        || in_array('Gestionar Envíos', $permisos, true)
        || in_array('Gestionar Recojos', $permisos, true);

    $tienePreguntas      = $esAdmin || in_array('Ver Preguntas', $permisos, true);
    $tieneCalificaciones = $esAdmin || in_array('Ver Calificaciones', $permisos, true);

    $routeUrl = fn (string $name, string $fallback = '#') => Route::has($name) ? route($name) : $fallback;
    $isActive = fn (array $routes) => in_array($current, $routes, true);

    $personasRoutes    = ['clientes.index', 'trabajadores.index', 'admin.usuarios', 'admin.proveedores'];
    $inventarioRoutes  = ['admin.categorias', 'admin.productos'];
    $comercialRoutes   = ['admin.ventas', 'admin.ventas.nueva', 'admin.compras', 'admin.compras.nueva', 'admin.cotizaciones', 'admin.cotizaciones.nueva', 'admin.cotizaciones.show', 'admin.cotizaciones.editar', 'admin.comprobantes'];
    $pedidosRoutes     = ['admin.pedidos', 'admin.pedidos.envio', 'admin.pedidos.recojo'];
    $atencionRoutes    = ['admin.preguntas', 'admin.calificaciones'];
    $finanzasRoutes    = ['admin.cajas', 'admin.balances', 'admin.pagos-trabajadores'];
    $asistenciaRoutes  = ['admin.mi-asistencia', 'admin.asistencias'];
    $sistemaRoutes     = ['admin.acerca-sistema'];

    $personasOpen    = $isActive($personasRoutes);
    $inventarioOpen  = $isActive($inventarioRoutes);
    $comercialOpen   = $isActive($comercialRoutes);
    $pedidosOpen     = $isActive($pedidosRoutes);
    $atencionOpen    = $isActive($atencionRoutes);
    $finanzasOpen    = $isActive($finanzasRoutes);
    $asistenciaOpen  = $isActive($asistenciaRoutes);
    $sistemaOpen     = $isActive($sistemaRoutes);
@endphp

<aside class="sidebar">
    <div class="brand">
        <img src="{{ asset('img/logo-principal.png') }}" alt="MeggaMusic">
        <span class="brand-subtitle">Panel Administrativo</span>
    </div>

    <nav class="nav" aria-label="Menú administrativo">
        <div class="section-label">General</div>

        <a class="nav-item {{ $current === 'dashboard' ? 'active' : '' }}" href="{{ route('dashboard') }}">
            <i class="bi bi-speedometer2"></i><span>Dashboard</span>
        </a>

        @if($tieneClientes || $tieneTrabajadores || $tieneUsuarios || $tieneProveedores)
            <div class="section-label">Gestión de personas</div>
            <details class="nav-group {{ $personasOpen ? 'has-active' : '' }}" {{ $personasOpen ? 'open' : '' }}>
                <summary><i class="bi bi-people"></i><span>Personas y accesos</span></summary>

                @if($tieneClientes)
                    <a class="nav-sub nav-clientes {{ $current === 'clientes.index' ? 'active' : '' }}" href="{{ route('clientes.index') }}">
                        <i class="bi bi-person"></i> Clientes
                    </a>
                @endif
                @if($tieneTrabajadores)
                    <a class="nav-sub {{ $current === 'trabajadores.index' ? 'active' : '' }}" href="{{ route('trabajadores.index') }}">
                        <i class="bi bi-person-lines-fill"></i> Trabajadores
                    </a>
                @endif
                @if($tieneUsuarios)
                    <a class="nav-sub {{ $current === 'admin.usuarios' ? 'active' : '' }}" href="{{ $routeUrl('admin.usuarios') }}">
                        <i class="bi bi-person-badge"></i> Usuarios
                    </a>
                @endif
                @if($tieneProveedores)
                    <a class="nav-sub {{ $current === 'admin.proveedores' ? 'active' : '' }}" href="{{ $routeUrl('admin.proveedores') }}">
                        <i class="bi bi-truck"></i> Proveedores
                    </a>
                @endif
            </details>
        @endif

        @if($tieneCategorias || $tieneProductos)
            <div class="section-label">Catálogo e inventario</div>
            <details class="nav-group {{ $inventarioOpen ? 'has-active' : '' }}" {{ $inventarioOpen ? 'open' : '' }}>
                <summary><i class="bi bi-box-seam"></i><span>Catálogo</span></summary>

                @if($tieneCategorias)
                    <a class="nav-sub {{ $current === 'admin.categorias' ? 'active' : '' }}" href="{{ $routeUrl('admin.categorias') }}">
                        <i class="bi bi-grid-3x3-gap"></i> Categorías
                    </a>
                @endif
                @if($tieneProductos)
                    <a class="nav-sub {{ $current === 'admin.productos' ? 'active' : '' }}" href="{{ $routeUrl('admin.productos') }}">
                        <i class="bi bi-box2-heart"></i> Productos
                    </a>
                @endif
            </details>
        @endif

        @if($tieneCompras || $tieneVentas || $tieneFacturacion || $puedeVerPedidosWeb)
            <div class="section-label">Gestión de compras y ventas</div>
            <details class="nav-group nav-operaciones {{ $comercialOpen ? 'has-active' : '' }}" {{ $comercialOpen ? 'open' : '' }}>
                <summary><i class="bi bi-cash-coin"></i><span>Compras y ventas</span></summary>

                @if($tieneVentas)
                    <a class="nav-sub {{ $current === 'admin.ventas' ? 'active' : '' }}" href="{{ $routeUrl('admin.ventas') }}">
                        <i class="bi bi-graph-up-arrow"></i> Ventas
                    </a>
                @endif
                @if($tieneCompras)
                    <a class="nav-sub {{ $current === 'admin.compras' ? 'active' : '' }}" href="{{ $routeUrl('admin.compras') }}">
                        <i class="bi bi-basket3"></i> Compras
                    </a>
                @endif
                @if($tieneFacturacion)
                    <a class="nav-sub {{ $current === 'admin.comprobantes' ? 'active' : '' }}" href="{{ $routeUrl('admin.comprobantes') }}">
                        <i class="bi bi-receipt"></i> Comprobantes
                    </a>
                @endif
                @if($tieneVentas)
                    <a class="nav-sub {{ str_starts_with($current, 'admin.cotizaciones') ? 'active' : '' }}" href="{{ $routeUrl('admin.cotizaciones') }}">
                        <i class="bi bi-file-earmark-text"></i> Cotizaciones
                    </a>
                @endif
                @if($tieneVentas || $tieneCompras)
                    <a class="nav-sub" href="#" title="Las anulaciones actuales se gestionan desde Ventas y Compras">
                        <i class="bi bi-arrow-counterclockwise"></i> Devoluciones / anulaciones
                    </a>
                @endif
            </details>
        @endif

        @if($puedeVerPedidosWeb)
            <details class="nav-group {{ $pedidosOpen ? 'has-active' : '' }}" {{ $pedidosOpen ? 'open' : '' }}>
                <summary><i class="bi bi-globe"></i><span>Pedidos web</span></summary>

                @if($esAdmin || in_array('Ver Pedidos Web', $permisos, true))
                    <a class="nav-sub {{ $current === 'admin.pedidos' ? 'active' : '' }}" href="{{ $routeUrl('admin.pedidos') }}">
                        <i class="bi bi-list-ul"></i> Todos los pedidos
                    </a>
                @endif
                @if($esAdmin || in_array('Gestionar Envios', $permisos, true) || in_array('Gestionar Envíos', $permisos, true))
                    <a class="nav-sub {{ $current === 'admin.pedidos.envio' ? 'active' : '' }}" href="{{ $routeUrl('admin.pedidos.envio') }}">
                        <i class="bi bi-truck"></i> Para envío
                    </a>
                @endif
                @if($esAdmin || in_array('Gestionar Recojos', $permisos, true))
                    <a class="nav-sub {{ $current === 'admin.pedidos.recojo' ? 'active' : '' }}" href="{{ $routeUrl('admin.pedidos.recojo') }}">
                        <i class="bi bi-shop"></i> Para recojo
                    </a>
                @endif
            </details>
        @endif

        @if($tienePreguntas || $tieneCalificaciones)
            <div class="section-label">Atención al cliente</div>
            <details class="nav-group {{ $atencionOpen ? 'has-active' : '' }}" {{ $atencionOpen ? 'open' : '' }}>
                <summary><i class="bi bi-headset"></i><span>Clientes</span></summary>

                @if($tienePreguntas)
                    <a class="nav-sub {{ $current === 'admin.preguntas' ? 'active' : '' }}" href="{{ $routeUrl('admin.preguntas') }}">
                        <i class="bi bi-question-circle"></i> Preguntas
                    </a>
                @endif
                @if($tieneCalificaciones)
                    <a class="nav-sub {{ $current === 'admin.calificaciones' ? 'active' : '' }}" href="{{ $routeUrl('admin.calificaciones') }}">
                        <i class="bi bi-star"></i> Calificaciones
                    </a>
                @endif
            </details>
        @endif

        @if($tieneCajas || $rol === 'Administrador')
            <div class="section-label">Caja y finanzas</div>
            <details class="nav-group nav-cajas {{ $finanzasOpen ? 'has-active' : '' }}" {{ $finanzasOpen ? 'open' : '' }}>
                <summary><i class="bi bi-wallet2"></i><span>Caja y balances</span></summary>

                @if($tieneCajas)
                    <a class="nav-sub {{ $current === 'admin.cajas' ? 'active' : '' }}" href="{{ $routeUrl('admin.cajas') }}">
                        <i class="bi bi-cash-stack"></i> Cajas
                    </a>
                @endif
                @if($rol === 'Administrador')
                    <a class="nav-sub {{ $current === 'admin.balances' ? 'active' : '' }}" href="{{ $routeUrl('admin.balances') }}">
                        <i class="bi bi-bar-chart-line"></i> Balances
                    </a>
                    <a class="nav-sub {{ $current === 'admin.pagos-trabajadores' ? 'active' : '' }}" href="{{ $routeUrl('admin.pagos-trabajadores') }}">
                        <i class="bi bi-currency-dollar"></i> Pagos de trabajadores
                    </a>
                @endif
            </details>
        @endif

        @if($esAdmin || $tieneCalendario)
            <div class="section-label">Operaciones internas</div>
        @endif

        <details class="nav-group {{ $asistenciaOpen ? 'has-active' : '' }}" {{ $asistenciaOpen ? 'open' : '' }}>
            <summary><i class="bi bi-clipboard-check"></i><span>Asistencia</span></summary>
            <a class="nav-sub {{ $current === 'admin.mi-asistencia' ? 'active' : '' }}" href="{{ $routeUrl('admin.mi-asistencia') }}">
                <i class="bi bi-clock-history"></i> Mi asistencia
            </a>
            @if($esAdmin)
                <a class="nav-sub {{ $current === 'admin.asistencias' ? 'active' : '' }}" href="{{ $routeUrl('admin.asistencias') }}">
                    <i class="bi bi-calendar-check"></i> Control de asistencias
                </a>
            @endif
        </details>

        @if($tieneCalendario)
            <details class="nav-group nav-agendas">
                <summary><i class="bi bi-calendar-week"></i><span>Agenda</span></summary>
                <a class="nav-sub" href="#">
                    <i class="bi bi-calendar-event"></i> Calendario
                </a>
            </details>
        @endif

        @if($esAdmin)
            <div class="section-label">Reportes y control</div>

            <details class="nav-group nav-reportes">
                <summary><i class="bi bi-bar-chart-line"></i><span>Reportes</span></summary>
                <a class="nav-sub" href="#"><i class="bi bi-graph-up"></i> Ventas</a>
                <a class="nav-sub" href="#"><i class="bi bi-bag-check"></i> Compras</a>
                <a class="nav-sub" href="#"><i class="bi bi-box-seam"></i> Inventario</a>
                <a class="nav-sub" href="#"><i class="bi bi-wallet2"></i> Finanzas</a>
            </details>

            <details class="nav-group">
                <summary><i class="bi bi-shield-lock"></i><span>Seguridad</span></summary>
                <a class="nav-sub" href="#"><i class="bi bi-activity"></i> Auditoría de acciones</a>
                <a class="nav-sub" href="#"><i class="bi bi-person-check"></i> Actividad de usuarios</a>
            </details>
        @endif

        <div class="section-label">Sistema</div>
        <details class="nav-group {{ $sistemaOpen ? 'has-active' : '' }}" {{ $sistemaOpen ? 'open' : '' }}>
            <summary><i class="bi bi-info-circle"></i><span>Acerca del sistema</span></summary>
            <a class="nav-sub {{ $current === 'admin.acerca-sistema' ? 'active' : '' }}" href="{{ $routeUrl('admin.acerca-sistema') }}">
                <i class="bi bi-award"></i> Información
            </a>
        </details>

        <form method="POST" action="{{ route('logout') }}">
            @csrf
            <button type="submit" class="nav-item">
                <i class="bi bi-box-arrow-right"></i><span>Cerrar sesión</span>
            </button>
        </form>
    </nav>
</aside>

<script>
(function () {
    function initSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const nav = document.querySelector('.sidebar .nav');
        if (!sidebar || !nav) return;

        const groups = sidebar.querySelectorAll('.nav-group');
        groups.forEach(group => {
            group.addEventListener('toggle', () => {
                if (group.open) {
                    groups.forEach(other => {
                        if (other !== group) other.removeAttribute('open');
                    });
                }
            });
        });

        const savedScroll = localStorage.getItem('sidebarScroll');
        if (savedScroll !== null) nav.scrollTop = parseInt(savedScroll, 10) || 0;

        window.addEventListener('beforeunload', () => {
            localStorage.setItem('sidebarScroll', nav.scrollTop);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSidebar);
    } else {
        initSidebar();
    }
})();
</script>
