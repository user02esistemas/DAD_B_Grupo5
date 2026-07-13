<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}

// Solo ciertos roles pueden cambiar el tema (ajusta si quieres)
$rolUsuario = $_SESSION['roles'] ?? '';
if (!in_array($rolUsuario, ['Administrador', 'Gerente'])) {
    header('Location: index.php?action=Dashboard');
    exit();
}
 
// Tema actual guardado en sesión (por defecto: tema-azul)
$temaActual = $_SESSION['tema'] ?? 'tema-azul';
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Cambiar Apariencia</title>


    <!-- ICONOS Y ESTILOS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
     <link rel="stylesheet" href="css/sidebar.css" />
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/Reporte-finanzas.css">
    <link rel="stylesheet" href="css/temas.css"><!-- aquí van los estilos de los temas -->
</head>

<body class="<?= htmlspecialchars($temaActual) ?>">
<?php include 'Views/Person/Admin/sidebar.php'; ?>

<div class="content">

    <!-- TOPBAR -->
    <header class="topbar">
        <div class="welcome-text">
            <i class="bi bi-palette-fill"></i>
            <h2>Diseño del Sistema</h2>
        </div>

        <div class="user">
            <i class="bi bi-bell bell"></i>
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

        <div class="reporte-header">
            <h3><i class="bi bi-brush"></i> Cambiar Apariencia del Sistema</h3>
        </div>

        <form action="index.php?action=guardarTema" method="POST" class="form-temas">

            <p class="texto-intro-temas">
                Elige el estilo visual que prefieras. El cambio se aplicará a todo el sistema.
            </p>

            <div class="grid-temas">
                <!-- TEMA AZUL -->
                <label class="card-tema">
                    <input type="radio" name="tema" value="tema-azul"
                        <?= $temaActual === 'tema-azul' ? 'checked' : '' ?>>
                    <div class="preview-tema preview-azul"></div>
                    <span class="nombre-tema">
                        <i class="bi bi-droplet-fill"></i> Tema Azul (por defecto)
                    </span>
                </label>

                <!-- TEMA CLARO -->
                <label class="card-tema">
                    <input type="radio" name="tema" value="tema-claro"
                        <?= $temaActual === 'tema-claro' ? 'checked' : '' ?>>
                    <div class="preview-tema preview-claro"></div>
                    <span class="nombre-tema">
                        <i class="bi bi-sun-fill"></i> Tema Claro
                    </span>
                </label>

                <!-- TEMA OSCURO -->
                <label class="card-tema">
                    <input type="radio" name="tema" value="tema-oscuro"
                        <?= $temaActual === 'tema-oscuro' ? 'checked' : '' ?>>
                    <div class="preview-tema preview-oscuro"></div>
                    <span class="nombre-tema">
                        <i class="bi bi-moon-stars-fill"></i> Tema Oscuro
                    </span>
                </label>
            </div>

            <button type="submit" class="btn-guardar-tema">
                <i class="bi bi-check-circle"></i> Guardar Tema
            </button>
        </form>

    </main>
</div>

<?php include 'Views/footer/footer.php'; ?>
<script src="js/dashboard.js"></script>
</body>
</html>
