<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>

<link rel="stylesheet" href="css/dashboard.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css">

<div class="content">
    <header class="topbar">
        <div class="welcome-text">
            <i class="bi bi-file-earmark-text-fill"></i>
            <h2>Comprobantes Electrónicos</h2>
        </div>
    </header>

    <div class="main">
        
        <div class="clientes-header">
            <h3>Listado de Facturas y Boletas Electrónicas</h3>
        </div>

        <table class="table table-striped" style="width:100%; border-collapse: collapse;">
            <thead style="background:#efefef;">
                <tr>
                    <th>ID</th>
                    <th>Tipo</th>
                    <th>Serie</th>
                    <th>Número</th>
                    <th>Estado SUNAT</th>
                    <th>Fecha de Envío</th>
                    <th>Acciones</th>
                </tr>
            </thead>

            <tbody>
                <?php if (!empty($lista)): ?>
                    <?php foreach ($lista as $f): ?>
                        <tr>
                            <td><?= $f['Id'] ?></td>

                            <td>
                                <?php if ($f['TipoComprobante'] == '01'): ?>
                                    <span class="badge bg-primary">Factura (01)</span>
                                <?php else: ?>
                                    <span class="badge bg-success">Boleta (03)</span>
                                <?php endif; ?>
                            </td>

                            <td><?= $f['Serie'] ?></td>
                            <td><?= $f['Numero'] ?></td>

                            <td>
                                <?php if ($f['EstadoSunat'] == 'Aceptado'): ?>
                                    <span class="badge bg-success">Aceptado</span>
                                <?php elseif ($f['EstadoSunat'] == 'Pendiente'): ?>
                                    <span class="badge bg-warning text-dark">Pendiente</span>
                                <?php else: ?>
                                    <span class="badge bg-danger">Rechazado</span>
                                <?php endif; ?>
                            </td>

                            <td><?= $f['FechaEnvio'] ?></td>

                            <td>
                                <a href="index.php?action=facturaDetalle&ventaId=<?= $f['VentaId'] ?>" 
                                    class="btn btn-sm btn-info">
                                    <i class="bi bi-eye-fill"></i> Ver Detalle
                                </a>
                            </td>
                        </tr>
                    <?php endforeach; ?>
                <?php else: ?>
                    <tr>
                        <td colspan="7" style="text-align:center;">
                            No hay comprobantes electrónicos registrados.
                        </td>
                    </tr>
                <?php endif; ?>
            </tbody>

        </table>
    </div>
</div>
