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
<title>Panel de Gráficos</title>

<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/dashboard.css" />
<link rel="stylesheet" href="css/graficos.css">
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

</head>
<body>

<?php include 'Views/Person/Admin/sidebar.php'; ?>

<div class="content">

<header class="topbar">
    <div class="welcome-text">
        <i class="bi bi-graph-up-arrow"></i>
        <h2>Panel de Gráficos Estadísticos</h2>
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

    <div class="grid-graficos">
        
        <!-- Gráfico de ventas -->
        <div class="grafico-box">
            <h3><i class="bi bi-cash-coin"></i> Ventas Mensuales</h3>
            <canvas id="graficoVentas"></canvas>
        </div>

        <!-- Gráfico de compras -->
        <div class="grafico-box">
            <h3><i class="bi bi-cart-check"></i> Compras Mensuales</h3>
            <canvas id="graficoCompras"></canvas>
        </div>

        <!-- Gráfico de asistencias -->
        <div class="grafico-box">
            <h3><i class="bi bi-person-check"></i> Asistencias Mensuales</h3>
            <canvas id="graficoAsistencias"></canvas>
        </div>
 
        <!-- Gráfico de clientes -->
        <div class="grafico-box">
            <h3><i class="bi bi-people-fill"></i> Clientes Registrados (mensual)</h3>
            <canvas id="graficoClientes"></canvas>
        </div>

        <!-- Gráfico de proveedores -->
        <div class="grafico-box">
            <h3><i class="bi bi-truck"></i> Proveedores Registrados (mensual)</h3>
            <canvas id="graficoProveedores"></canvas>
        </div>

    </div>

</main>

</div>

<script>
// --- Preparar arrays fallback en PHP (si no los provee el controlador)
<?php
    $mesesArr = isset($meses) ? $meses : [];
    $defaultZeros = array_fill(0, count($mesesArr), 0);
    // $clientes_meses y $proveedores_meses son arrays con conteos por mes que idealmente debe proveer el controlador
    $clientes_meses = isset($clientes_meses) ? $clientes_meses : $defaultZeros;
    $proveedores_meses = isset($proveedores_meses) ? $proveedores_meses : $defaultZeros;
?>

// --- CONFIG GLOBAL MODERNA ---
Chart.defaults.font.family = "'Segoe UI', 'Helvetica Neue', 'Arial', sans-serif";
Chart.defaults.color = '#666';
Chart.defaults.scale.grid.color = 'rgba(0,0,0,0.03)';

// Función para crear degradados
function crearGradiente(ctx, colorInicio, colorFin) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, colorInicio);
    gradient.addColorStop(1, colorFin);
    return gradient;
}

// Opciones comunes
const opcionesLineas = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { display: false },
        tooltip: {
            backgroundColor: '#112335',
            titleColor: '#fff',
            bodyColor: '#fff',
            padding: 10,
            cornerRadius: 8,
            displayColors: false
        }
    },
    scales: {
        x: { grid: { display: false }, border: { display: false } },
        y: { border: { display: false }, grid: { borderDash: [5, 5] } }
    },
    elements: {
        point: {
            radius: 0,
            hitRadius: 20,
            hoverRadius: 8,
            hoverBorderWidth: 4
        }
    }
};

// === 1. GRÁFICO DE VENTAS ===
const ctxVentas = document.getElementById('graficoVentas').getContext('2d');
new Chart(ctxVentas, {
    type: 'line',
    data: {
        labels: <?= json_encode($meses) ?>,
        datasets: [{
            label: 'Ventas',
            data: <?= json_encode($ventas) ?>,
            borderColor: '#fd5d15',
            backgroundColor: crearGradiente(ctxVentas, 'rgba(253,93,21,0.5)', 'rgba(253,93,21,0.0)'),
            borderWidth: 3,
            tension: 0.4,
            fill: true
        }]
    },
    options: opcionesLineas
});

// === 2. GRÁFICO DE COMPRAS ===
const ctxCompras = document.getElementById('graficoCompras').getContext('2d');
new Chart(ctxCompras, {
    type: 'line',
    data: {
        labels: <?= json_encode($meses) ?>,
        datasets: [{
            label: 'Compras',
            data: <?= json_encode($compras) ?>,
            borderColor: '#112335',
            backgroundColor: crearGradiente(ctxCompras, 'rgba(17,35,53,0.5)', 'rgba(17,35,53,0.0)'),
            borderWidth: 3,
            tension: 0.4,
            fill: true
        }]
    },
    options: opcionesLineas
});

// === 3. GRÁFICO DE ASISTENCIAS ===
const ctxAsistencias = document.getElementById('graficoAsistencias').getContext('2d');
new Chart(ctxAsistencias, {
    type: 'bar',
    data: {
        labels: <?= json_encode($meses) ?>,
        datasets: [{
            label: 'Asistencias',
            data: <?= json_encode($asistencias) ?>,
            backgroundColor: '#20c997',
            borderRadius: 8,
            barThickness: 22
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }},
        scales: {
            x: { grid: { display: false }, border: { display: false }},
            y: { grid: { color: '#f0f0f0' }, border: { display: false }}
        }
    }
});

// === 4. GRÁFICO DE CLIENTES ===
const ctxClientes = document.getElementById('graficoClientes').getContext('2d');
new Chart(ctxClientes, {
    type: 'bar',
    data: {
        labels: <?= json_encode($meses) ?>,
        datasets: [{
            label: 'Clientes',
            data: <?= json_encode($clientes_meses) ?>,
            backgroundColor: '#7c4dff',
            borderRadius: 8,
            barThickness: 18
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { grid: { display: false }, border: { display: false } },
            y: { grid: { color: '#f0f0f0' }, border: { display: false } }
        }
    }
});

// === 5. GRÁFICO DE PROVEEDORES ===
const ctxProveedores = document.getElementById('graficoProveedores').getContext('2d');
new Chart(ctxProveedores, {
    type: 'line',
    data: {
        labels: <?= json_encode($meses) ?>,
        datasets: [{
            label: 'Proveedores',
            data: <?= json_encode($proveedores_meses) ?>,
            borderColor: '#0d6efd',
            backgroundColor: crearGradiente(ctxProveedores, 'rgba(13,110,253,0.4)', 'rgba(13,110,253,0.0)'),
            borderWidth: 2,
            tension: 0.35,
            fill: true
        }]
    },
    options: opcionesLineas
});
</script>



<?php include 'Views/footer/footer.php'; ?>
<script src="js/dashboard.js"></script>

</body>
</html>
