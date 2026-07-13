<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css">
<link rel="stylesheet" href="css/folder.css">
<link rel="stylesheet" href="css/dashboard.css" />
<link rel="stylesheet" href="css/reportes.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
 
<body>
  <?php include 'Views/Person/Admin/sidebar.php'; ?>
  <div class="content">
      
    <header class="topbar">
      <div class="welcome-text">
        <i class="bi bi-graph-up"></i>
        <h2>Reporte de Ventas</h2>
      </div>

      <div class="user">
         <i class="bi bi-person-circle icon-user"></i>
        <?php if (isset($_SESSION['nombre_completo']) && isset($_SESSION['roles'])): ?>
          <span>
            <strong><?= htmlspecialchars($_SESSION['nombre_completo']); ?></strong>
            (<?= htmlspecialchars($_SESSION['roles']); ?>)
          </span>
        <?php else: ?>
          <strong>Invitado</strong>
        <?php endif; ?>
      </div>
      <div class="reloj" id="reloj"></div>
    </header>

    <main class="main">
      <div class="reporte-header">
        <h3><i class="bi bi-funnel"></i> Filtrar por fecha</h3>
        <a href="index.php?action=reporteVentasExcel&fechaInicio=<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>&fechaFin=<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>"
          class="btn-excel">
          <i class="bi bi-file-earmark-excel"></i> Exportar a Excel
        </a>
      </div>

        <form action="index.php?action=reporteVentasFiltrar" method="POST" class="filtro-fechas">
            <label>Desde:</label>
            <input type="date" name="fechaInicio" value="<?= $_POST['fechaInicio'] ?? date('Y-m-d') ?>" required>

            <label>Hasta:</label>
            <input type="date" name="fechaFin" value="<?= $_POST['fechaFin'] ?? date('Y-m-d') ?>" required>

            <button class="btn-filtrar" type="submit">
                <i class="bi bi-search"></i> Buscar
            </button>
        </form>
 
        <h3>
          <i class="bi bi-table"></i> Resultados:
          <?php if (isset($ventas) && count($ventas) > 0): ?>
            <span style="font-weight:normal; color:#666; font-size:0.95rem;">(<?= count($ventas) ?> ventas encontradas)</span>
          <?php endif; ?>
        </h3>

        <table class="tabla-reporte">
            <thead>
                <tr>
                    <th>Serie</th>
                    <th>Número</th>
                    <th>Cliente</th>
                    <th>Canal</th>
                    <th>Monto Total</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                </tr>
            </thead>
            <tbody>
                <?php 
                $totalGeneral = 0;
                $totalWeb = 0;
                $totalTienda = 0;
                $cantidadWeb = 0;
                $cantidadTienda = 0;
                
                if (isset($ventas) && count($ventas) > 0): 
                    foreach ($ventas as $v): 
                        $esWeb = !empty($v['PedidoWebId']);
                        $esAnulada = ($v['EstadoSunat'] === 'ANULADO' && !empty($v['NotaCreditoId']));
                        
                        // Solo sumar si NO está anulada
                        if (!$esAnulada) {
                            $totalGeneral += $v['MontoTotal'];
                            
                            if ($esWeb) {
                                $totalWeb += $v['MontoTotal'];
                                $cantidadWeb++;
                            } else {
                                $totalTienda += $v['MontoTotal'];
                                $cantidadTienda++;
                            }
                        }
                ?>
                    <tr>
                        <td><?= $v['Serie'] ?></td>
                        <td><?= $v['Numero'] ?></td>
                        <td><?= htmlspecialchars($v['Cliente'] ?? 'Sin cliente') ?></td>
                        <td>
                            <?php if ($esWeb): ?>
                                <span style="color: #0d97e1; font-weight: 600;">
                                    <i class="bi bi-globe"></i> Web
                                </span>
                            <?php else: ?>
                                <span style="color: #28a745; font-weight: 600;">
                                    <i class="bi bi-shop"></i> Tienda
                                </span>
                            <?php endif; ?>
                        </td>
                        <td>
                            <?php if ($v['EstadoSunat'] === 'ANULADO' && !empty($v['NotaCreditoId'])): ?>
                                <del style="color: #999;">S/ <?= number_format($v['MontoTotal'], 2) ?></del> 
                                → <span style="color: #dc3545; font-weight: 600;">S/ 0.00</span>
                            <?php else: ?>
                                S/ <?= number_format($v['MontoTotal'], 2) ?>
                            <?php endif; ?>
                        </td>
                        <td><?= date('d/m/Y H:i', strtotime($v['Fecha'])) ?></td>
                        <td>
                            <?php if ($v['EstadoSunat'] === 'ANULADO' && !empty($v['NotaCreditoId'])): ?>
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
                    <!-- Fila de Total -->
                    <tr class="total-row">
                        <td colspan="4" style="text-align:right; padding-right:15px;">
                            <i class="bi bi-calculator"></i> TOTAL GENERAL:
                        </td>
                        <td style="color:#0d97e1; font-size:1.1rem;">
                            S/ <?= number_format($totalGeneral, 2) ?>
                        </td>
                        <td colspan="2"></td>
                    </tr>
                    <!-- Subtotales por canal -->
                    <tr style="background: #f8f9fa; font-size: 0.9rem;">
                        <td colspan="4" style="text-align:right; padding-right:15px;">
                            <i class="bi bi-globe" style="color: #0d97e1;"></i> Ventas Web (<?= $cantidadWeb ?>):
                        </td>
                        <td style="color:#0d97e1;">
                            S/ <?= number_format($totalWeb, 2) ?>
                        </td>
                        <td colspan="2"></td>
                    </tr>
                    <tr style="background: #f8f9fa; font-size: 0.9rem;">
                        <td colspan="4" style="text-align:right; padding-right:15px;">
                            <i class="bi bi-shop" style="color: #28a745;"></i> Ventas Tienda (<?= $cantidadTienda ?>):
                        </td>
                        <td style="color:#28a745;">
                            S/ <?= number_format($totalTienda, 2) ?>
                        </td>
                        <td colspan="2"></td>
                    </tr>
                <?php else: ?>
                    <tr>
                        <td colspan="7" style="text-align:center; padding:20px; color:#999;">
                            <i class="bi bi-inbox" style="font-size:48px; display:block; margin-bottom:10px;"></i>
                            No hay ventas para mostrar en este período
                        </td>
                    </tr>
                <?php endif; ?>
            </tbody>
        </table>
    </main>
  </div>

  <?php include 'Views/footer/footer.php'; ?>
  <script src="/js/dashboard.js"></script>
  <script>
    document.addEventListener("DOMContentLoaded", () => {
      const btn = document.querySelector(".btn-filtrar");
      
      if (btn) {
        btn.addEventListener("click", () => {
          btn.innerHTML = `<i class='bi bi-hourglass-split'></i> Cargando...`;
        });
      }
    });
  </script>
</body>
