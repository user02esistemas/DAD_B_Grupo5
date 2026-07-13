<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>

<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Reporte Finanzas</title>

    <!-- Iconos (CDN Bootstrap Icons) -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <!-- Estilos -->
    <link rel="stylesheet" href="css/sidebar.css" />
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/dashboard.css" />
    <!-- Enlace al archivo CSS -->


</head>
<!-- Enlace al archivo CSS -->


<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-wallet2"></i>
                <h2>Reporte de Finanzas</h2>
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

            <!-- HEADER + EXCEL BUTTON -->
            <div class="reporte-header">
                <h3><i class="bi bi-funnel"></i> Filtrar por fecha</h3>

                <a href="index.php?action=reporteFinanzasExcel&fechaInicio=<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>&fechaFin=<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>"
                    class="btn-excel">
                    <i class="bi bi-file-earmark-excel"></i> Exportar a Excel
                </a>
            </div>

            <!-- FILTRO -->
            <form action="index.php?action=reporteFinanzasFiltrar" method="POST" class="filtro-fechas">
                <label>Desde:</label>
                <input type="date" name="fechaInicio" value="<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>" required>

                <label>Hasta:</label>
                <input type="date" name="fechaFin" value="<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>" required>

                <button class="btn-filtrar" type="submit">
                    <i class="bi bi-search"></i> Buscar
                </button>
            </form>

            <!-- TITULO -->
            <h3 class="titulo-resultados">
                <i class="bi bi-bar-chart-line"></i> Resultados:
            </h3>


            <!-- TARJETAS DE FINANZAS -->
            <?php if (isset($finanzas)): ?>
                <div class="grid-cards-finanzas">

                    <!-- CARD VENTAS -->
                    <div class="card-finanza card-ventas">
                        <h4><i class="bi bi-cart-check"></i> VENTAS</h4>

                        <p>Total: <strong>S/ <?= number_format($finanzas['TotalVentas'], 2) ?></strong></p>
                        <p>IGV: S/ <?= number_format($finanzas['TotalIgv'], 2) ?></p>
                        <p>Sin IGV: S/ <?= number_format($finanzas['TotalSinIgv'], 2) ?></p>
                        <p>N° Ventas: <?= $finanzas['NumeroVentas'] ?></p>
                    </div>

                    <!-- CARD COMPRAS -->
                    <div class="card-finanza card-compras">
                        <h4><i class="bi bi-box-seam"></i> COMPRAS</h4>

                        <p>Total: <strong>S/ <?= number_format($finanzas['TotalCompras'], 2) ?></strong></p>
                        <p>IGV: S/ <?= number_format($finanzas['TotalIgvCompras'], 2) ?></p>
                        <p>N° Compras: <?= $finanzas['NumeroCompras'] ?></p>
                    </div>

                    <!-- CARD UTILIDAD -->
                    <div class="card-finanza card-utilidad">
                        <h4><i class="bi bi-graph-up-arrow"></i> UTILIDAD BRUTA</h4>

                        <p>Total: <strong style="font-size:1.4rem;">S/ <?= number_format($finanzas['UtilidadBruta'], 2) ?></strong></p>

                        <?php
                        $margen = ($finanzas['TotalVentas'] > 0)
                            ? ($finanzas['UtilidadBruta'] / $finanzas['TotalVentas']) * 100
                            : 0;
                        ?>
                        <p>Margen: <?= number_format($margen, 1) ?>%</p>
                    </div>

                </div>

            <?php else: ?>
                <p style="text-align:center; color:#999; padding:40px;">
                    <i class="bi bi-inbox" style="font-size:48px; display:block; margin-bottom:10px;"></i>
                    No hay datos para mostrar en este período
                </p>
            <?php endif; ?>

        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="/js/dashboard.js"></script>

</body>