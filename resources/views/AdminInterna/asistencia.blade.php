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
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/Reporte-finanzas.css">
<link rel="stylesheet" href="css/asistencia.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">

        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-calendar-check"></i>
                <h2>Control de Asistencias</h2>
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

            <!-- CABECERA CON BOTÓN REGISTRAR -->
            <div class="reporte-header">
                <h3><i class="bi bi-people-fill"></i> Gestión de Asistencias de Trabajadores</h3>

                <button class="btn-agregar" onclick="abrirModal()">
                    <i class="bi bi-plus-circle"></i> Registrar Asistencia
                </button>

            </div>
 
            <!-- FILTRO POR FECHA -->
            <form action="index.php?action=controlAsistencias-filtrar" method="POST" class="filtro-fechas">
                <label>Fecha:</label>
                <input type="date" name="fecha" value="<?= $_POST['fecha'] ?? date('Y-m-d') ?>">

                <label>Estado:</label>
                <select name="estado">
                    <option value="">Todos</option>
                    <option value="Presente">Presente</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Tardanza">Tardanza</option>
                    <option value="Permiso">Permiso</option>
                    <option value="Vacaciones">Vacaciones</option>
                </select>

                <button class="btn-filtrar" type="submit">
                    <i class="bi bi-search"></i> Buscar
                </button>
            </form>

            <!-- RESULTADOS -->
            <h3>
                <i class="bi bi-table"></i> Registros:
                <?php if (isset($asistencias) && count($asistencias) > 0): ?>
                    <span style="font-weight:normal; color:#666;">
                        (<?= count($asistencias) ?> registros encontrados)
                    </span>
                <?php endif; ?>
            </h3>

            <!-- TABLA -->
            <table class="tabla-reporte">
                <thead>
                    <tr>
                        <th>Trabajador</th>
                        <th>Cargo</th>
                        <th>Fecha</th>
                        <th>Entrada</th>
                        <th>Salida</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>

                <tbody>
                    <?php if (isset($asistencias) && count($asistencias) > 0): ?>
                        <?php foreach ($asistencias as $a): ?>
                            <tr data-id="<?= $a['AsistenciaId'] ?>"
                                data-trabajador="<?= $a['TrabajadorId'] ?>"
                                data-fecha="<?= $a['Fecha'] ?>"
                                data-entrada="<?= $a['HoraEntrada'] ? date('H:i', strtotime($a['HoraEntrada'])) : '' ?>"
                                data-salida="<?= $a['HoraSalida'] ? date('H:i', strtotime($a['HoraSalida'])) : '' ?>"
                                data-estado="<?= $a['Estado'] ?>"
                                data-observaciones="<?= htmlspecialchars($a['Observaciones'] ?? '') ?>">
                                <td><?= htmlspecialchars($a['Nombre'] . ' ' . $a['Apellido']) ?></td>
                                <td><?= htmlspecialchars($a['Cargo']) ?></td>
                                <td><?= date('d/m/Y', strtotime($a['Fecha'])) ?></td>
                                <td><?= $a['HoraEntrada'] ? date('H:i', strtotime($a['HoraEntrada'])) : '-' ?></td>
                                <td><?= $a['HoraSalida'] ? date('H:i', strtotime($a['HoraSalida'])) : '-' ?></td>
                                <td>
                                    <span class="badge <?= strtolower($a['Estado']) ?>">
                                        <?= $a['Estado'] ?>
                                    </span>
                                </td>
                                <td>
                                    <button class="btn-accion btn-editar" onclick="editarAsistencia(this)">
                                        <i class="bi bi-pencil"></i>
                                    </button>
                                    <button class="btn-accion btn-eliminar" onclick="eliminarAsistencia(<?= $a['AsistenciaId'] ?>)">
                                        <i class="bi bi-trash"></i>
                                    </button>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    <?php else: ?>
                        <tr>
                            <td colspan="7" class="sin-registros">
                                <i class="bi bi-calendar-x"></i>
                                No hay registros de asistencia para mostrar
                            </td>
                        </tr>
                    <?php endif; ?>
                </tbody>
            </table>

        </main>
    </div>

    <!-- MODAL REGISTRAR ASISTENCIA -->
    <div id="modal" class="modal">
        <div class="modal-content">
            <h3><i class="bi bi-calendar-plus"></i> Registrar Asistencia</h3>

            <form action="index.php?action=controlAsistencias-guardar" method="POST">
                <label>Trabajador</label>
                <select name="TrabajadorId" required>
                    <option value="">Seleccione un trabajador</option>
                    <?php if (isset($trabajadores)): ?>
                        <?php foreach ($trabajadores as $t): ?>
                            <option value="<?= $t['TrabajadorId'] ?>">
                                <?= htmlspecialchars($t['Nombre'] . ' ' . $t['Apellido']) ?> - <?= $t['Cargo'] ?>
                            </option>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </select>

                <label>Fecha</label>
                <input type="date" name="Fecha" value="<?= date('Y-m-d') ?>" required>

                <label>Hora de Entrada</label>
                <input type="time" name="HoraEntrada">

                <label>Hora de Salida</label>
                <input type="time" name="HoraSalida">

                <label>Estado</label>
                <select name="Estado" required>
                    <option value="Presente">Presente</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Tardanza">Tardanza</option>
                    <option value="Permiso">Permiso</option>
                    <option value="Vacaciones">Vacaciones</option>
                </select>

                <label>Observaciones</label>
                <textarea name="Observaciones" placeholder="Opcional..."></textarea>

                <div class="modal-buttons">
                    <button type="submit" class="btn-guardar">
                        <i class="bi bi-check-lg"></i> Guardar
                    </button>
                    <button type="button" class="btn-cancelar" onclick="cerrarModal()">
                        <i class="bi bi-x-lg"></i> Cancelar
                    </button>
                </div>
            </form>
        </div>
    </div>

    <!-- MODAL EDITAR ASISTENCIA -->
    <div id="modalEditar" class="modal">
        <div class="modal-content">
            <h3><i class="bi bi-pencil-square"></i> Editar Asistencia</h3>

            <form action="index.php?action=controlAsistencias-actualizar" method="POST">
                <input type="hidden" name="AsistenciaId" id="edit_AsistenciaId">

                <label>Trabajador</label>
                <select name="TrabajadorId" id="edit_TrabajadorId" required>
                    <?php if (isset($trabajadores)): ?>
                        <?php foreach ($trabajadores as $t): ?>
                            <option value="<?= $t['TrabajadorId'] ?>">
                                <?= htmlspecialchars($t['Nombre'] . ' ' . $t['Apellido']) ?> - <?= $t['Cargo'] ?>
                            </option>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </select>

                <label>Fecha</label>
                <input type="date" name="Fecha" id="edit_Fecha" required>

                <label>Hora de Entrada</label>
                <input type="time" name="HoraEntrada" id="edit_HoraEntrada">

                <label>Hora de Salida</label>
                <input type="time" name="HoraSalida" id="edit_HoraSalida">

                <label>Estado</label>
                <select name="Estado" id="edit_Estado" required>
                    <option value="Presente">Presente</option>
                    <option value="Ausente">Ausente</option>
                    <option value="Tardanza">Tardanza</option>
                    <option value="Permiso">Permiso</option>
                    <option value="Vacaciones">Vacaciones</option>
                </select>

                <label>Observaciones</label>
                <textarea name="Observaciones" id="edit_Observaciones" placeholder="Opcional..."></textarea>

                <div class="modal-buttons">
                    <button type="submit" class="btn-guardar">
                        <i class="bi bi-check-lg"></i> Actualizar
                    </button>
                    <button type="button" class="btn-cancelar" onclick="cerrarModalEditar()">
                        <i class="bi bi-x-lg"></i> Cancelar
                    </button>
                </div>
            </form>
        </div>
    </div>

    <?php include 'Views/footer/footer.php'; ?>
    <script src="js/dashboard.js"></script>

    <script>
        function abrirModal() {
            document.getElementById("modal").style.display = "flex";
        }

        function cerrarModal() {
            document.getElementById("modal").style.display = "none";
        }

        function cerrarModalEditar() {
            document.getElementById("modalEditar").style.display = "none";
        }

        function editarAsistencia(btn) {
            // Obtener la fila padre
            const row = btn.closest('tr');
            
            // Cargar datos en el modal
            document.getElementById('edit_AsistenciaId').value = row.dataset.id;
            document.getElementById('edit_TrabajadorId').value = row.dataset.trabajador;
            document.getElementById('edit_Fecha').value = row.dataset.fecha;
            document.getElementById('edit_HoraEntrada').value = row.dataset.entrada;
            document.getElementById('edit_HoraSalida').value = row.dataset.salida;
            document.getElementById('edit_Estado').value = row.dataset.estado;
            document.getElementById('edit_Observaciones').value = row.dataset.observaciones;

            // Mostrar modal
            document.getElementById("modalEditar").style.display = "flex";
        }

        function eliminarAsistencia(id) {
            Swal.fire({
                title: '¿Eliminar registro?',
                text: 'Esta acción no se puede deshacer',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#dc3545',
                cancelButtonColor: '#6c757d',
                confirmButtonText: 'Sí, eliminar',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    window.location.href = 'index.php?action=controlAsistencias-eliminar&id=' + id;
                }
            });
        }

        // Cerrar modales al hacer clic fuera
        window.onclick = function(e) {
            const modal = document.getElementById("modal");
            const modalEditar = document.getElementById("modalEditar");
            if (e.target === modal) modal.style.display = "none";
            if (e.target === modalEditar) modalEditar.style.display = "none";
        }
    </script>

</body>