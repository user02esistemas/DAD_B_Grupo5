<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Recuperar Contraseña - Dulcería Pesce</title>
    <link rel="icon" href="img/icono.png" type="image/x-icon">
    <link rel="stylesheet" href="css/solicitarRecuperacion.css">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body>
    <div class="recovery-container">
        <div class="recovery-header">
            <i class="bi bi-shield-lock"></i>
            <h2>Recuperar Contraseña</h2>
            <p>Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.</p>
        </div>

        <?php if (isset($_SESSION['error_recovery'])): ?>
            <div class="alert alert-error">
                <i class="bi bi-exclamation-triangle"></i>
                <?= htmlspecialchars($_SESSION['error_recovery']) ?>
            </div>
            <?php unset($_SESSION['error_recovery']); ?>
        <?php endif; ?>

    <?php if (isset($_SESSION['success_recovery'])): ?>
      <div class="alert alert-success">
        <i class="bi bi-check-circle"></i>
        <div><?= $_SESSION['success_recovery'] ?></div>
      </div>
      <?php unset($_SESSION['success_recovery']); ?>
    <?php endif; ?>        <form method="POST" action="index.php?action=enviarRecuperacion" id="formRecuperar">
            <div class="input-group">
                <label><i class="bi bi-envelope"></i> Correo Electrónico</label>
                <input type="email" name="correo" placeholder="ejemplo@correo.com" required>
            </div>

            <button type="submit" class="btn-submit">
                <i class="bi bi-send"></i> Enviar Enlace de Recuperación
            </button>
        </form>

        <a href="index.php?action=login" class="back-btn">
            <i class="bi bi-arrow-left"></i> Volver al Login
        </a>
    </div>
</body>
</html>
