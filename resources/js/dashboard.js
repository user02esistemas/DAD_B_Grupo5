// === Toggle sidebar en móviles ===
const menuBtn = document.getElementById('menuBtn');
const sidebar = document.querySelector('.sidebar');

if (menuBtn && sidebar) {
  menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
}

// === Hacer que solo un <details> esté abierto a la vez ===
const groups = document.querySelectorAll('.nav-group');
groups.forEach(g => {
  g.addEventListener('toggle', () => {
    if (g.open) groups.forEach(otro => {
      if (otro !== g) otro.open = false;
    });
  });
});
 
// El gráfico de categorías ahora se renderiza en dashboard.php con datos dinámicos desde PHP

document.addEventListener('DOMContentLoaded', () => {
  // Función para actualizar el reloj
  function actualizarReloj() {
    const reloj = document.getElementById('reloj');
    const fecha = new Date();

    // Obtener horas, minutos y segundos
    let horas = fecha.getHours();
    let minutos = fecha.getMinutes();
    let segundos = fecha.getSeconds();

    // Convertir las horas al formato de 12 horas
    const ampm = horas >= 12 ? 'PM' : 'AM';
    horas = horas % 12;
    horas = horas ? horas : 12; // Si la hora es 0, mostrar 12

    // Asegurarse de que los minutos y segundos siempre tengan dos dígitos
    minutos = minutos < 10 ? '0' + minutos : minutos;
    segundos = segundos < 10 ? '0' + segundos : segundos;

    // Mostrar hora en el formato HH:MM:SS AM/PM
    reloj.textContent = `${horas}:${minutos}:${segundos} ${ampm}`;
  }

  // Actualizar el reloj cada segundo
  setInterval(actualizarReloj, 1000);
});
