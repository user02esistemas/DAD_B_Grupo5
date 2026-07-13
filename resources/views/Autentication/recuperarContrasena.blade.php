<?php
if (session_status() === PHP_SESSION_NONE) session_start();

if (!isset($_GET['token']) || empty($_GET['token'])) {
    $_SESSION['error_recovery'] = "Token inválido o expirado. Solicita uno nuevo.";
    header('Location: index.php?action=recuperarContrasena');
    exit;
}
$token = htmlspecialchars($_GET['token']);
?>

<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Restablecer Contraseña - Dulcería Pesce</title>
  <link rel="icon" href="img/icono.png" type="image/x-icon">
  <link rel="stylesheet" href="css/recuperarcontra.css">

  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>
<body>
  <div class="recovery-container">
    <div class="recovery-header">
      <i class="bi bi-key-fill"></i>
      <h2>Crear Nueva Contraseña</h2>
      <p>Ingresa tu nueva contraseña para restablecer el acceso a tu cuenta.</p>
    </div>

    <?php if (isset($_SESSION['error_recovery'])): ?>
      <div class="alert alert-error">
        <i class="bi bi-exclamation-triangle"></i>
        <?= htmlspecialchars($_SESSION['error_recovery']) ?>
      </div>
      <?php unset($_SESSION['error_recovery']); ?>
    <?php endif; ?>

    <form method="POST" action="index.php?action=actualizarContrasena" id="formRestablecer">
      <input type="hidden" name="token" value="<?= $token ?>">
      
      <div class="input-group">
        <label><i class="bi bi-lock"></i> Nueva Contraseña</label>
        <div class="password-wrapper">
          <input type="password" name="password" id="password" placeholder="Mínimo 6 caracteres" required minlength="6">
          <i class="bi bi-eye toggle-password" data-target="password"></i>
        </div>
      </div>

      <div class="input-group">
        <label><i class="bi bi-lock-fill"></i> Confirmar Contraseña</label>
        <div class="password-wrapper">
          <input type="password" name="confirmar" id="confirmar" placeholder="Repite la contraseña" required minlength="6">
          <i class="bi bi-eye toggle-password" data-target="confirmar"></i>
        </div>
      </div>

      <div class="password-strength" id="passwordStrength"></div>

      <button type="submit" class="btn-submit">
        <i class="bi bi-check-circle"></i> Actualizar Contraseña
      </button>
    </form>

    <a href="index.php?action=login" class="back-btn">
      <i class="bi bi-arrow-left"></i> Volver al Login
    </a>
  </div>
  <script>
    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(icon => {
      icon.addEventListener('click', function() {
        const targetId = this.dataset.target;
        const input = document.getElementById(targetId);
        
        if (input.type === 'password') {
          input.type = 'text';
          this.classList.remove('bi-eye');
          this.classList.add('bi-eye-slash');
        } else {
          input.type = 'password';
          this.classList.remove('bi-eye-slash');
          this.classList.add('bi-eye');
        }
      });
    });

    // Password strength indicator
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('passwordStrength');

    passwordInput.addEventListener('input', function() {
      const value = this.value;
      strengthBar.classList.add('show');
      
      if (value.length === 0) {
        strengthBar.classList.remove('show');
      } else if (value.length < 6) {
        strengthBar.className = 'password-strength show weak';
      } else if (value.length < 10) {
        strengthBar.className = 'password-strength show medium';
      } else {
        strengthBar.className = 'password-strength show strong';
      }
    });

    // Form validation
    document.getElementById('formRestablecer').addEventListener('submit', function(e) {
      const password = document.getElementById('password').value;
      const confirmar = document.getElementById('confirmar').value;

      if (password !== confirmar) {
        e.preventDefault();
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Las contraseñas no coinciden',
          confirmButtonColor: '#667eea'
        });
        return false;
      }

      if (password.length < 6) {
        e.preventDefault();
        Swal.fire({
          icon: 'warning',
          title: 'Contraseña débil',
          text: 'La contraseña debe tener al menos 6 caracteres',
          confirmButtonColor: '#667eea'
        });
        return false;
      }
    });
  </script>
</body>
</html>
