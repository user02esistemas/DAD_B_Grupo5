<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ventas de la Página Web - MeggaMusic</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/dashboard.css" />
    <link rel="stylesheet" href="css/ventasWeb.css">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

</head>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-globe"></i>
                <h2>Ventas de la Página Web</h2>
            </div>
            <div class="user">
                <!-- Campana de Notificaciones -->
        <div class="notificacion-container">
          <div class="notificacion-bell" onclick="toggleNotificaciones()">
            <i class="bi bi-bell"></i>
            <span class="notificacion-badge" id="notifBadge" style="display: none;">0</span>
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
                <?php if (isset($_SESSION['nombre_completo']) && isset($_SESSION['roles'])): ?>
                    <span><strong><?= htmlspecialchars($_SESSION['nombre_completo']); ?></strong> (<?= htmlspecialchars($_SESSION['roles']); ?>)</span>
                <?php endif; ?>
            </div>
            <div class="reloj" id="reloj"></div>
        </header>

        <main class="main">
            <!-- Estadísticas -->
            <div class="stats-container">
                <div class="stat-card">
                    <div class="stat-number"><?= $stats['hoy'] ?? 0 ?></div>
                    <div class="stat-label"><i class="bi bi-calendar-day"></i> Pedidos Hoy</div>
                </div>
                <div class="stat-card envio">
                    <div class="stat-number"><?= $stats['envio_pendientes'] ?? 0 ?></div>
                    <div class="stat-label"><i class="bi bi-truck"></i> Envíos Pendientes</div>
                </div>
                <div class="stat-card recojo">
                    <div class="stat-number"><?= $stats['recojo_pendientes'] ?? 0 ?></div>
                    <div class="stat-label"><i class="bi bi-shop"></i> Recojos Pendientes</div>
                </div>
                <div class="stat-card ventas">
                    <div class="stat-number">S/ <?= number_format($stats['ventas_mes'] ?? 0, 2) ?></div>
                    <div class="stat-label"><i class="bi bi-cash-stack"></i> Ventas del Mes</div>
                </div>
            </div>

            <!-- Encabezado y búsqueda -->
            <div class="productos-header">
                <div class="buscar">
                    <i class="bi bi-search"></i>
                    <input type="text" id="buscarPedido" placeholder="Buscar por código, cliente, email..." value="<?= htmlspecialchars($search ?? ''); ?>">
                </div>
            </div>

            <!-- Tabla -->
            <table class="tabla-productos">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Contacto</th>
                        <th>Tipo Entrega</th>
                        <th>Total</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <?php if (!empty($pedidos)): ?>
                        <?php foreach ($pedidos as $p): ?>
                            <tr>
                                <td><strong><?= htmlspecialchars($p['CodigoPedido']) ?></strong></td>
                                <td><?= date('d/m/Y H:i', strtotime($p['Fecha'])) ?></td>
                                <td><?= htmlspecialchars($p['NombreCliente']) ?></td>
                                <td>
                                    <div class="contacto-info">
                                        <span><i class="bi bi-envelope"></i> <?= htmlspecialchars($p['EmailCliente']) ?></span>
                                        <span><i class="bi bi-phone"></i> <?= htmlspecialchars($p['TelefonoCliente']) ?></span>
                                    </div>
                                </td>

                                <td>
                                    <?php if ($p['TipoEntrega'] === 'Envio'): ?>
                                        <span class="badge-estado badge-envio"><i class="bi bi-truck"></i> Envío</span>
                                    <?php else: ?>
                                        <span class="badge-estado badge-recojo"><i class="bi bi-shop"></i> Recojo</span>
                                    <?php endif; ?>
                                </td>
                                <td><strong>S/ <?= number_format($p['MontoTotal'], 2) ?></strong></td>
                                <td>
                                    <?php
                                    $badgeClass = 'badge-pendiente';
                                    switch ($p['Estado']) {
                                        case 'Confirmado':
                                            $badgeClass = 'badge-confirmado';
                                            break;
                                        case 'En Preparación':
                                            $badgeClass = 'badge-preparacion';
                                            break;
                                        case 'Enviado':
                                        case 'Listo para Envío':
                                        case 'Listo para Recoger':
                                            $badgeClass = 'badge-enviado';
                                            break;
                                        case 'Entregado':
                                            $badgeClass = 'badge-entregado';
                                            break;
                                        case 'Cancelado':
                                            $badgeClass = 'badge-cancelado';
                                            break;
                                    }
                                    ?>
                                    <span class="badge-estado <?= $badgeClass ?>"><?= htmlspecialchars($p['Estado']) ?></span>
                                </td>
                                <td>
                                    <a href="index.php?action=pedidoDetalle&id=<?= $p['PedidoWebId'] ?>" class="btn-accion" title="Ver Detalle">
                                        <i class="bi bi-eye"></i>
                                    </a>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    <?php else: ?>
                        <tr>
                            <td colspan="8" style="text-align: center; padding: 40px; color: #999;">
                                <i class="bi bi-inbox" style="font-size: 3rem;"></i>
                                <p>No hay pedidos web registrados</p>
                            </td>
                        </tr>
                    <?php endif; ?>
                </tbody>
            </table>

            <!-- Paginación -->
            <?php if ($totalPaginas > 1): ?>
                <div class="paginacion">
                    <div class="paginacion-info">
                        Página <?= $page ?> de <?= $totalPaginas ?>
                    </div>
                    <div class="paginacion-controles">
                        <?php if ($page > 1): ?>
                            <a href="?action=ventasWeb&page=<?= $page - 1 ?><?= $search ? '&search=' . urlencode($search) : '' ?>" class="btn-pagina prev">
                                <i class="bi bi-chevron-left"></i> Anterior
                            </a>
                        <?php endif; ?>
                        <?php if ($page < $totalPaginas): ?>
                            <a href="?action=ventasWeb&page=<?= $page + 1 ?><?= $search ? '&search=' . urlencode($search) : '' ?>" class="btn-pagina next">
                                Siguiente <i class="bi bi-chevron-right"></i>
                            </a>
                        <?php endif; ?>
                    </div>
                </div>
            <?php endif; ?>
        </main>
    </div>
    <script src="js/alerta.js"></script>
    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>
    

    <script>
        // Búsqueda en tiempo real con AJAX
        let searchTimeout = null;
        const buscarInput = document.getElementById('buscarPedido');
        const tablaPedidos = document.querySelector('.tabla-productos tbody');
        
        buscarInput.addEventListener('input', e => {
            clearTimeout(searchTimeout);
            const q = e.target.value.trim();
            
            // Esperar 400ms después de que el usuario deje de escribir
            searchTimeout = setTimeout(() => {
                buscarPedidosAjax(q);
            }, 400);
        });
        
        async function buscarPedidosAjax(termino) {
            try {
                // Mostrar indicador de carga
                tablaPedidos.innerHTML = `
                    <tr>
                        <td colspan="8" style="text-align: center; padding: 40px;">
                            <i class="bi bi-arrow-repeat" style="font-size: 2rem; animation: spin 1s linear infinite;"></i>
                            <p>Buscando...</p>
                        </td>
                    </tr>
                `;
                
                const response = await fetch(`index.php?action=buscarPedidosWeb&term=${encodeURIComponent(termino)}`);
                const data = await response.json();
                
                if (data.success && data.pedidos.length > 0) {
                    tablaPedidos.innerHTML = '';
                    
                    data.pedidos.forEach(p => {
                        const fecha = new Date(p.Fecha);
                        const fechaFormateada = fecha.toLocaleDateString('es-PE') + ' ' + fecha.toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'});
                        
                        // Determinar badge de tipo entrega
                        let badgeEntrega = '';
                        if (p.TipoEntrega === 'Envio') {
                            badgeEntrega = '<span class="badge-estado badge-envio"><i class="bi bi-truck"></i> Envío</span>';
                        } else {
                            badgeEntrega = '<span class="badge-estado badge-recojo"><i class="bi bi-shop"></i> Recojo</span>';
                        }
                        
                        // Determinar badge de estado
                        let badgeClass = 'badge-pendiente';
                        switch (p.Estado) {
                            case 'Confirmado': badgeClass = 'badge-confirmado'; break;
                            case 'En Preparación': badgeClass = 'badge-preparacion'; break;
                            case 'Enviado':
                            case 'Listo para Envío':
                            case 'Listo para Recoger': badgeClass = 'badge-enviado'; break;
                            case 'Entregado': badgeClass = 'badge-entregado'; break;
                            case 'Cancelado': badgeClass = 'badge-cancelado'; break;
                        }
                        
                        const fila = document.createElement('tr');
                        fila.innerHTML = `
                            <td><strong>${escapeHtml(p.CodigoPedido)}</strong></td>
                            <td>${fechaFormateada}</td>
                            <td>${escapeHtml(p.NombreCliente)}</td>
                            <td>
                                <div class="contacto-info">
                                    <span><i class="bi bi-envelope"></i> ${escapeHtml(p.EmailCliente)}</span>
                                    <span><i class="bi bi-phone"></i> ${escapeHtml(p.TelefonoCliente)}</span>
                                </div>
                            </td>
                            <td>${badgeEntrega}</td>
                            <td><strong>S/ ${parseFloat(p.MontoTotal).toFixed(2)}</strong></td>
                            <td><span class="badge-estado ${badgeClass}">${escapeHtml(p.Estado)}</span></td>
                            <td>
                                <a href="index.php?action=pedidoDetalle&id=${p.PedidoWebId}" class="btn-accion" title="Ver Detalle">
                                    <i class="bi bi-eye"></i>
                                </a>
                            </td>
                        `;
                        tablaPedidos.appendChild(fila);
                    });
                } else {
                    tablaPedidos.innerHTML = `
                        <tr>
                            <td colspan="8" style="text-align: center; padding: 40px; color: #999;">
                                <i class="bi bi-search" style="font-size: 3rem;"></i>
                                <p>No se encontraron pedidos con "${escapeHtml(termino)}"</p>
                            </td>
                        </tr>
                    `;
                }
            } catch (error) {
                console.error('Error en búsqueda:', error);
                tablaPedidos.innerHTML = `
                    <tr>
                        <td colspan="8" style="text-align: center; padding: 40px; color: #dc3545;">
                            <i class="bi bi-exclamation-circle" style="font-size: 2rem;"></i>
                            <p>Error al buscar pedidos</p>
                        </td>
                    </tr>
                `;
            }
        }
        
        // Función para escapar HTML
        function escapeHtml(text) {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    </script>
    
    <style>
        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
    </style>
</body>

</html>
