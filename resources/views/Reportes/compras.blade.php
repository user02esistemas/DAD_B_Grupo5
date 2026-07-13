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
<link rel="stylesheet" href="css/reportes.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">

        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-bag-check"></i>
                <h2>Reporte de Compras</h2>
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

            <!-- FILTROS -->
            <div class="reporte-header">
                <h3><i class="bi bi-funnel"></i> Filtrar por fecha</h3>

                <!-- Botón Excel -->
                <a href="index.php?action=reporteComprasExcel&fechaInicio=<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>&fechaFin=<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>"
                   class="btn-excel">
                    <i class="bi bi-file-earmark-excel"></i> Exportar a Excel
                </a>
            </div>

            <form action="index.php?action=reporteComprasFiltrar" method="POST" class="filtro-fechas">
                <label>Desde:</label>
                <input type="date" name="fechaInicio" value="<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>" required>

                <label>Hasta:</label>
                <input type="date" name="fechaFin" value="<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>" required>

                <button class="btn-filtrar" type="submit">
                    <i class="bi bi-search"></i> Buscar
                </button>
            </form>

            <!-- RESULTADOS -->
            <h3>
                <i class="bi bi-table"></i> Resultados:
                <?php if (isset($compras) && count($compras) > 0): ?>
                    <span style="font-weight:normal; color:#666;">
                        (<?= count($compras) ?> compras encontradas)
                    </span>
                <?php endif; ?>
            </h3>

            <!-- TABLA -->
            <table class="tabla-reporte">
                <thead>
                    <tr>
                        <th>Serie</th>
                        <th>Número</th>
                        <th>Proveedor</th>
                        <th>Monto Total</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                    </tr>
                </thead>

                <tbody>
                    <?php 
                    $totalGeneral = 0;

                    if (isset($compras) && count($compras) > 0):
                        foreach ($compras as $c):
                            $esAnulada = ($c['EstadoSunat'] === 'ANULADO' && !empty($c['NotaCreditoId']));
                            
                            // Solo sumar si NO está anulada
                            if (!$esAnulada) {
                                $totalGeneral += $c['MontoTotal'];
                            }
                    ?>
                        <tr>
                            <td><?= $c['Serie'] ?></td>
                            <td><?= $c['Numero'] ?></td>
                            <td><?= htmlspecialchars($c['Proveedor']) ?></td>
                            <td>
                                <?php if ($esAnulada): ?>
                                    <del style="color: #999;">S/ <?= number_format($c['MontoTotal'], 2) ?></del> 
                                    → <span style="color: #dc3545; font-weight: 600;">S/ 0.00</span>
                                <?php else: ?>
                                    S/ <?= number_format($c['MontoTotal'], 2) ?>
                                <?php endif; ?>
                            </td>
                            <td><?= date('d/m/Y H:i', strtotime($c['Fecha'])) ?></td>
                            <td>
                                <?php if ($esAnulada): ?>
                                    <span style="background: #dc3545; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.85rem; font-weight: 600;">
                                        ANULADA (NC)
                                    </span>
                                <?php else: ?>
                                    <span style="background: #28a745; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.85rem; font-weight: 600;">
                                        VIGENTE
                                    </span>
                                <?php endif; ?>
                            </td>
                        </tr>

                    <?php endforeach; ?>

                    <!-- TOTAL GENERAL -->
                    <tr class="total-row">
                        <td colspan="3" style="text-align:right; padding-right:15px;">
                            <i class="bi bi-calculator"></i> TOTAL GENERAL:
                        </td>
                        <td style="color:#0d97e1; font-size:1.1rem;">
                            S/ <?= number_format($totalGeneral, 2) ?>
                        </td>
                        <td colspan="2"></td>
                    </tr>

                    <?php else: ?>
 
                    <tr>
                        <td colspan="6" style="text-align:center; padding:20px; color:#999;">
                            <i class="bi bi-inbox" style="font-size:48px; display:block; margin-bottom:10px;"></i>
                            No hay compras para mostrar en este período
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
