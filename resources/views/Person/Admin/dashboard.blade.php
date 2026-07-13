@extends('layouts.admin')

@section('title', 'Dashboard – MeggaMusic')

@push('styles')
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <style>
        /* ── Dashboard custom ── */
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(16px); }
            to   { opacity: 1; transform: translateY(0); }
        }
        .dash-card {
            animation: fadeUp .35s ease both;
        }
        .dash-card:nth-child(1) { animation-delay: .05s; }
        .dash-card:nth-child(2) { animation-delay: .10s; }
        .dash-card:nth-child(3) { animation-delay: .15s; }
        .dash-card:nth-child(4) { animation-delay: .20s; }
        .dash-card:nth-child(5) { animation-delay: .25s; }
        .dash-card:nth-child(6) { animation-delay: .30s; }

        .kpi-card {
            background: #fff;
            border-radius: 1.25rem;
            border: 1px solid #e2e8f0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
            padding: 1.4rem 1.6rem;
            display: flex;
            align-items: center;
            gap: 1.2rem;
            cursor: pointer;
            transition: all .25s ease;
            text-decoration: none;
        }
        .kpi-card:hover {
            box-shadow: 0 8px 28px rgba(76,184,239,0.14);
            transform: translateY(-3px);
            border-color: rgba(76,184,239,0.35);
        }
        .kpi-icon {
            width: 56px; height: 56px;
            border-radius: 1rem;
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0;
        }
        .kpi-label {
            font-size: .68rem; font-weight: 700;
            text-transform: uppercase; letter-spacing: .08em;
            color: #94a3b8; margin: 0 0 .2rem;
        }
        .kpi-value {
            font-size: 2rem; font-weight: 800;
            color: #0f172a; line-height: 1;
        }

        /* Hero financial cards */
        .hero-card {
            border-radius: 1.25rem;
            padding: 1.6rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1rem;
            cursor: pointer;
            transition: transform .25s ease, box-shadow .25s ease;
        }
        .hero-card:hover { transform: translateY(-3px); }
        .hero-card-icon {
            width: 56px; height: 56px;
            border-radius: 1rem;
            background: rgba(255,255,255,0.20);
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0;
        }

        /* ── Welcome Banner ── */
        .welcome-banner {
            position: relative;
            border-radius: 1.5rem;
            overflow: hidden;
            margin-bottom: 1.75rem;
            background: linear-gradient(135deg, #050d1a 0%, #071a30 50%, #0d2d4a 100%);
            box-shadow: 0 16px 56px rgba(5,13,26,0.45), 0 0 0 1px rgba(76,184,239,0.12);
        }
        /* Dot grid pattern */
        .welcome-banner::before {
            content: '';
            position: absolute; inset: 0;
            background-image: radial-gradient(rgba(76,184,239,0.12) 1px, transparent 1px);
            background-size: 28px 28px;
            pointer-events: none;
        }
        .wb-glow-1 {
            position:absolute; top:-60px; left:40%;
            width:420px; height:240px;
            background: radial-gradient(ellipse, rgba(76,184,239,0.22) 0%, transparent 70%);
            pointer-events:none;
        }
        .wb-glow-2 {
            position:absolute; bottom:-40px; right:10%;
            width:280px; height:180px;
            background: radial-gradient(ellipse, rgba(76,184,239,0.12) 0%, transparent 70%);
            pointer-events:none;
        }
        .wb-glow-3 {
            position:absolute; top:20%; left:-30px;
            width:180px; height:180px;
            background: radial-gradient(ellipse, rgba(16,185,129,0.08) 0%, transparent 70%);
            pointer-events:none;
        }
        /* Chart card */
        .chart-card {
            background: #fff;
            border-radius: 1.25rem;
            border: 1px solid #e2e8f0;
            box-shadow: 0 2px 8px rgba(0,0,0,0.04);
            padding: 1.6rem;
            min-height: 280px;
            display: flex; flex-direction: column;
        }
    </style>
@endpush

@section('content')
    <!-- ========== TOPBAR ========== -->
    <header class="topbar">
        <button class="sidebar-toggle" onclick="toggleSidebar()">
            <i class="bi bi-list"></i>
        </button>

        <div class="welcome-text">
            <i class="bi bi-speedometer2 user-icon"></i>
            <h2>Dashboard</h2>
        </div>

        <div class="user">
            <div class="notificacion-container">
                <div class="notificacion-bell" onclick="toggleNotificaciones()">
                    <i class="bi bi-bell"></i>
                    <span class="notificacion-badge" id="notifBadge" style="display:none;">0</span>
                </div>
                <div class="notificacion-dropdown" id="notifDropdown">
                    <div class="notificacion-header">
                        <i class="bi bi-bell-fill"></i> Notificaciones
                    </div>
                    <div class="notificacion-body" id="notifBody">
                        <p class="notificacion-empty">Cargando...</p>
                    </div>
                </div>
            </div>

            @if (session('nombre_completo'))
                <span><strong>{{ session('nombre_completo') }}</strong> ({{ session('roles') }})</span>
            @else
                <strong>Invitado</strong>
            @endif
        </div>

        <div class="reloj" id="reloj"></div>
    </header>

    <!-- ========== CONTENIDO PRINCIPAL ========== -->
    <main class="main">

        <!-- ── Welcome Banner Premium ── -->
        @php
            $hora = now()->hour;
            $saludo = $hora < 12 ? 'Buenos días' : ($hora < 19 ? 'Buenas tardes' : 'Buenas noches');
            $iconoSaludo = $hora < 12 ? '☀️' : ($hora < 19 ? '🎵' : '🌙');
            $nombreCorto = explode(' ', session('nombre_completo') ?? 'Administrador')[0];
        @endphp

        <div class="welcome-banner">
            <!-- Decorative glows -->
            <div class="wb-glow-1"></div>
            <div class="wb-glow-2"></div>
            <div class="wb-glow-3"></div>

            <!-- Decorative large icon (right) -->
            <div class="hidden lg:flex items-center justify-center" style="
                position:absolute; right:2.5rem; top:50%; transform:translateY(-50%);
                width:140px; height:140px; border-radius:2rem;
                background:rgba(76,184,239,0.07); border:1px solid rgba(76,184,239,0.14);
                pointer-events:none; z-index:1;">
                <i class="bi bi-music-note-beamed" style="font-size:4rem; color:rgba(76,184,239,0.25);"></i>
            </div>

            <!-- Content -->
            <div class="relative z-10 p-7 lg:pr-52">

                <!-- Eyebrow -->
                <div class="flex items-center gap-2 mb-3">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                        style="background:rgba(76,184,239,0.15); color:#4CB8EF; border:1px solid rgba(76,184,239,0.25); letter-spacing:.06em; text-transform:uppercase;">
                        <span class="w-1.5 h-1.5 rounded-full bg-[#4CB8EF] animate-pulse inline-block"></span>
                        MeggaMusic · Panel Administrativo
                    </span>
                </div>

                <!-- Main greeting -->
                <h1 style="font-size: clamp(1.6rem,3.5vw,2.5rem); font-weight:900; color:#fff;
                            margin:0 0 .4rem; letter-spacing:-.03em; line-height:1.1;">
                    {{ $saludo }}, {{ $nombreCorto }}
                    <span style="font-size:.85em;">{{ $iconoSaludo }}</span>
                </h1>

                <!-- Subtitle -->
                <p style="font-size:.875rem; color:rgba(255,255,255,0.50); margin:0; max-width:480px;">
                    {{ now()->translatedFormat('l, d \d\e F \d\e Y') }}
                    &nbsp;·&nbsp;
                    Todo bajo control en tu tienda de instrumentos.
                </p>
            </div>
        </div>

        <!-- ── Sección Resumen ── -->
        <div class="mb-5">
            <h2 class="text-lg font-bold m-0 mb-0.5" style="color:#0f172a;">Resumen general</h2>
            <p class="text-sm m-0" style="color:#64748b;">Métricas clave del sistema en tiempo real</p>
        </div>

        <!-- ===== KPI CARDS ===== -->
        <section class="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">

            <a href="/admin/clientes" class="kpi-card dash-card" style="text-decoration:none;">
                <div class="kpi-icon" style="background:#eff6ff;">
                    <i class="bi bi-people" style="font-size:1.4rem; color:#3b82f6;"></i>
                </div>
                <div>
                    <p class="kpi-label">Clientes</p>
                    <p class="kpi-value">{{ $totalClientes }}</p>
                </div>
            </a>

            <a href="/admin/productos" class="kpi-card dash-card" style="text-decoration:none;">
                <div class="kpi-icon" style="background:#f5f3ff;">
                    <i class="bi bi-box2-heart" style="font-size:1.4rem; color:#8b5cf6;"></i>
                </div>
                <div>
                    <p class="kpi-label">Productos</p>
                    <p class="kpi-value">{{ $totalProductos }}</p>
                </div>
            </a>

            <a href="/admin/proveedores" class="kpi-card dash-card" style="text-decoration:none;">
                <div class="kpi-icon" style="background:#e0f2fe;">
                    <i class="bi bi-truck" style="font-size:1.4rem; color:#4CB8EF;"></i>
                </div>
                <div>
                    <p class="kpi-label">Proveedores</p>
                    <p class="kpi-value">{{ $totalProveedores }}</p>
                </div>
            </a>

            <div class="kpi-card dash-card">
                <div class="kpi-icon" style="background:#ecfdf5;">
                    <i class="bi bi-basket3" style="font-size:1.4rem; color:#10b981;"></i>
                </div>
                <div>
                    <p class="kpi-label">Compras</p>
                    <p class="kpi-value">{{ $cantidadCompras }}</p>
                </div>
            </div>

            <a href="/admin/usuarios" class="kpi-card dash-card" style="text-decoration:none;">
                <div class="kpi-icon" style="background:#eef2ff;">
                    <i class="bi bi-person-badge" style="font-size:1.4rem; color:#6366f1;"></i>
                </div>
                <div>
                    <p class="kpi-label">Usuarios</p>
                    <p class="kpi-value">{{ $totalUsuarios }}</p>
                </div>
            </a>

            <div class="kpi-card dash-card">
                <div class="kpi-icon" style="background:#fffbeb;">
                    <i class="bi bi-tags-fill" style="font-size:1.4rem; color:#f59e0b;"></i>
                </div>
                <div>
                    <p class="kpi-label">Categorías</p>
                    <p class="kpi-value">{{ $totalCategorias }}</p>
                </div>
            </div>

        </section>

        <!-- ===== TOTALES + GRÁFICO ===== -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-5">

            <!-- Columna de totales financieros -->
            <div class="flex flex-col gap-4">

                <!-- Total Ventas — azul MeggaMusic -->
                <article class="hero-card"
                    style="background: linear-gradient(135deg, #1a9fd4 0%, #4CB8EF 100%);
                           box-shadow: 0 8px 28px rgba(76,184,239,0.30);">
                    <div>
                        <p class="text-sm font-semibold mb-2" style="color:rgba(255,255,255,0.75);">Total Ventas</p>
                        <p class="text-3xl font-black text-white m-0 leading-tight">
                            S/ {{ number_format($totalVentas, 2) }}
                        </p>
                        <p class="text-xs mt-2 m-0" style="color:rgba(255,255,255,0.55);">
                            <i class="bi bi-arrow-up-right me-1"></i>Período actual
                        </p>
                    </div>
                    <div class="hero-card-icon">
                        <i class="bi bi-cash-stack text-white" style="font-size:1.6rem;"></i>
                    </div>
                </article>

                @if (in_array(session('roles'), ['Administrador', 'Gerente']))
                    <!-- Total Compras — verde -->
                    <article class="hero-card"
                        style="background: linear-gradient(135deg, #059669 0%, #34d399 100%);
                               box-shadow: 0 8px 28px rgba(5,150,105,0.25);">
                        <div>
                            <p class="text-sm font-semibold mb-2" style="color:rgba(255,255,255,0.75);">Total Compras</p>
                            <p class="text-3xl font-black text-white m-0 leading-tight">
                                S/ {{ number_format($totalCompras, 2) }}
                            </p>
                            <p class="text-xs mt-2 m-0" style="color:rgba(255,255,255,0.55);">
                                <i class="bi bi-cart-check me-1"></i>Período actual
                            </p>
                        </div>
                        <div class="hero-card-icon">
                            <i class="bi bi-cart-check text-white" style="font-size:1.6rem;"></i>
                        </div>
                    </article>
                @endif

                <!-- Accesos rápidos -->
                <div class="rounded-2xl p-5 bg-white" style="border:1px solid #e2e8f0; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
                    <p class="text-xs font-bold uppercase tracking-widest mb-4" style="color:#94a3b8;">Accesos rápidos</p>
                    <div class="grid grid-cols-2 gap-2">
                        @foreach ([
                            ['href'=>'/admin/ventas/nueva',  'icon'=>'bi-plus-circle-fill', 'label'=>'Nueva Venta',    'color'=>'#4CB8EF', 'bg'=>'#e0f2fe'],
                            ['href'=>'/admin/compras/nueva', 'icon'=>'bi-basket3',           'label'=>'Nueva Compra',   'color'=>'#10b981', 'bg'=>'#ecfdf5'],
                            ['href'=>'/admin/productos',     'icon'=>'bi-box2-heart',         'label'=>'Productos',      'color'=>'#8b5cf6', 'bg'=>'#f5f3ff'],
                            ['href'=>'/admin/cajas',         'icon'=>'bi-safe',               'label'=>'Cajas',          'color'=>'#f59e0b', 'bg'=>'#fffbeb'],
                        ] as $link)
                            <a href="{{ $link['href'] }}"
                                class="flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-all hover:scale-105 no-underline"
                                style="background:{{ $link['bg'] }}; text-decoration:none;">
                                <i class="bi {{ $link['icon'] }}" style="font-size:1rem; color:{{ $link['color'] }};"></i>
                                <span class="text-xs font-semibold" style="color:#334155;">{{ $link['label'] }}</span>
                            </a>
                        @endforeach
                    </div>
                </div>

            </div>

            <!-- Gráfico de categorías -->
            <article class="chart-card">

                <div class="flex items-start justify-between mb-5">
                    <div>
                        <h3 class="font-semibold m-0 mb-1" style="font-size:1rem; color:#0f172a;">
                            Categorías más vendidas
                        </h3>
                        <p class="text-xs m-0" style="color:#94a3b8;">Distribución de ventas por tipo de producto</p>
                    </div>
                    <span class="text-xs font-semibold px-3 py-1 rounded-full shrink-0"
                        style="background:#e0f2fe; color:#1a9fd4;">Este período</span>
                </div>

                <div class="flex flex-col sm:flex-row items-center gap-5 flex-1">

                    <!-- Canvas -->
                    <div class="shrink-0 flex items-center justify-center"
                        style="position:relative; width:180px; height:180px;">
                        <canvas id="graficoCategorias"></canvas>
                    </div>

                    <!-- Leyenda -->
                    @php $chartColors = ['#4CB8EF','#10b981','#8b5cf6','#f59e0b']; @endphp
                    <div class="flex flex-col gap-2 flex-1 w-full">
                        @forelse($categoriasVendidas as $idx => $cat)
                            <div class="flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-colors hover:bg-slate-50"
                                style="background:#f8fafc; border:1px solid #f1f5f9;">
                                <div class="flex items-center gap-2 min-w-0">
                                    <span class="rounded-full shrink-0"
                                        style="width:.65rem;height:.65rem;background:{{ $chartColors[$idx % 4] }};"></span>
                                    <span class="text-sm font-medium truncate" style="color:#334155;">
                                        {{ $cat->categoria ?? 'N/D' }}
                                    </span>
                                </div>
                                <span class="text-sm font-bold shrink-0 px-2 py-0.5 rounded-full"
                                    style="color:#0f172a; background:#f1f5f9;">
                                    {{ $cat->total_productos_vendidos ?? 0 }}
                                </span>
                            </div>
                        @empty
                            <div class="flex flex-col items-center justify-center py-8 text-center">
                                <i class="bi bi-bar-chart-line text-3xl mb-2" style="color:#cbd5e1;"></i>
                                <p class="text-sm m-0" style="color:#94a3b8;">Sin datos disponibles</p>
                            </div>
                        @endforelse
                    </div>

                </div>
            </article>

        </section>

    </main>
@endsection

@push('scripts')
    <script>
        // ===== RELOJ =====
        (function tickClock() {
            const el = document.getElementById('reloj');
            if (el) {
                const now = new Date();
                el.textContent = now.toLocaleTimeString('es-PE');
                el.dataset.date = now.toLocaleDateString('es-PE', { weekday: 'short', day: '2-digit', month: 'short' });
            }
            setTimeout(tickClock, 1000);
        })();

        // ===== STOCK BAJO =====
        document.addEventListener('DOMContentLoaded', () => {
            const productosStockBajo = @json($productosStockBajo);
            if (!sessionStorage.getItem('stockBajoMostrado') && productosStockBajo.length > 0) {
                let html = "<ul style='text-align:left;font-size:15px;'>";
                productosStockBajo.forEach(p => {
                    html += `<li><b>${p.Nombre}</b> — Stock: <span style='color:#ef4444;'>${p.Stock}</span> / Mínimo: ${p.StockMinimo}</li>`;
                });
                html += "</ul>";
                Swal.fire({
                    icon: 'warning',
                    title: '⚠️ Productos con Stock Bajo',
                    html,
                    confirmButtonText: 'Entendido',
                    confirmButtonColor: '#4CB8EF'
                });
                sessionStorage.setItem('stockBajoMostrado', 'true');
            }
        });

        // ===== GRÁFICO DE CATEGORÍAS =====
        document.addEventListener('DOMContentLoaded', () => {
            const data = @json($categoriasVendidas);
            if (data.length === 0) return;
            const ctx = document.getElementById('graficoCategorias').getContext('2d');
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: data.map(x => x.categoria),
                    datasets: [{
                        data: data.map(x => parseInt(x.total_productos_vendidos)),
                        backgroundColor: ['#4CB8EF', '#10b981', '#8b5cf6', '#f59e0b'],
                        borderColor: '#fff',
                        borderWidth: 6,
                        hoverOffset: 20,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '62%',
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        });

        // ===== NOTIFICACIONES =====
        function toggleNotificaciones() {
            document.getElementById('notifDropdown').classList.toggle('show');
        }
        document.addEventListener('click', function(e) {
            const container = document.querySelector('.notificacion-container');
            const dropdown  = document.getElementById('notifDropdown');
            if (container && !container.contains(e.target)) dropdown.classList.remove('show');
        });
        function cargarNotificaciones() {
            document.getElementById('notifBody').innerHTML =
                '<p class="notificacion-empty"><i class="bi bi-check-circle"></i> No hay pedidos pendientes</p>';
        }
        document.addEventListener('DOMContentLoaded', () => {
            cargarNotificaciones();
            setInterval(cargarNotificaciones, 30000);
        });
    </script>
@endpush
