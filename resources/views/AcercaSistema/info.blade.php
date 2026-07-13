<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}

$temaActual = $_SESSION['tema'] ?? 'tema-azul';
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Información del Sistema</title>
    <!-- Iconos (CDN Bootstrap Icons) -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/sidebar.css" />
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/Reporte-finanzas.css">
    <link rel="stylesheet" href="css/info.css">
</head>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-info-circle"></i>
                <h2>Información del Sistema</h2>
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

            <div class="reporte-header">
                <h3>Detalles del Sistema</h3>
            </div>

            <div class="card-info">
                <h3><i class="bi bi-cpu-fill"></i> Sistema MeggaMusic — Gestión Comercial</h3>

                <p><strong>Versión:</strong> 1.0</p>
                <p><strong>Fecha de lanzamiento:</strong> Enero 2025</p>
                <p><strong>Desarrollado por:</strong> Instrumentos Musicales MeggaMusic</p>
                <p><strong>Descripción:</strong> Sistema integral de gestión comercial que incluye módulos de ventas con facturación electrónica (SUNAT), compras, control de inventario, gestión de caja, reportes financieros y control de asistencia de personal. Optimizado para tiendas medianas.</p>
                <p><strong>Soporte técnico:</strong> soporte@MeggaMusic.com</p>

                <div class="divider"></div>

                <h3><i class="bi bi-person-fill"></i> Integrante del Proyecto</h3>
                <p><strong>Nombre Completo:</strong> Luis Geordy Tantalean Chinchay</p>
                <p><strong>Rol:</strong> Desarrollador del Sistema</p>
                

                <div class="divider"></div>

                <h3><i class="bi bi-shop"></i> Sistema de Gestión</h3>
                <p><strong>Nombre del Sistema:</strong> Sistema MeggaMusic</p>
                <p><strong>Tipo:</strong> Sistema de Gestión Comercial — Ventas, Compras, Inventario, Caja y Reportes</p>
            </div>

        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
</body>

</html>
