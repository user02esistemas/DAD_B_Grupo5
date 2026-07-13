// Toggle dropdown de notificaciones
    function toggleNotificaciones() {
      const dropdown = document.getElementById('notifDropdown');
      dropdown.classList.toggle('show');
    }

    // Cerrar dropdown al hacer clic fuera
    document.addEventListener('click', function(e) {
      const container = document.querySelector('.notificacion-container');
      const dropdown = document.getElementById('notifDropdown');
      if (container && !container.contains(e.target)) {
        dropdown.classList.remove('show');
      }
    });

    // Cargar notificaciones
    function cargarNotificaciones() {
      fetch('index.php?action=getNotificacionesPedidos')
        .then(res => res.json())
        .then(data => {
          const badge = document.getElementById('notifBadge');
          const body = document.getElementById('notifBody');

          // Actualizar badge
          if (data.total > 0) {
            badge.textContent = data.total > 99 ? '99+' : data.total;
            badge.style.display = 'flex';
          } else {
            badge.style.display = 'none';
          }

          // Actualizar lista
          if (data.items && data.items.length > 0) {
            body.innerHTML = data.items.map(item => `
              <a href="${item.link}" class="notificacion-item">
                <div class="notificacion-icon" style="background: ${item.color}">
                  <i class="bi ${item.icono}"></i>
                </div>
                <div class="notificacion-info">
                  <div class="notificacion-titulo">${item.titulo}</div>
                  <div class="notificacion-cantidad">${item.cantidad} pedido${item.cantidad > 1 ? 's' : ''} pendiente${item.cantidad > 1 ? 's' : ''}</div>
                </div>
                <i class="bi bi-chevron-right" style="color: #ccc;"></i>
              </a>
            `).join('');
          } else {
            body.innerHTML = `
              <p class="notificacion-empty">
                <i class="bi bi-check-circle"></i>
                No hay pedidos pendientes
              </p>
            `;
          }
        })
        .catch(err => {
          console.error('Error al cargar notificaciones:', err);
          document.getElementById('notifBody').innerHTML = `
            <p class="notificacion-empty">
              <i class="bi bi-exclamation-triangle"></i>
              Error al cargar
            </p>
          `;
        });
    }

    // Cargar al iniciar y cada 30 segundos
    document.addEventListener('DOMContentLoaded', () => {
      cargarNotificaciones();
      setInterval(cargarNotificaciones, 30000);
    });