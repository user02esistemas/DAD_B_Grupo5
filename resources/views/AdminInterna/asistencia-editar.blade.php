<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}

// Solo Admin y Gerente pueden acceder
$rolUsuario = $_SESSION['roles'] ?? '';
if (!in_array($rolUsuario, ['Administrador', 'Gerente'])) {
    header('Location: index.php?action=Dashboard');
    exit();
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Editar Asistencia - MeggaMusic</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <link rel="stylesheet" href="css/dashboard.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/reportes.css">
    <link rel="stylesheet" href="css/asistencia.css">
</head>
<body>

<?php include 'Views/Person/Admin/sidebar.php'; ?>

<div class="content">

    <!-- TOPBAR -->
    <header class="topbar">
        <div class="welcome-text">
            <i class="bi bi-pencil-square"></i>
            <h2>Editar Asistencia</h2>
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

        <div class="form-container">
            <div class="form-header">
                <h3><i class="bi bi-calendar-check"></i> Editar Registro de Asistencia</h3>
                <a href="index.php?action=controlAsistencias" class="btn-volver">
                    <i class="bi bi-arrow-left"></i> Volver
                </a>
            </div>

            <form action="index.php?action=controlAsistencias-actualizar" method="POST" class="form-editar">
                <input type="hidden" name="AsistenciaId" value="<?= $asistencia['AsistenciaId'] ?>">

                <div class="form-group">
                    <label><i class="bi bi-person"></i> Trabajador</label>
                    <select name="TrabajadorId" required>
                        <?php foreach ($trabajadores as $t): ?>
                            <option value="<?= $t['TrabajadorId'] ?>" 
                                <?= $t['TrabajadorId'] == $asistencia['TrabajadorId'] ? 'selected' : '' ?>>
                                <?= htmlspecialchars($t['Nombre'] . ' ' . $t['Apellido']) ?> - <?= $t['Cargo'] ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="form-group">
                    <label><i class="bi bi-calendar3"></i> Fecha</label>
                    <input type="date" name="Fecha" value="<?= $asistencia['Fecha'] ?>" required>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label><i class="bi bi-box-arrow-in-right"></i> Hora de Entrada</label>
                        <input type="time" name="HoraEntrada" 
                               value="<?= $asistencia['HoraEntrada'] ? date('H:i', strtotime($asistencia['HoraEntrada'])) : '' ?>">
                    </div>

                    <div class="form-group">
                        <label><i class="bi bi-box-arrow-right"></i> Hora de Salida</label>
                        <input type="time" name="HoraSalida" 
                               value="<?= $asistencia['HoraSalida'] ? date('H:i', strtotime($asistencia['HoraSalida'])) : '' ?>">
                    </div>
                </div>

                <div class="form-group">
                    <label><i class="bi bi-flag"></i> Estado</label>
                    <select name="Estado" required>
                        <option value="Presente" <?= $asistencia['Estado'] == 'Presente' ? 'selected' : '' ?>>Presente</option>
                        <option value="Ausente" <?= $asistencia['Estado'] == 'Ausente' ? 'selected' : '' ?>>Ausente</option>
                        <option value="Tardanza" <?= $asistencia['Estado'] == 'Tardanza' ? 'selected' : '' ?>>Tardanza</option>
                        <option value="Permiso" <?= $asistencia['Estado'] == 'Permiso' ? 'selected' : '' ?>>Permiso</option>
                        <option value="Vacaciones" <?= $asistencia['Estado'] == 'Vacaciones' ? 'selected' : '' ?>>Vacaciones</option>
                    </select>
                </div>

                <div class="form-group">
                    <label><i class="bi bi-chat-left-text"></i> Observaciones</label>
                    <textarea name="Observaciones" placeholder="Opcional..."><?= htmlspecialchars($asistencia['Observaciones'] ?? '') ?></textarea>
                </div>

                <div class="form-buttons">
                    <button type="submit" class="btn-guardar">
                        <i class="bi bi-check-lg"></i> Actualizar
                    </button>
                    <a href="index.php?action=controlAsistencias" class="btn-cancelar">
                        <i class="bi bi-x-lg"></i> Cancelar
                    </a>
                </div>
            </form>
        </div>

    </main>
</div>

<?php include 'Views/footer/footer.php'; ?>

</body>
</html>
