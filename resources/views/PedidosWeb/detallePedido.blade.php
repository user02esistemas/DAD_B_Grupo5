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
    <title>Detalle del Pedido - MeggaMusic</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/detallePedido.css">
    <link rel="stylesheet" href="css/dashboard.css" />
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
 
</head>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-receipt"></i>
                <h2>Detalle del Pedido</h2>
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
            <a href="index.php?action=ventasWeb" class="btn-volver">
                <i class="bi bi-arrow-left"></i> Volver a Pedidos
            </a>

            <?php if ($pedido): ?>
                <div class="detalle-container">
                    <!-- Info del Pedido -->
                    <div class="detalle-card">
                        <h3><i class="bi bi-clipboard-data"></i> Información del Pedido</h3>
                        <div class="info-row">
                            <span class="info-label">Código:</span>
                            <span class="info-value"><?= htmlspecialchars($pedido['CodigoPedido']) ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Fecha:</span>
                            <span class="info-value"><?= date('d/m/Y H:i:s', strtotime($pedido['Fecha'])) ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Tipo de Entrega:</span>
                            <span class="info-value">
                                <?php if ($pedido['TipoEntrega'] === 'Envio'): ?>
                                    <span class="badge-estado badge-envio"><i class="bi bi-truck"></i> Envío a Domicilio</span>
                                <?php else: ?>
                                    <span class="badge-estado badge-recojo"><i class="bi bi-shop"></i> Recoger en Tienda</span>
                                <?php endif; ?>
                            </span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Estado:</span>
                            <span class="info-value">
                                <?php
                                $badgeClass = 'badge-pendiente';
                                switch ($pedido['Estado']) {
                                    case 'Confirmado':
                                        $badgeClass = 'badge-confirmado';
                                        break;
                                    case 'En Preparación':
                                        $badgeClass = 'badge-preparacion';
                                        break;
                                    case 'Listo para Envío':
                                    case 'Listo para Recoger':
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
                                <span class="badge-estado <?= $badgeClass ?>"><?= htmlspecialchars($pedido['Estado']) ?></span>
                            </span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Método de Pago:</span>
                            <span class="info-value"><?= htmlspecialchars($pedido['MetodoPago']) ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Total:</span>
                            <span class="info-value total-pedido">S/ <?= number_format($pedido['MontoTotal'], 2) ?></span>
                        </div>
                        <?php if (!empty($pedido['Notas'])): ?>
                            <div class="info-row">
                                <span class="info-label">Notas:</span>
                                <span class="info-value"><?= htmlspecialchars($pedido['Notas']) ?></span>
                            </div>
                        <?php endif; ?>
                    </div>

                    <!-- Info del Cliente -->
                    <div class="detalle-card">
                        <h3><i class="bi bi-person"></i> Información del Cliente</h3>
                        <div class="info-row">
                            <span class="info-label">Nombre:</span>
                            <span class="info-value"><?= htmlspecialchars($pedido['NombreCliente']) ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Email:</span>
                            <span class="info-value"><?= htmlspecialchars($pedido['EmailCliente']) ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Teléfono:</span>
                            <span class="info-value"><?= htmlspecialchars($pedido['TelefonoCliente']) ?></span>
                        </div>
                        <?php if ($pedido['TipoEntrega'] === 'Envio' && !empty($pedido['DireccionEnvio'])): ?>
                            <div class="info-row">
                                <span class="info-label">Dirección de Envío:</span>
                                <span class="info-value"><i class="bi bi-geo-alt"></i> <?= htmlspecialchars($pedido['DireccionEnvio']) ?></span>
                            </div>
                        <?php endif; ?>
                    </div>
                </div>

                <!-- Productos del Pedido -->
                <div class="productos-pedido">
                    <h3><i class="bi bi-box-seam"></i> Productos del Pedido</h3>
                    <table class="tabla-productos">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Producto</th>
                                <th>Cantidad</th>
                                <th>Precio Unit.</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php if (!empty($detalles)): ?>
                                <?php foreach ($detalles as $d): ?>
                                    <tr>
                                        <td><?= htmlspecialchars($d['ProductoCodigo'] ?? 'N/A') ?></td>
                                        <td><?= htmlspecialchars($d['ProductoNombre'] ?? 'Producto eliminado') ?></td>
                                        <td><?= $d['Cantidad'] ?></td>
                                        <td>S/ <?= number_format($d['PrecioUnitario'], 2) ?></td>
                                        <td><strong>S/ <?= number_format($d['Subtotal'], 2) ?></strong></td>
                                    </tr>
                                <?php endforeach; ?>
                            <?php else: ?>
                                <tr>
                                    <td colspan="5" style="text-align: center;">No hay productos registrados</td>
                                </tr>
                            <?php endif; ?>
                        </tbody>
                        <tfoot>
                            <tr>
                                <td colspan="4" style="text-align: right;"><strong>TOTAL:</strong></td>
                                <td><strong class="total-pedido">S/ <?= number_format($pedido['MontoTotal'], 2) ?></strong></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <!-- Acciones -->
                <?php if ($pedido['Estado'] !== 'Entregado' && $pedido['Estado'] !== 'Cancelado'): ?>
                    <div class="acciones-pedido">
                        <?php
                        $siguienteEstado = '';
                        $btnClass = '';
                        $btnIcon = '';

                        if ($pedido['TipoEntrega'] === 'Envio') {
                            switch ($pedido['Estado']) {
                                case 'Pendiente':
                                    $siguienteEstado = 'Confirmado';
                                    $btnClass = 'btn-confirmar';
                                    $btnIcon = 'bi-check-circle';
                                    break;
                                case 'Confirmado':
                                    $siguienteEstado = 'En Preparación';
                                    $btnClass = 'btn-preparar';
                                    $btnIcon = 'bi-box-seam';
                                    break;
                                case 'En Preparación':
                                    $siguienteEstado = 'Listo para Envío';
                                    $btnClass = 'btn-listo';
                                    $btnIcon = 'bi-truck';
                                    break;
                                case 'Listo para Envío':
                                    $siguienteEstado = 'Enviado';
                                    $btnClass = 'btn-listo';
                                    $btnIcon = 'bi-send';
                                    break;
                                case 'Enviado':
                                    $siguienteEstado = 'Entregado';
                                    $btnClass = 'btn-entregar';
                                    $btnIcon = 'bi-check2-all';
                                    break;
                            }
                        } else {
                            switch ($pedido['Estado']) {
                                case 'Pendiente':
                                    $siguienteEstado = 'Confirmado';
                                    $btnClass = 'btn-confirmar';
                                    $btnIcon = 'bi-check-circle';
                                    break;
                                case 'Confirmado':
                                    $siguienteEstado = 'En Preparación';
                                    $btnClass = 'btn-preparar';
                                    $btnIcon = 'bi-box-seam';
                                    break;
                                case 'En Preparación':
                                    $siguienteEstado = 'Listo para Recoger';
                                    $btnClass = 'btn-listo';
                                    $btnIcon = 'bi-shop';
                                    break;
                                case 'Listo para Recoger':
                                    $siguienteEstado = 'Entregado';
                                    $btnClass = 'btn-entregar';
                                    $btnIcon = 'bi-check2-all';
                                    break;
                            }
                        }
                        ?>

                        <?php if ($siguienteEstado): ?>
                            <button class="btn-accion-grande <?= $btnClass ?>" onclick="cambiarEstado('<?= $siguienteEstado ?>')">
                                <i class="bi <?= $btnIcon ?>"></i> Marcar como <?= $siguienteEstado ?>
                            </button>
                        <?php endif; ?>

                        <button class="btn-accion-grande btn-cancelar" onclick="cancelarPedido()">
                            <i class="bi bi-x-circle"></i> Cancelar Pedido
                        </button>
                    </div>
                <?php endif; ?>

            <?php else: ?>
                <div style="text-align: center; padding: 50px;">
                    <i class="bi bi-exclamation-triangle" style="font-size: 4rem; color: #ffc107;"></i>
                    <h3>Pedido no encontrado</h3>
                </div>
            <?php endif; ?>
        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>
    <script src="js/alerta.js"></script>
    <script>
        function cambiarEstado(nuevoEstado) {
            Swal.fire({
                title: '¿Cambiar estado?',
                html: `El pedido pasará a estado: <strong>${nuevoEstado}</strong>`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, cambiar',
                cancelButtonText: 'Cancelar'
            }).then(result => {
                if (result.isConfirmed) {
                    const formData = new FormData();
                    formData.append('pedido_id', <?= $pedido['PedidoWebId'] ?? 0 ?>);
                    formData.append('estado', nuevoEstado);

                    fetch('index.php?action=pedidoActualizarEstado', {
                            method: 'POST',
                            body: formData
                        })
                        .then(res => res.json())
                        .then(data => {
                            if (data.ok) {
                                Swal.fire('¡Actualizado!', data.msg, 'success').then(() => location.reload());
                            } else {
                                Swal.fire('Error', data.error, 'error');
                            }
                        });
                }
            });
        }

        function cancelarPedido() {
            Swal.fire({
                title: '¿Cancelar pedido?',
                text: 'Esta acción no se puede deshacer',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc3545',
                confirmButtonText: 'Sí, cancelar',
                cancelButtonText: 'No'
            }).then(result => {
                if (result.isConfirmed) {
                    const formData = new FormData();
                    formData.append('pedido_id', <?= $pedido['PedidoWebId'] ?? 0 ?>);
                    formData.append('estado', 'Cancelado');

                    fetch('index.php?action=pedidoActualizarEstado', {
                            method: 'POST',
                            body: formData
                        })
                        .then(res => res.json())
                        .then(data => {
                            if (data.ok) {
                                Swal.fire('Cancelado', 'El pedido ha sido cancelado', 'success').then(() => location.reload());
                            } else {
                                Swal.fire('Error', data.error, 'error');
                            }
                        });
                }
            });
        }
    </script>
</body>

</html>
