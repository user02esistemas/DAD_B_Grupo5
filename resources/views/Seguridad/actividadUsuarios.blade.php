<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
 
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Actividad de </title>

    <!-- Iconos (CDN Bootstrap Icons) -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <!-- Estilos -->
    <link rel="stylesheet" href="css/sidebar.css" />
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/Reporte-finanzas.css">
    <link rel="stylesheet" href="css/seguridad.css">
</head>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-people"></i>
                <h2>Actividad de </h2>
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

        <!-- MAIN CONTENT -->
        <main class="main">

            <!-- HEADER -->
            <div class="reporte-header">
                <h3><i class="bi bi-activity"></i> del Sistema</h3>
            </div>

            <!-- TITULO -->
            <h3 class="titulo-resultados">
                <i class="bi bi-clock-history"></i> Última actividad:
            </h3>

            <!-- TABLA -->
            <?php if (empty($)): ?>
                <div style="text-align: center; padding: 40px; color: #999;">
                    <p style="font-size: 1.2rem;">👤 No hay registrados</p>
                    <p style="font-size: 0.9rem;">La actividad de los se mostrará aquí</p>
                </div>
            <?php else: ?>
                <table class="tabla-seguridad">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Último inicio de sesión</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($as $u): ?>
                            <tr>
                                <?php
                                // Preparar tooltip con la fecha del último login
                                $tooltip = 'Nunca';
                                if (!empty($u['ultimo_login'])) {
                                    $t = new DateTime($u['ultimo_login']);
                                    $tooltip = $t->format('d/m/Y H:i');
                                }
                                
                                // Usuario está activo si tiene una sesión en sesiones_activas
                                $tieneSessionActiva = !empty($u['SesionId']);
                                ?>
                                <td><span class="dot <?php echo $tieneSessionActiva ? 'dot-activo' : 'dot-inactivo'; ?>" title="Último login: <?php echo htmlspecialchars($tooltip); ?>"></span> <?= htmlspecialchars($u['NombreUsuario']) ?></td>
                                <td>
                                    <?php
                                    if (!empty($u['ultimo_login'])) {
                                        $fecha = new DateTime($u['ultimo_login']);
                                        echo $fecha->format('d/m/Y H:i:s');
                                    } else {
                                        echo '<span style="color: #999;">Nunca</span>';
                                    }
                                    ?>
                                </td>
                                <td>
                                    <?php
                                    if ($tieneSessionActiva) {
                                        echo '<span class="badge-accion badge-creado" title="Sesión activa">🟢 Activo</span>';
                                    } else {
                                        echo '<span class="estado-inactivo" title="Último login: '.htmlspecialchars($tooltip).'">⚪ Inactivo</span>';
                                    }
                                    ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
 
                <div style="text-align: center; margin-top: 15px; color: #666; font-size: 0.9rem;">
                    <p>Total de : <strong><?= count($) ?></strong></p>
                </div>
            <?php endif; ?>

        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="/js/dashboard.js"></script>

</body>