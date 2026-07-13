<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

require_once('autentication.php');
require_once 'Controllers/UserController.php';

$userController = new UserController();

// Si ya tiene sesión activa, redirigir según rol
if (isset($_SESSION['user_id'])) {
    switch ($_SESSION['roles']) {
        case 'Administrador':
            header('Location: index.php?action=listProduct');
            break;
        case 'Vendedor':
            header('Location: index.php?action=createSale');
            break;
        default:
            header('Location: index.php?action=home');
            break;
    }
    exit();
}

// Si no tiene sesión y viene desde Google OAuth (con code)
if (isset($email) && isset($name)) {
    // Procesar login con Google
    $userController->loginGmail($email);
    exit();
}

// Si no tiene sesión y no viene de Google, redirigir al login
header('Location: index.php?action=login');
exit();
?>