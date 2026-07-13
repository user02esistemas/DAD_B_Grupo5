<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Balances - MeggaMusic</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/Reporte-finanzas.css">
    <link rel="stylesheet" href="css/balances.css">
</head>

<body>

    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-cash-stack"></i>
                <h2>Balances</h2>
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
                <h3>Balance Mensual <?= date('Y') ?></h3>
                <div class="acciones-reporte">
                    <a href="index.php?action=exportarBalancesExcel" class="btn-exportar excel">
                        <i class="bi bi-file-earmark-excel"></i> Exportar Excel
                    </a>
                </div>
            </div>

            <?php
            // Nombres de meses en español
            $mesesEspanol = [
                1 => 'Enero', 2 => 'Febrero', 3 => 'Marzo', 4 => 'Abril',
                5 => 'Mayo', 6 => 'Junio', 7 => 'Julio', 8 => 'Agosto',
                9 => 'Septiembre', 10 => 'Octubre', 11 => 'Noviembre', 12 => 'Diciembre'
            ];
            ?>

            <div class="tabla-wrapper">
                <table class="tabla-reporte">
                    <thead>
                        <tr>
                            <th>Mes</th>
                            <th>Ventas</th>
                            <th>Compras</th>
                            <th>Utilidad</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($balances as $row): ?>
                            <tr>
                                <td><?= $mesesEspanol[(int)$row['mes']] ?></td>
                                <td>S/ <?= number_format($row['total_ventas'], 2) ?></td>
                                <td>S/ <?= number_format($row['total_compras'], 2) ?></td>
                                <td class="<?= $row['utilidad'] >= 0 ? 'utilidad-positiva' : 'utilidad-negativa' ?>">
                                    S/ <?= number_format($row['utilidad'], 2) ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
</body>

</html>
