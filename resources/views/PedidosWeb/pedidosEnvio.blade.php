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
    <title>Pedidos para Envío - MeggaMusic</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/dashboard.css" />
    <link rel="stylesheet" href="css/pedidosEnvio.css">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

</head>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-truck"></i>
                <h2>Pedidos para Envío a Domicilio</h2>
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
            <!-- Filtros -->
            <div class="filtros-container">
                <div class="buscar">
                    <i class="bi bi-search"></i>
                    <input type="text" id="buscarPedido" placeholder="Buscar por código, cliente, dirección..." value="<?= htmlspecialchars($search ?? ''); ?>">
                </div>
                <select id="filtroEstado" onchange="filtrarPorEstado()">
                    <option value="">Todos los estados</option>
                    <option value="Pendiente" <?= ($estado ?? '') === 'Pendiente' ? 'selected' : '' ?>>Pendiente</option>
                    <option value="Confirmado" <?= ($estado ?? '') === 'Confirmado' ? 'selected' : '' ?>>Confirmado</option>
                    <option value="En Preparación" <?= ($estado ?? '') === 'En Preparación' ? 'selected' : '' ?>>En Preparación</option>
                    <option value="Listo para Envío" <?= ($estado ?? '') === 'Listo para Envío' ? 'selected' : '' ?>>Listo para Envío</option>
                    <option value="Enviado" <?= ($estado ?? '') === 'Enviado' ? 'selected' : '' ?>>Enviado</option>
                    <option value="Entregado" <?= ($estado ?? '') === 'Entregado' ? 'selected' : '' ?>>Entregado</option>
                </select>
            </div>

            <!-- Tabla -->
            <table class="tabla-productos">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Fecha</th>
                        <th>Cliente</th>
                        <th>Dirección de Envío</th>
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
                                <td>
                                    <?= htmlspecialchars($p['NombreCliente']) ?><br>
                                    <small><i class="bi bi-phone"></i> <?= htmlspecialchars($p['TelefonoCliente']) ?></small>
                                </td>
                                <td class="direccion-envio">
                                    <i class="bi bi-geo-alt"></i> <?= htmlspecialchars($p['DireccionEnvio']) ?>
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
                                        case 'Listo para Envío':
                                            $badgeClass = 'badge-listo';
                                            break;
                                        case 'Enviado':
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
                                    <?php if ($p['Estado'] !== 'Entregado' && $p['Estado'] !== 'Cancelado'): ?>
                                        <button class="btn-accion" onclick="cambiarEstado(<?= $p['PedidoWebId'] ?>, '<?= $p['Estado'] ?>', 'Envio')" title="Cambiar Estado">
                                            <i class="bi bi-arrow-repeat"></i>
                                        </button>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    <?php else: ?>
                        <tr>
                            <td colspan="7" style="text-align: center; padding: 40px; color: #999;">
                                <i class="bi bi-truck" style="font-size: 3rem;"></i>
                                <p>No hay pedidos para envío</p>
                            </td>
                        </tr>
                    <?php endif; ?>
                </tbody>
            </table>

            <!-- Paginación -->
            <?php if ($totalPaginas > 1): ?>
                <div class="paginacion">
                    <div class="paginacion-info">Página <?= $page ?> de <?= $totalPaginas ?></div>
                    <div class="paginacion-controles">
                        <?php if ($page > 1): ?>
                            <a href="?action=pedidosEnvio&page=<?= $page - 1 ?><?= $search ? '&search=' . urlencode($search) : '' ?><?= $estado ? '&estado=' . urlencode($estado) : '' ?>" class="btn-pagina prev">
                                <i class="bi bi-chevron-left"></i> Anterior
                            </a>
                        <?php endif; ?>
                        <?php if ($page < $totalPaginas): ?>
                            <a href="?action=pedidosEnvio&page=<?= $page + 1 ?><?= $search ? '&search=' . urlencode($search) : '' ?><?= $estado ? '&estado=' . urlencode($estado) : '' ?>" class="btn-pagina next">
                                Siguiente <i class="bi bi-chevron-right"></i>
                            </a>
                        <?php endif; ?>
                    </div>
                </div>
            <?php endif; ?>
        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>
    <script src="js/alerta.js"></script>
    <script>
        document.getElementById('buscarPedido').addEventListener('keypress', e => {
            if (e.key === 'Enter') {
                const q = e.target.value.trim();
                const estado = document.getElementById('filtroEstado').value;
                window.location.href = `index.php?action=pedidosEnvio&search=${encodeURIComponent(q)}${estado ? '&estado=' + encodeURIComponent(estado) : ''}`;
            }
        });

        function filtrarPorEstado() {
            const estado = document.getElementById('filtroEstado').value;
            const search = document.getElementById('buscarPedido').value;
            window.location.href = `index.php?action=pedidosEnvio${search ? '&search=' + encodeURIComponent(search) : ''}${estado ? '&estado=' + encodeURIComponent(estado) : ''}`;
        }

        function cambiarEstado(pedidoId, estadoActual, tipoEntrega) {
            let opciones = [];
            if (tipoEntrega === 'Envio') {
                opciones = {
                    'Pendiente': 'Confirmado',
                    'Confirmado': 'En Preparación',
                    'En Preparación': 'Listo para Envío',
                    'Listo para Envío': 'Enviado',
                    'Enviado': 'Entregado'
                };
            }

            const siguienteEstado = opciones[estadoActual];
            if (!siguienteEstado) {
                Swal.fire('Info', 'Este pedido ya está en su estado final', 'info');
                return;
            }

            Swal.fire({
                title: '¿Cambiar estado?',
                html: `El pedido pasará de <strong>${estadoActual}</strong> a <strong>${siguienteEstado}</strong>`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, cambiar',
                cancelButtonText: 'Cancelar'
            }).then(result => {
                if (result.isConfirmed) {
                    const formData = new FormData();
                    formData.append('pedido_id', pedidoId);
                    formData.append('estado', siguienteEstado);

                    fetch('index.php?action=pedidoActualizarEstado', {
                            method: 'POST',
                            body: formData
                        })
                        .then(res => res.json())
                        .then(data => {
                            if (data.ok) {
                                Swal.fire({
                                    title: '¡Actualizado!',
                                    text: data.msg,
                                    icon: 'success',
                                    timer: 1500,
                                    showConfirmButton: false
                                });
                                // Recargar automáticamente después de 1.5 segundos
                                setTimeout(() => location.reload(), 1500);
                            } else {
                                Swal.fire('Error', data.error, 'error');
                            }
                        })
                        .catch(err => {
                            console.error('Error:', err);
                            Swal.fire('Error', 'Error de conexión', 'error');
                        });
                }
            });
        }
    </script>
</body>

</html>
