<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start(); // Inicia la sesión solo si no está iniciada
}

// Registrar cierre de sesión en tabla de sesiones activas
if (isset($_SESSION['user_id'])) {
    try {
        require_once 'Core/DataBase.php';
        $db = (new DataBase())->getConnection();
        
        // Eliminar sesiones activas del usuario
        $stmt = $db->prepare("DELETE FROM sesiones_activas WHERE UsuarioId = ?");
        $stmt->execute([$_SESSION['user_id']]);
    } catch (Exception $e) {
        // Si la tabla no existe, ignorar error (crear tabla después)
    }
}

if (isset($_SESSION['access_token'])) {
    $token = $_SESSION['access_token'];

    $url = 'https://oauth2.googleapis.com/revoke?token=' . urlencode($token);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, 'POST');
    $response = curl_exec($ch);
    $http_status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($http_status == 200) {
        // Éxito: el token fue revocado
        session_unset();
        session_destroy();
        ?>
        <!DOCTYPE html>
        <html>
        <head><title>Cerrando sesión...</title></head>
        <body>
        <script>
            // Limpiar sessionStorage para que las notificaciones vuelvan a aparecer al ingresar
            sessionStorage.removeItem('stockBajoMostrado');
            sessionStorage.removeItem('recordatorioMostrado');
            window.location.href = 'index.php?action=login';
        </script>
        </body>
        </html>
        <?php
        exit;
    } else {
        echo "Error al revocar el token: código $http_status";
        echo "<pre>$response</pre>";
    }
} else {
    // No había token, solo destruimos sesión
    session_unset();
    session_destroy();
    ?>
    <!DOCTYPE html>
    <html>
    <head><title>Cerrando sesión...</title></head>
    <body>
    <script>
        // Limpiar sessionStorage para que las notificaciones vuelvan a aparecer al ingresar
        sessionStorage.removeItem('stockBajoMostrado');
        sessionStorage.removeItem('recordatorioMostrado');
        window.location.href = 'index.php?action=home';
    </script>
    </body>
    </html>
    <?php
    exit;
}