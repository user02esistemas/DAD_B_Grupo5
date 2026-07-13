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
    <title>Mi Asistencia</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
   <link rel="stylesheet" href="css/sidebar.css">
<link rel="stylesheet" href="css/folder.css">
<link rel="stylesheet" href="css/Reporte-finanzas.css">     <link rel="stylesheet" href="css/Reporte-finanzas.css">
    <link rel="stylesheet" href="css/miAsistencia.css">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">
        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-clock-history"></i>
                <h2>Mi Asistencia</h2>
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
            
            <!-- TARJETA PRINCIPAL -->
            <div class="asistencia-container">
                
                <!-- Fecha y Hora Actual -->
                <div class="fecha-hora-box">
                    <div class="fecha-actual">
                        <i class="bi bi-calendar3"></i>
                        <span id="fechaHoy"><?= date('l, d \d\e F \d\e Y') ?></span>
                    </div>
                    <div class="hora-actual">
                        <span id="horaActual">--:--:--</span>
                    </div>
                </div>

                <!-- Estado del día -->
                <div class="estado-dia">
                    <?php if ($asistenciaHoy && !empty($asistenciaHoy)): ?>
                        <?php if (!empty($asistenciaHoy['HoraEntrada']) && !empty($asistenciaHoy['HoraSalida'])): ?>
                            <div class="estado-badge completado">
                                <i class="bi bi-check-circle-fill"></i>
                                Jornada Completada
                            </div>
                        <?php elseif (!empty($asistenciaHoy['HoraEntrada'])): ?>
                            <div class="estado-badge trabajando">
                                <i class="bi bi-briefcase-fill"></i>
                                Trabajando...
                            </div>
                        <?php else: ?>
                            <div class="estado-badge pendiente">
                                <i class="bi bi-hourglass-split"></i>
                                Sin marcar entrada
                            </div>
                        <?php endif; ?>
                    <?php else: ?>
                        <div class="estado-badge pendiente">
                            <i class="bi bi-hourglass-split"></i>
                            Sin marcar entrada
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Información de Marcas -->
                <div class="marcas-info">
                    <div class="marca-item entrada">
                        <div class="marca-icon">
                            <i class="bi bi-box-arrow-in-right"></i>
                        </div>
                        <div class="marca-detalle">
                            <span class="marca-label">Entrada</span>
                            <span class="marca-hora">
                                <?= ($asistenciaHoy && !empty($asistenciaHoy['HoraEntrada'])) ? date('h:i A', strtotime($asistenciaHoy['HoraEntrada'])) : '--:--' ?>
                            </span>
                        </div>
                    </div>

                    <div class="marca-item salida">
                        <div class="marca-icon">
                            <i class="bi bi-box-arrow-right"></i>
                        </div>
                        <div class="marca-detalle">
                            <span class="marca-label">Salida</span>
                            <span class="marca-hora">
                                <?= ($asistenciaHoy && !empty($asistenciaHoy['HoraSalida'])) ? date('h:i A', strtotime($asistenciaHoy['HoraSalida'])) : '--:--' ?>
                            </span>
                        </div>
                    </div>
                </div>

                <!-- BOTONES DE ACCIÓN -->
                <div class="botones-asistencia">
                    <?php if (!$asistenciaHoy || empty($asistenciaHoy['HoraEntrada'])): ?>
                        <!-- Botón Marcar Entrada -->
                        <button class="btn-marcar btn-entrada" onclick="marcarEntrada()">
                            <i class="bi bi-box-arrow-in-right"></i>
                            <span>Marcar Entrada</span>
                        </button>
                    <?php elseif (empty($asistenciaHoy['HoraSalida'])): ?>
                        <!-- Botón Marcar Salida -->
                        <button class="btn-marcar btn-salida" onclick="marcarSalida()">
                            <i class="bi bi-box-arrow-right"></i>
                            <span>Marcar Salida</span>
                        </button>
                    <?php else: ?>
                        <!-- Ya marcó todo -->
                        <div class="jornada-completa">
                            <i class="bi bi-emoji-smile"></i>
                            <p>¡Has completado tu jornada de hoy!</p>
                            <small>Entrada: <?= $asistenciaHoy ? date('h:i A', strtotime($asistenciaHoy['HoraEntrada'])) : '--:--' ?> - Salida: <?= $asistenciaHoy ? date('h:i A', strtotime($asistenciaHoy['HoraSalida'])) : '--:--' ?></small>
                        </div>
                    <?php endif; ?>
                </div>

            </div>

        </main>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>

    <script>
    // Actualizar hora en tiempo real
    function actualizarHora() {
        const ahora = new Date();
        const opciones = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
        document.getElementById('horaActual').textContent = ahora.toLocaleTimeString('es-PE', opciones);
    }
    
    setInterval(actualizarHora, 1000);
    actualizarHora();

    // Marcar Entrada
    function marcarEntrada() {
        Swal.fire({
            title: '¿Marcar Entrada?',
            html: `<p>Se registrará tu entrada a las <strong>${new Date().toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'})}</strong></p>`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#28a745',
            cancelButtonColor: '#6c757d',
            confirmButtonText: '<i class="bi bi-check-lg"></i> Sí, marcar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = 'index.php?action=marcarEntrada';
            }
        });
    }

    // Marcar Salida
    function marcarSalida() {
        Swal.fire({
            title: '¿Marcar Salida?',
            html: `<p>Se registrará tu salida a las <strong>${new Date().toLocaleTimeString('es-PE', {hour: '2-digit', minute: '2-digit'})}</strong></p>`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: '<i class="bi bi-check-lg"></i> Sí, marcar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = 'index.php?action=marcarSalida';
            }
        });
    }
    </script>

    <?php if (isset($_GET['msg'])): ?>
    <script>
        <?php if ($_GET['msg'] === 'entrada_ok'): ?>
            Swal.fire({
                icon: 'success',
                title: '¡Entrada Registrada!',
                text: 'Tu hora de entrada ha sido marcada correctamente',
                timer: 3000,
                showConfirmButton: false
            });
        <?php elseif ($_GET['msg'] === 'salida_ok'): ?>
            Swal.fire({
                icon: 'success',
                title: '¡Salida Registrada!',
                text: 'Tu hora de salida ha sido marcada. ¡Buen trabajo!',
                timer: 3000,
                showConfirmButton: false
            });
        <?php elseif ($_GET['msg'] === 'error'): ?>
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un problema al registrar tu asistencia'
            });
        <?php elseif ($_GET['msg'] === 'ya_marcado'): ?>
            Swal.fire({
                icon: 'info',
                title: 'Ya registrado',
                text: 'Ya has marcado tu asistencia hoy'
            });
        <?php endif; ?>
    </script>
    <?php endif; ?>

</body>
</html>
