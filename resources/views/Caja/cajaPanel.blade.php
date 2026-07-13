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

        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-cash-stack"></i>
                <h2>Caja</h2>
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

        <!-- MAIN -->
        <main class="main">
            <div class="caja-wrapper">

                <div class="panel-caja">
                    <?php if (!$cajaActual): ?>
                        <!-- NO HAY CAJA ABIERTA -->
                        <?php if ($esAdmin): ?>
                            <!-- ADMIN: FORMULARIO DE APERTURA -->
                            <h3><i class="bi bi-door-open"></i> Apertura de Caja</h3>
                            <p class="descripcion-caja">
                                Actualmente no hay ninguna caja abierta. Registra el monto con el que inicias el turno para comenzar a operar.
                            </p>

                            <div class="caja-vacia">
                                <div class="caja-vacia-icon">
                                    <i class="bi bi-wallet2"></i>
                                </div>
                                <div>
                                    <div class="estado-caja">
                                        <span>Estado:</span>
                                        <span class="badge-estado-caja cerrada">
                                            <i class="bi bi-x-circle"></i> Caja cerrada
                                        </span>
                                    </div>

                                    <form action="index.php?action=cajaAperturar" method="POST" class="form-caja">

                                        <?php if (!empty($usuariosActivos)): ?>
                                            <div>
                                                <label><i class="bi bi-person"></i> Aperturar caja para:</label>
                                                <select name="usuario_id" required style="width:100%; padding:10px; border:1px solid #ddd; border-radius:8px; margin-bottom:10px;">
                                                    <option value="">-- Seleccione usuario --</option>
                                                    <?php foreach ($usuariosActivos as $user): ?>
                                                        <option value="<?= $user['UsuarioId'] ?>" <?= $user['UsuarioId'] == $_SESSION['user_id'] ? 'selected' : '' ?>>
                                                            <?= htmlspecialchars($user['NombreCompleto']) ?>
                                                            (<?= htmlspecialchars($user['NombreUsuario']) ?>)
                                                            <?= $user['Cargo'] ? ' - ' . htmlspecialchars($user['Cargo']) : '' ?>
                                                        </option>
                                                    <?php endforeach; ?>
                                                </select>
                                            </div>
                                        <?php endif; ?>

                                        <div>
                                            <label>Monto de apertura (efectivo en caja)</label>
                                            <input type="number" name="monto_apertura" step="0.01" min="0" required>
                                        </div>

                                        <button type="submit" class="btn-aperturar-caja">
                                            <i class="bi bi-play-fill"></i> Aperturar caja
                                        </button>
                                    </form>
                                </div>
                            </div>
                        <?php else: ?>
                            <!-- USUARIO NO ADMIN: MENSAJE DE ESPERA -->
                            <h3><i class="bi bi-hourglass-split"></i> Esperando apertura de caja</h3>
                            <p class="descripcion-caja">
                                La caja aún no ha sido aperturada. Debes esperar a que el <strong>Administrador</strong> aperture la caja para poder realizar ventas.
                            </p>

                            <div class="caja-vacia">
                                <div class="caja-vacia-icon" style="background: #fff3cd;">
                                    <i class="bi bi-lock" style="color: #856404;"></i>
                                </div>
                                <div>
                                    <div class="estado-caja">
                                        <span>Estado:</span>
                                        <span class="badge-estado-caja cerrada">
                                            <i class="bi bi-x-circle"></i> Caja cerrada
                                        </span>
                                    </div>
                                    <div style="background: #fff3cd; padding: 20px; border-radius: 10px; margin-top: 15px; border-left: 4px solid #ffc107;">
                                        <p style="margin: 0; color: #856404;">
                                            <i class="bi bi-info-circle"></i>
                                            <strong>Aviso:</strong> Solo el Administrador puede aperturar la caja.
                                            Una vez aperturada, podrás registrar ventas.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        <?php endif; ?>

                    <?php else: ?>
                        <!-- HAY CAJA ABIERTA: RESUMEN + CIERRE -->
                        <h3><i class="bi bi-cash-coin"></i> Caja Abierta</h3>

                        <?php if ($esAdmin && !empty($cajasAbiertas)): ?>
                            <h4 style="margin-top:12px;">Cajas abiertas (<?= count($cajasAbiertas) ?>)</h4>
                            <div style="display:flex; gap:12px; flex-wrap:wrap; margin-bottom:12px;">
                                <?php foreach ($cajasAbiertas as $c): ?>
                                    <div style="border:1px solid #e0e0e0; padding:12px; border-radius:8px; min-width:220px; background:#fff;">
                                        <div style="font-weight:600; margin-bottom:6px;">Usuario: <?= htmlspecialchars($c['NombrePersona'] ?? '') ?> <?= htmlspecialchars($c['Apellido'] ?? '') ?> <span style="color:#666; font-size:12px;">(<?= htmlspecialchars($c['NombreUsuario'] ?? 'N/A') ?>)</span></div>
                                        <div style="font-size:13px; color:#555; margin-bottom:6px;">Apertura: <?= date('d/m/Y H:i', strtotime($c['FechaApertura'])) ?></div>
                                        <div style="margin-bottom:8px; color:#333;">Monto apertura: <strong>S/ <?= number_format($c['MontoApertura'], 2) ?></strong></div>
                                        <div style="display:flex; gap:8px;">
                                            <a class="btn-ver-caja" href="index.php?action=cajaAbiertaPanel&CajaSesionId=<?= (int)$c['CajaSesionId'] ?>" style="padding:6px 10px; background:#1976d2; color:#fff; border-radius:6px; text-decoration:none;">Ver</a>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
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

                        <?php if ($esAdmin): ?>
                            <!-- RESUMEN Y CIERRE SOLO PARA ADMIN -->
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
                            <!-- CAJERO/USUARIO: MENSAJE DE CAJA ABIERTA -->
                            <h3><i class="bi bi-cash-coin"></i> Caja Abierta</h3>
                            <div class="estado-caja" style="margin-bottom: 20px;">
                                <span class="badge-estado-caja abierta">
                                    <i class="bi bi-check-circle-fill"></i> Caja abierta
                                </span>
                            </div>
                            <div style="background: #e3f2fd; padding: 20px; border-radius: 10px; border-left: 4px solid #2196f3;">
                                <p style="margin: 0; color: #1565c0; font-size: 18px;">
                                    <i class="bi bi-info-circle"></i> La caja está abierta y puedes registrar ventas. El resumen y cierre solo lo ve el Administrador.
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

    <?php if (isset($_GET['msg'])): ?>
        <script>
            const msg = "<?= htmlspecialchars($_GET['msg']); ?>";
            if (msg === 'apertura-ok') {
                Swal.fire({
                    icon: 'success',
                    title: 'Caja aperturada',
                    text: 'La caja se ha aperturado correctamente.',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#3085d6'
                });
            } else if (msg === 'ya-abierta') {
                Swal.fire({
                    icon: 'warning',
                    title: 'Caja ya abierta',
                    html: '<b>Ya existe una caja abierta para este usuario.<br>No puedes aperturar otra hasta que se cierre la actual.</b>',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#3085d6'
                });
            } else if (msg === 'cierre-ok') {
                Swal.fire({
                    icon: 'success',
                    title: 'Caja cerrada',
                    text: 'La caja se ha cerrado correctamente.',
                    confirmButtonText: 'OK',
                    confirmButtonColor: '#3085d6'
                });
            }
        </script>
    <?php endif; ?>

</body>