<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>

<head>
    <!-- Iconos -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">

    <!-- Estilos -->
    <link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/Reporte-finanzas.css">
    <link rel="stylesheet" href="css/pagoTrabajadores.css">
</head>

<body>
    <?php include 'Views/Person/Admin/sidebar.php'; ?>

    <div class="content">

        <!-- TOPBAR -->
        <header class="topbar">
            <div class="welcome-text">
                <i class="bi bi-wallet2"></i>
                <h2>Pagos de Trabajadores</h2>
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
            <?php if (!empty($_SESSION['pago_error'])): ?>
                <div style="background:#f8d7da;color:#842029;padding:10px;margin:10px 0;border-radius:4px;">
                    <?= htmlspecialchars($_SESSION['pago_error']); ?>
                </div>
                <?php unset($_SESSION['pago_error']); ?>
            <?php endif; ?>

            <?php if (!empty($_SESSION['pago_success'])): ?>
                <div style="background:#d1e7dd;color:#0f5132;padding:10px;margin:10px 0;border-radius:4px;">
                    <?= htmlspecialchars($_SESSION['pago_success']); ?>
                </div>
                <?php unset($_SESSION['pago_success']); ?>
            <?php endif; ?>
            <!-- ACCIONES SUPERIORES -->
            <div class="acciones-superiores">

                <!-- Buscador -->
                <div class="buscador-pagos">
                    <i class="bi bi-search"></i>
                    <input type="text" id="buscarPago" placeholder="Buscar pago...">
                </div>

                <!-- Botón Registrar -->
                <button id="btnAbrirModalPago" class="btn-naranja">
                    <i class="bi bi-cash-coin"></i> Registrar Pago
                </button>

                <!-- Botón Exportar Excel -->
                <a href="index.php?action=pagoExportarExcel" class="btn-excel">
                    <i class="bi bi-file-earmark-excel-fill"></i> Exportar Excel
                </a>

            </div>

            <!-- ===================== TABLA DE PAGOS ===================== -->
            <div class="tabla-wrapper">
                <table class="tabla-pagos">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Trabajador</th>
                            <th>Cargo</th>
                            <th>Mes</th>
                            <th>Año</th>
                            <th>Total</th>
                            <th>Estado</th>
                            <th>Fecha Pago</th>
                        </tr>
                    </thead>

                    <tbody>
                        <?php foreach ($pagos as $p): ?>
                            <tr>
                                <td><?= $p['PagoId'] ?></td>
                                <td><?= $p['Nombre'] . " " . $p['Apellido'] ?></td>
                                <td><?= $p['Cargo'] ?></td>
                                <td><?= $p['Mes'] ?></td>
                                <td><?= $p['Anio'] ?></td>
                                <td>S/. <?= number_format($p['TotalPagado'], 2) ?></td>
                                <td><?= $p['Estado'] ?></td>
                                <td><?= $p['FechaPago'] ?></td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>


            <!-- ===================== MODAL REGISTRAR PAGO ===================== -->
            <div id="modalPago" class="modal-pago">
                <div class="modal-contenido">

                    <div class="modal-header">
                        <h3>Registrar Pago</h3>
                        <button class="cerrar" id="btnCerrarModal">&times;</button>
                    </div>

                    <form id="formPago" class="modal-form" action="index.php?action=pagoRegistrar" method="POST">

                        <div class="grid-2">
                            <div class="grupo">
                                <label>Trabajador:</label>
                                <select name="TrabajadorId" id="trabajadorSelect" required>
                                    <option value="">Seleccione...</option>
                                    <?php foreach ($trabajadores as $t): ?>
                                        <option value="<?= $t['TrabajadorId'] ?>"
                                            data-salario="<?= $t['Salario'] ?>">
                                            <?= $t['Nombre'] . " " . $t['Apellido'] ?> (<?= $t['Cargo'] ?>)
                                        </option>
                                    <?php endforeach; ?>
                                </select>
                            </div>

                            <div class="grupo">
                                <label>Mes:</label>
                                <select name="Mes" required>
                                    <option>Enero</option>
                                    <option>Febrero</option>
                                    <option>Marzo</option>
                                    <option>Abril</option>
                                    <option>Mayo</option>
                                    <option>Junio</option>
                                    <option>Julio</option>
                                    <option>Agosto</option>
                                    <option>Septiembre</option>
                                    <option>Octubre</option>
                                    <option>Noviembre</option>
                                    <option>Diciembre</option>
                                </select>
                            </div>

                            <div class="grupo">
                                <label>Año:</label>
                                <input type="number" name="Anio" value="<?= date('Y') ?>" required>
                            </div>

                            <div class="grupo">
                                <label>Salario:</label>
                                <input type="number" id="salario" name="Salario" step="0.01" readonly>
                            </div>

                            <div class="grupo">
                                <label>Bonificación:</label>
                                <input type="number" id="bono" name="Bonificacion" step="0.01" value="0">
                            </div>

                            <div class="grupo">
                                <label>Descuento:</label>
                                <input type="number" id="descuento" name="Descuento" step="0.01" value="0">
                            </div>

                            <div class="grupo">
                                <label>Total Pagado:</label>
                                <input type="number" id="total" name="TotalPagado" step="0.01" readonly>
                            </div>
                        </div>

                        <div class="grupo">
                            <label>Observación:</label>
                            <textarea name="Observacion" rows="3"></textarea>
                        </div>

                        <div class="modal-footer">
                            <button type="submit" class="btn-guardar">Guardar</button>
                            <button type="button" class="btn-cancelar" id="btnCancelarModal">Cancelar</button>
                        </div>

                    </form>
                </div>
            </div>


    </div>

    </main>

    </div>

    <!-- SWEETALERT -->
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <?php if (!empty($_SESSION['pago_error'])): ?>
        <script>
            document.addEventListener('DOMContentLoaded', function() {
                const msg = <?= json_encode($_SESSION['pago_error']) ?>;
                if (window.Swal) {
                    Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: msg
                    });
                } else {
                    alert(msg);
                }
            });
        </script>
        <?php unset($_SESSION['pago_error']); ?>
    <?php endif; ?>
    <?php if (!empty($_SESSION['pago_success'])): ?>
        <script>
            document.addEventListener('DOMContentLoaded', function() {
                const msg = <?= json_encode($_SESSION['pago_success']) ?>;
                if (window.Swal) {
                    Swal.fire({
                        icon: 'success',
                        title: 'Éxito',
                        text: msg,
                        timer: 1600,
                        showConfirmButton: false
                    });
                } else {
                    alert(msg);
                }
            });
        </script>
        <?php unset($_SESSION['pago_success']); ?>
    <?php endif; ?>
    <!-- FOOTER -->
    <?php include 'Views/footer/footer.php'; ?>

    <!-- JS Dashboard -->
    <script src="/js/dashboard.js"></script>
    <!-- JS DEL MODAL Y CÁLCULO AUTOMÁTICO -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {

            const modal = document.getElementById('modalPago');
            const btnAbrir = document.getElementById('btnAbrirModalPago');
            // IDs in HTML: btnCerrarModal, btnCancelarModal
            const btnCerrar = document.getElementById('btnCerrarModal');
            const btnCancelar = document.getElementById('btnCancelarModal');

            const salario = document.getElementById('salario');
            const bono = document.getElementById('bono');
            const descuento = document.getElementById('descuento');
            const total = document.getElementById('total');

            const trabajadorSelect = document.getElementById('trabajadorSelect');
            const formPago = document.getElementById('formPago');

            // 🔒 Salario solo lectura
            salario.readOnly = true;

            /* ---------------- ABRIR MODAL ---------------- */
            if (btnAbrir) {
                btnAbrir.addEventListener('click', () => {
                    modal.style.display = 'flex';
                });
            }

            /* ---------------- CERRAR MODAL (X y Cancelar) ---------------- */
            if (btnCerrar) {
                btnCerrar.addEventListener('click', () => {
                    modal.style.display = 'none';
                });
            }

            if (btnCancelar) {
                btnCancelar.addEventListener('click', () => {
                    modal.style.display = 'none';
                });
            }

            /* ---------------- AUTOCOMPLETAR SALARIO ---------------- */
            trabajadorSelect.addEventListener('change', () => {
                const opt = trabajadorSelect.selectedOptions[0];
                const salarioBase = opt ? (opt.dataset.salario || 0) : 0;
                salario.value = salarioBase;
                calcularTotal();
            });

            /* ---------------- CALCULAR TOTAL ---------------- */
            function calcularTotal() {
                const s = parseFloat(salario.value) || 0;
                const b = parseFloat(bono.value) || 0;
                const d = parseFloat(descuento.value) || 0;
                total.value = (s + b - d).toFixed(2);
            }

            bono.addEventListener('input', calcularTotal);
            descuento.addEventListener('input', calcularTotal);

            /* ---------------- SWEETALERT AL GUARDAR ---------------- */
            formPago.addEventListener('submit', (e) => {
                e.preventDefault();

                // If Swal is available, show confirmation modal; otherwise fallback to native confirm
                const doConfirm = () => {
                    if (window.Swal) {
                        return Swal.fire({
                            title: '¿Registrar pago?',
                            text: "Se guardará el pago del trabajador.",
                            icon: 'question',
                            showCancelButton: true,
                            confirmButtonText: 'Sí, guardar',
                            cancelButtonText: 'Cancelar'
                        });
                    } else {
                        return Promise.resolve({ isConfirmed: confirm('¿Registrar pago?') });
                    }
                };

                doConfirm().then((result) => {
                    if (result && result.isConfirmed) {
                        // Antes de enviar al servidor, consultamos si el pago ya existe via AJAX
                        const formData = new FormData(formPago);
                        // Llamada a nuestro endpoint 'pagoCheck'
                        fetch('index.php?action=pagoCheck', { method: 'POST', body: formData })
                            .then(resp => resp.json())
                            .then(data => {
                                if (data && data.exists) {
                                    // Mostrar alerta de error y no enviar
                                    if (window.Swal) {
                                        Swal.fire({ icon: 'error', title: 'Error', text: 'Ya existe un pago registrado para este trabajador en el mes/año seleccionados.' });
                                    } else {
                                        alert('Ya existe un pago registrado para este trabajador en el mes/año seleccionados.');
                                    }
                                    return;
                                }

                                // Si no existe, proceder normalmente: cerrar modal y enviar
                                modal.style.display = 'none';
                                setTimeout(() => {
                                    if (window.Swal) {
                                        Swal.fire({ icon: 'success', title: 'Pago registrado', text: 'El pago se guardó correctamente.', timer: 1200, showConfirmButton: false }).then(() => formPago.submit());
                                    } else {
                                        alert('Pago registrado');
                                        formPago.submit();
                                    }
                                }, 50);
                            }).catch(err => {
                                console.error('Error comprobando pago:', err);
                                // En caso de error en la verificación, proceder a enviar para que el servidor lo gestione
                                modal.style.display = 'none';
                                setTimeout(() => formPago.submit(), 50);
                            });
                    }
                });
            });

            /* ---------------- BUSCAR EN TABLA ---------------- */
            const inputBuscar = document.getElementById('buscarPago');
            if (inputBuscar) {
                inputBuscar.addEventListener('input', function() {
                    const filtro = this.value.toLowerCase();
                    const filas = document.querySelectorAll('.tabla-pagos tbody tr');

                    filas.forEach(fila => {
                        const texto = fila.textContent.toLowerCase();
                        fila.style.display = texto.includes(filtro) ? "" : "none";
                    });
                });
            }

        });
    </script>


</body>