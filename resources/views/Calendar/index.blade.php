<?php
if (!isset($_SESSION['user_id'])) {
    header('Location: index.php?action=login');
    exit();
}
?>
<link href="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.9/index.global.min.css" rel="stylesheet">
<script src="https://cdn.jsdelivr.net/npm/fullcalendar@6.1.9/index.global.min.js"></script>
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/sidebar.css">
    <link rel="stylesheet" href="css/folder.css">
    <link rel="stylesheet" href="css/venta.css">
    <link rel="stylesheet" href="css/dashboard.css" />
<link rel="stylesheet" href="css/calendar.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<?php include 'Views/Person/Admin/sidebar.php'; ?>

<div class="content">
  <header class="topbar">
    <div class="welcome-text">
      <i class="bi bi-calendar2-week"></i>
      <h2>Calendario</h2>
    </div>
    <!-- Reloj en la cabecera -->
      <div class="reloj" id="reloj">
        <!-- El reloj se actualizará aquí -->
      </div>
  </header>

  <main class="main">
    <div id="calendar"></div>
  </main>
</div>

<!-- Pasar eventos de PHP a JavaScript -->
<script>
  window.eventosIniciales = <?= json_encode($eventos ?? []) ?>;
</script>

<?php include 'Views/footer/footer.php'; ?>
<script src="js/calendar.js"></script>
<script src="/js/dashboard.js"></script>