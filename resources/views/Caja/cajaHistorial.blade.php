<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css" />
<link rel="stylesheet" href="css/folder.css">
<link rel="stylesheet" href="css/Reporte-finanzas.css">
<link rel="stylesheet" href="css/caja.css">

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">

        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-clock-history"></i>
                <h2>Historial de Caja</h2>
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
            <div class="caja-historial-wrapper">
                <div class="reporte-header">
                    <h3><i class="bi bi-list-ul"></i> Movimientos de Apertura y Cierre</h3>
                </div>

                <table class="tabla-caja-historial">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Usuario</th>
                            <th>Fecha Apertura</th>
                            <th>Monto Apertura</th>
                            <th>Fecha Cierre</th>
                            <th>Monto Sistema</th>
                            <th>Monto Real</th>
                            <th>Diferencia</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php if (!empty($historial)): ?>
                            <?php foreach ($historial as $index => $caja): ?>
                                <?php
                                $fechaApertura = $caja['FechaApertura']
                                    ? date('d/m/Y H:i', strtotime($caja['FechaApertura']))
                                    : '-';

                                $fechaCierre = $caja['FechaCierre']
                                    ? date('d/m/Y H:i', strtotime($caja['FechaCierre']))
                                    : '-';

                                $montoApertura = isset($caja['MontoApertura']) ? number_format($caja['MontoApertura'], 2) : '0.00';
                                $montoSistema  = isset($caja['MontoCierreSistema']) ? number_format($caja['MontoCierreSistema'], 2) : '-';
                                $montoReal     = isset($caja['MontoCierreReal']) ? number_format($caja['MontoCierreReal'], 2) : '-';

                                $dif = $caja['Diferencia'] ?? null;
                                if ($dif === null) {
                                    $claseDif = 'diferencia-cero';
                                    $textoDif = '-';
                                } else {
                                    if ($dif > 0) {
                                        $claseDif = 'diferencia-positiva';
                                    } elseif ($dif < 0) {
                                        $claseDif = 'diferencia-negativa';
                                    } else {
                                        $claseDif = 'diferencia-cero';
                                    }
                                    $textoDif = number_format($dif, 2);
                                }

                                $estado = $caja['Estado'] ?? 'Cerrada';
                                $claseEstado = strtolower($estado) === 'abierta' ? 'abierta' : 'cerrada';

                                $usuarioNombre = $caja['username'] ?? 'Usuario';
                                ?>
                                <tr>
                                    <td><?= $index + 1; ?></td>
                                    <td><?= htmlspecialchars($usuarioNombre); ?></td>
                                    <td><?= $fechaApertura; ?></td>
                                    <td>S/ <?= $montoApertura; ?></td>
                                    <td><?= $fechaCierre; ?></td>
                                    <td><?= $montoSistema !== '-' ? 'S/ ' . $montoSistema : '-'; ?></td>
                                    <td><?= $montoReal !== '-' ? 'S/ ' . $montoReal : '-'; ?></td>
                                    <td class="<?= $claseDif; ?>">
                                        <?= $textoDif === '-' ? '-' : 'S/ ' . $textoDif; ?>
                                    </td>
                                    <td>
                                        <span class="badge-estado-caja-sm <?= $claseEstado; ?>">
                                            <?php if ($claseEstado === 'abierta'): ?>
                                                <i class="bi bi-unlock-fill"></i> Abierta
                                            <?php else: ?>
                                                <i class="bi bi-lock-fill"></i> Cerrada
                                            <?php endif; ?>
                                        </span>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php else: ?>
                            <tr>
                                <td colspan="9" class="sin-registros-caja">
                                    <i class="bi bi-inbox"></i>
                                    No hay registros de caja para mostrar.
                                </td>
                            </tr>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>
        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>
</body>