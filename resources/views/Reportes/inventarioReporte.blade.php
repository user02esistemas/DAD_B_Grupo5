<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/dashboard.css" />
<link rel="stylesheet" href="css/Reporte-inventario.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>
    
    <div class="content">
    <header class="topbar">
        <div class="welcome-text">
            <i class="bi bi-box-seam"></i> <!-- Icono de inventario -->
            <h2>Reporte de Inventario</h2> <!-- Título corregido -->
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


    <!-- Cabecera de reporte -->
     <main class="main">
    <div class="reporte-header">
        <h3><i class="bi bi-funnel"></i> Filtrar por fecha</h3>
        <a href="index.php?action=reporteInventarioExcel&fechaInicio=<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>&fechaFin=<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>" class="btn-excel">
            <i class="bi bi-file-earmark-excel"></i> Exportar a Excel
        </a>
    </div>

    <!-- Filtro de fechas -->
    <form action="index.php?action=reporteInventarioFiltrar" method="POST" class="filtro-fechas">
        <label>Desde:</label>
        <input type="date" name="fechaInicio" value="<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>" required>

        <label>Hasta:</label>
        <input type="date" name="fechaFin" value="<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>" required>

        <button class="btn-filtrar" type="submit">
            <i class="bi bi-search"></i> Buscar
        </button>
    </form>

    <h3 style="margin-top:25px;">Resultados:</h3>

    <!-- Tabla de resultados -->
    <table class="tabla-reporte">
        <thead>
            <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Marca</th>
                <th>Categoría</th>
                <th>Stock Actual</th>
                <th>Stock Mínimo</th>
                <th>Estado Stock</th>
                <th>Precio Compra</th>
                <th>Precio Venta</th>
                <th>Valor Inventario</th>
            </tr>
        </thead>
        <tbody>
            <?php
            $totalInventario = 0;
            if (isset($inventario) && count($inventario) > 0):
                foreach ($inventario as $producto):
                    $totalInventario += $producto['ValorInventario'];

                    // Color según estado del stock
                    $colorStock = '';
                    if ($producto['EstadoStock'] == 'Sin stock') {
                        $colorStock = 'background:#ffebee; color:#c62828;';
                    } elseif ($producto['EstadoStock'] == 'Stock bajo') {
                        $colorStock = 'background:#fff3e0; color:#ef6c00;';
                    }
            ?>
                    <tr style="<?= $colorStock ?>">
                        <td><?= htmlspecialchars($producto['Codigo']) ?></td>
                        <td><?= htmlspecialchars($producto['Nombre']) ?></td>
                        <td><?= htmlspecialchars($producto['Marca'] ?? '-') ?></td>
                        <td><?= htmlspecialchars($producto['CategoriaNombre'] ?? 'Sin categoría') ?></td>
                        <td style="font-weight:bold;"><?= $producto['CantidadDisponible'] ?></td>
                        <td><?= $producto['StockMinimo'] ?? 0 ?></td>
                        <td>
                            <?php if ($producto['EstadoStock'] == 'Sin stock'): ?>
                                <span style="color:#c62828;"><i class="bi bi-x-circle-fill"></i> Sin stock</span>
                            <?php elseif ($producto['EstadoStock'] == 'Stock bajo'): ?>
                                <span style="color:#ef6c00;"><i class="bi bi-exclamation-triangle-fill"></i> Stock bajo</span>
                            <?php else: ?>
                                <span style="color:#2e7d32;"><i class="bi bi-check-circle-fill"></i> Normal</span>
                            <?php endif; ?>
                        </td>
                        <td>S/ <?= number_format($producto['PrecioCompra'], 2) ?></td>
                        <td>S/ <?= number_format($producto['PrecioUnitario'], 2) ?></td>
                        <td style="font-weight:bold;">S/ <?= number_format($producto['ValorInventario'], 2) ?></td>
                    </tr>
                <?php endforeach; ?>
                <tr style="background:#f0f0f0; font-weight:bold; font-size:14px;">
                    <td colspan="9" style="text-align:right; padding:15px;">VALOR TOTAL DEL INVENTARIO:</td>
                    <td style="color:#0d97e1;">S/ <?= number_format($totalInventario, 2) ?></td>
                </tr>
            <?php else: ?>
                <tr>
                    <td colspan="10" style="text-align:center; padding:20px; color:#999;">
                        No hay productos en el inventario
                    </td>
                </tr>
            <?php endif; ?>
        </tbody>
    </table>
         </main>
 </div>
 
    <?php include 'Views/footer/footer.php'; ?>
    <script src="/js/dashboard.js"></script>
</body>