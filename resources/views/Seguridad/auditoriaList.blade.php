<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
} 
?>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Auditoría del Sistema</title>
 
  <!-- Iconos (CDN Bootstrap Icons) -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <!-- Estilos -->
  <link rel="stylesheet" href="css/sidebar.css" />
  <link rel="stylesheet" href="css/folder.css">
  <link rel="stylesheet" href="css/dashboard.css" />
  <link rel="stylesheet" href="css/seguridad.css">
</head>
 
<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-shield-check"></i>
                <h2>Auditoría del Sistema</h2>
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
                <h3><i class="bi bi-journal-text"></i> Registro de Actividades</h3>
            </div>

            <!-- TITULO -->
            <h3 class="titulo-resultados">
                <i class="bi bi-list-check"></i> Acciones realizadas:
            </h3>

            <!-- TABLA -->
            <?php if (empty($auditoria)): ?>
                <div style="text-align: center; padding: 40px; color: #999;">
                    <p style="font-size: 1.2rem;">📭 No hay registros de auditoría disponibles</p>
                    <p style="font-size: 0.9rem;">Las acciones de los usuarios se mostrarán aquí</p>
                </div>
            <?php else: ?>
                <table class="tabla-seguridad">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Acción</th>
                            <th>Detalle</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($auditoria as $a): ?>
                        <tr>
                            <td><?= htmlspecialchars($a['NombreUsuario']) ?></td>
                            <td>
                                <?php 
                                // Determinar el tipo de badge según la acción
                                $clase = 'badge-accion';
                                $accion = strtolower($a['Accion']);
                                
                                if (strpos($accion, 'crear') !== false || strpos($accion, 'crear') !== false) {
                                    $clase .= ' badge-creado';
                                } elseif (strpos($accion, 'editar') !== false || strpos($accion, 'actualizar') !== false || strpos($accion, 'modificar') !== false) {
                                    $clase .= ' badge-editado';
                                } elseif (strpos($accion, 'eliminar') !== false || strpos($accion, 'borrar') !== false || strpos($accion, 'anular') !== false) {
                                    $clase .= ' badge-eliminado';
                                } elseif (strpos($accion, 'login') !== false || strpos($accion, 'sesión') !== false || strpos($accion, 'sesion') !== false) {
                                    $clase .= ' badge-login';
                                }
                                ?>
                                <span class="<?= $clase ?>">
                                    <?= htmlspecialchars($a['Accion']) ?>
                                </span>
                            </td>
                            <td><?= htmlspecialchars($a['Detalle'] ?? 'Sin detalles') ?></td>
                            <td>
                                <?php 
                                // Formatear la fecha de manera más legible
                                $fecha = new DateTime($a['Fecha']);
                                echo $fecha->format('d/m/Y H:i:s');
                                ?>
                            </td>
                        </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
                
                <div style="text-align: center; margin-top: 15px; color: #666; font-size: 0.9rem;">
                    <p>Total de registros: <strong><?= count($auditoria) ?></strong></p>
                </div>
            <?php endif; ?>

        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="/js/dashboard.js"></script>

</body>