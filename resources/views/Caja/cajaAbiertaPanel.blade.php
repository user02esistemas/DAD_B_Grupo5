<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
$rol = $_SESSION['roles'] ?? '';
$esAdmin = in_array($rol, ['Administrador', 'Gerente']);
?>
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css" />
<link rel="stylesheet" href="css/folder.css">
<link rel="stylesheet" href="css/Reporte-finanzas.css">
<link rel="stylesheet" href="css/caja.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
 
<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>
    <div class="content">
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-cash-coin"></i>
                <h2>Caja Abierta</h2>
            </div>
            <div class="user">
                <i class="bi bi-person-circle icon-user"></i>
                <?php if (isset($_SESSION['nombre_completo']) && isset($_SESSION['roles'])): ?>
                    <span>
                        <strong><?= htmlspecialchars($_SESSION['nombre_completo']); ?></strong>
                        (<?= htmlspecialchars($_SESSION['roles']); ?>)
                    </span>
                <?php endif; ?>
            </div>
            <div class="reloj" id="reloj"></div>
        </header>
        <main class="main">
            <div class="caja-wrapper">
                <div class="panel-caja">
                    <!-- Monitorización de cajas abiertas para admin -->
                    <?php if ($esAdmin && !empty($cajasAbiertas ?? [])): ?>
                        <section style="margin-bottom:16px;">
                            <h4 style="margin:0 0 8px 0;">Monitoreo rápido: Cajas abiertas (<?= count($cajasAbiertas) ?>)</h4>
                            <div style="overflow:auto; background:#fff; border:1px solid #e9ecef; border-radius:8px; padding:8px;">
                                <table style="width:100%; border-collapse:collapse;">
                                    <thead>
                                        <tr style="background:#f8f9fa; text-align:left;">
                                            <th style="padding:8px;">ID</th>
                                            <th style="padding:8px;">Usuario</th>
                                            <th style="padding:8px;">Apertura</th>
                                            <th style="padding:8px;">Monto apertura</th>
                                            <th style="padding:8px;">Acción</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <?php foreach ($cajasAbiertas as $c): ?>
                                            <tr>
                                                <td style="padding:8px; vertical-align:middle;"><?= (int)$c['CajaSesionId'] ?></td>
                                                <td style="padding:8px; vertical-align:middle;"><?= htmlspecialchars(($c['NombrePersona'] ?? '') . ' ' . ($c['Apellido'] ?? '')) ?> <br /><small style="color:#666;">(<?= htmlspecialchars($c['NombreUsuario'] ?? '') ?>)</small></td>
                                                <td style="padding:8px; vertical-align:middle;"><?= date('d/m/Y H:i', strtotime($c['FechaApertura'])) ?></td>
                                                <td style="padding:8px; vertical-align:middle;">S/ <?= number_format($c['MontoApertura'], 2) ?></td>
                                                <td style="padding:8px; vertical-align:middle;"><a href="index.php?action=cajaAbiertaPanel&CajaSesionId=<?= (int)$c['CajaSesionId'] ?>" style="background:#1976d2;color:#fff;padding:6px 8px;border-radius:6px;text-decoration:none;">Ver</a></td>
                                            </tr>
                                        <?php endforeach; ?>
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    <?php endif; ?>

                    <!-- RESUMEN Y CIERRE SOLO PARA ADMIN -->
                    <?php if ($esAdmin): ?>
                        <?php if ($cajaActual): ?>
                            <h3><i class="bi bi-cash-coin"></i> Caja Abierta</h3>
                            <p class="descripcion-caja">
                                Esta es la caja activa para tu sesión. Puedes revisar el resumen y realizar el cierre cuando finalices tu turno.
                            </p>
                            <div class="estado-caja" style="display: flex; gap: 20px; align-items: center; flex-wrap: wrap;">
                                <div>
                                    <span>Estado:</span>
                                    <span class="badge-estado-caja abierta">
                                        <i class="bi bi-check-circle-fill"></i> Caja abierta
                                    </span>
                                </div>
                                <div style="background: #e3f2fd; padding: 8px 15px; border-radius: 8px; border-left: 3px solid #2196f3;">
                                    <i class="bi bi-person-circle" style="color: #1976d2;"></i>
                                    <strong style="color: #1565c0;">Usuario:</strong>
                                    <?= htmlspecialchars($cajaActual['NombrePersona'] ?? '') ?> <?= htmlspecialchars($cajaActual['Apellido'] ?? '') ?>
                                    <span style="color: #666; font-size: 12px;">(<?= htmlspecialchars($cajaActual['NombreUsuario'] ?? 'N/A') ?>)</span>
                                </div>
                            </div>
                        <?php if (!empty($resumen)): ?>
                            <div class="resumen-caja-grid">
                                <div class="card-resumen-caja">
                                    <span class="label">Monto de apertura</span>
                                    <span class="valor">S/ <?= number_format($resumen['apertura'], 2) ?></span>
                                </div>
                                <div class="card-resumen-caja">
                                    <span class="label">Total ingresos</span>
                                    <span class="valor">S/ <?= number_format($resumen['ingresos'], 2) ?></span>
                                </div>
                                <div class="card-resumen-caja">
                                    <span class="label">Total egresos</span>
                                    <span class="valor">S/ <?= number_format($resumen['egresos'], 2) ?></span>
                                </div>
                                <div class="card-resumen-caja">
                                    <span class="label">Total según sistema</span>
                                    <span class="valor sistema">S/ <?= number_format($resumen['sistema'], 2) ?></span>
                                </div>
                            </div>
                        <?php endif; ?>
                        <!-- LISTA DE VENTAS DE LA CAJA ACTUAL -->
                        <?php if (!empty($ventasCaja)): ?>
                            <h4 style="margin-top:20px;">Ventas de esta sesión</h4>
                            <div style="overflow-x:auto; margin-top:10px;">
                                <table class="table table-striped" style="width:100%; border-collapse:collapse;">
                                    <thead>
                                        <tr style="background:#f5f5f5;">
                                            <th style="padding:8px; text-align:left;">Fecha</th>
                                            <th style="padding:8px; text-align:left;">Comprobante</th>
                                            <th style="padding:8px; text-align:left;">Cliente</th>
                                            <th style="padding:8px; text-align:right;">Monto</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <?php foreach ($ventasCaja as $v): ?>
                                            <tr>
                                                <td style="padding:8px;"><?= date('d/m/Y H:i', strtotime($v['Fecha'])) ?></td>
                                                <td style="padding:8px;"><?= htmlspecialchars($v['Serie']) ?>-<?= htmlspecialchars($v['Numero']) ?></td>
                                                <td style="padding:8px;"><?= htmlspecialchars($v['ClienteNombre'] ?? 'Cliente Varios') ?></td>
                                                <td style="padding:8px; text-align:right;">S/ <?= number_format($v['MontoTotal'], 2) ?></td>
                                            </tr>
                                        <?php endforeach; ?>
                                    </tbody>
                                </table>
                            </div>
                        <?php else: ?>
                            <p style="margin-top:18px; color:#666;">No hay ventas registradas en esta sesión de caja.</p>
                        <?php endif; ?>
                        <form action="index.php?action=cajaCerrar" method="POST" class="form-caja">
                            <input type="hidden" name="CajaSesionId" value="<?= (int)$cajaActual['CajaSesionId']; ?>">
                            <div>
                                <label>Dinero contado en caja (efectivo real)</label>
                                <input type="number" name="monto_real" step="0.01" min="0" required readonly
                                    value="<?= number_format($resumen['sistema'] ?? 0, 2, '.', '') ?>"
                                    style="background: #f0f0f0; cursor: not-allowed;">
                            </div>
                            <div>
                                <label>Observaciones</label>
                                <textarea name="observaciones" rows="2" placeholder="Opcional: diferencias, incidencias, comentarios..."></textarea>
                            </div>
                            <button type="submit" class="btn-cerrar-caja">
                                <i class="bi bi-box-arrow-right"></i> Cerrar caja
                            </button>
                        </form>
                        <?php else: ?>
                            <!-- No hay caja abierta -->
                            <h3><i class="bi bi-cash-coin"></i> Estado de Caja</h3>
                            <div style="background: #fff3cd; padding: 25px; border-radius: 10px; border-left: 4px solid #ffc107; margin-top: 15px;">
                                <p style="margin: 0; color: #856404; font-size: 18px;">
                                    <i class="bi bi-exclamation-triangle-fill"></i> <strong>No hay cajas abiertas actualmente.</strong>
                                </p>
                                <p style="margin: 10px 0 0 0; color: #856404;">
                                    Todas las cajas están cerradas. Puedes abrir una nueva caja desde el panel de caja o revisar el historial.
                                </p>
                                <div style="margin-top: 15px;">
                                    <a href="index.php?action=cajaPanel" class="btn-cerrar-caja" style="text-decoration: none; display: inline-block;">
                                        <i class="bi bi-plus-circle"></i> Ir a Panel de Caja
                                    </a>
                                    <a href="index.php?action=cajaHistorial" style="margin-left: 10px; background: #6c757d; color: #fff; padding: 12px 20px; border-radius: 8px; text-decoration: none; display: inline-block;">
                                        <i class="bi bi-clock-history"></i> Ver Historial
                                    </a>
                                </div>
                            </div>
                        <?php endif; ?>
                    <?php else: ?>
                        <!-- Usuario no admin -->
                        <?php if ($cajaActual): ?>
                            <div style="background: #e3f2fd; padding: 20px; border-radius: 10px; border-left: 4px solid #2196f3;">
                                <p style="margin: 0; color: #1565c0; font-size: 18px;">
                                    <i class="bi bi-info-circle"></i> La caja está abierta y puedes registrar ventas. El resumen y cierre solo lo ve el Administrador.
                                </p>
                            </div>
                        <?php else: ?>
                            <div style="background: #fff3cd; padding: 20px; border-radius: 10px; border-left: 4px solid #ffc107;">
                                <p style="margin: 0; color: #856404; font-size: 18px;">
                                    <i class="bi bi-exclamation-triangle"></i> No hay caja abierta. Contacta al administrador para abrir una caja.
                                </p>
                            </div>
                        <?php endif; ?>
                    <?php endif; ?>
                </div>
            </div>
        </main>
    </div>
    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>
</body>