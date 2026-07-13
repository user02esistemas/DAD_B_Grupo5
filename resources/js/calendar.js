document.addEventListener('DOMContentLoaded', function() {
  const calendarEl = document.getElementById('calendar');

  // Usar eventos iniciales de PHP si existen, sino intentar AJAX
  const eventosIniciales = window.eventosIniciales || [];
  console.log('Eventos iniciales cargados:', eventosIniciales);

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: 'dayGridMonth',
    locale: 'es',
    height: 'auto',
    selectable: true,
    editable: true,
    nowIndicator: true,
    displayEventTime: false, // Ocultar hora en los eventos
    eventDisplay: 'block', // Mostrar eventos como bloques
    dayMaxEvents: 3, // Máximo 3 eventos visibles por día
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    buttonText: {
      today: 'Hoy',
      month: 'Mes',
      week: 'Semana',
      day: 'Día'
    },
    
    // Usar eventos iniciales si existen
    events: eventosIniciales.length > 0 ? eventosIniciales : {
      url: 'index.php?action=CalendarioAjax',
      failure: function(error) {
        console.error('Error completo:', error);
        console.error('Respuesta del servidor:', error.xhr?.responseText);
        Swal.fire({
          icon: 'error',
          title: 'Error al cargar eventos',
          html: '<p>No se pudieron cargar los eventos del calendario</p><small>Revisa la consola para más detalles</small>',
          confirmButtonColor: '#fe8c24'
        });
      }
    },

    // Callback cuando los eventos se cargan exitosamente
    eventSourceSuccess: function(content, xhr) {
      console.log('Eventos cargados exitosamente:', content);
      return content;
    },

    dateClick: function(info) {
      Swal.fire({
        title: 'Registrar Nuevo Evento',
        html: `
          <input id="swal-titulo" class="swal2-input" placeholder="Título del evento">
          <textarea id="swal-descripcion" class="swal2-textarea" placeholder="Descripción (opcional)"></textarea>
          <div style="margin-top:12px;">
            <label><b>Seleccionar color:</b></label>
            <div id="color-palette" style="display:flex;justify-content:center;gap:10px;margin-top:8px;">
              ${['#FFB26B','#FFD56B','#A8DF8E','#20d2ffff','#B8B8FF','#E5B8F4','#6C757D','#F38181']
                .map(c => `<div class="color-circle" data-color="${c}" style="width:30px;height:30px;border-radius:50%;background:${c};cursor:pointer;border:2px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.3);"></div>`)
                .join('')}
            </div>
          </div>
        `,
        didOpen: () => {
          const circles = document.querySelectorAll('.color-circle');
          circles.forEach(circle => {
            circle.addEventListener('click', e => {
              circles.forEach(c => c.style.border = '2px solid #fff');
              e.target.style.border = '3px solid #000';
              document.querySelector('.color-circle.selected')?.classList.remove('selected');
              e.target.classList.add('selected');
            });
          });
        },
        preConfirm: () => {
          const titulo = document.getElementById('swal-titulo').value.trim();
          const descripcion = document.getElementById('swal-descripcion').value.trim();
          const color = document.querySelector('.color-circle.selected')?.dataset.color || '#fe8c24';
          if (!titulo) {
            Swal.showValidationMessage('Por favor, ingresa un título');
            return false;
          }
          return { titulo, descripcion, color };
        },
        showCancelButton: true,
        confirmButtonText: 'Guardar evento',
        cancelButtonText: 'Cancelar'
      }).then(result => {
        if (result.isConfirmed) {
          const { titulo, descripcion, color } = result.value;
          fetch('index.php?action=CalendarioStore', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'titulo='+encodeURIComponent(titulo)+'&fecha='+info.dateStr+'&descripcion='+encodeURIComponent(descripcion)+'&color='+encodeURIComponent(color)
          })
          .then(response => response.json())
          .then(data => {
            if (data.success) {
              // Agregar el evento directamente al calendario sin recargar
              calendar.addEvent({
                id: data.eventoId,
                title: titulo,
                start: info.dateStr,
                backgroundColor: color,
                borderColor: color,
                extendedProps: {
                  descripcion: descripcion,
                  color: color,
                  tachado: false
                }
              });
              
              Swal.fire({
                icon: 'success',
                title: '¡Evento guardado!',
                text: 'Tu evento se registró correctamente',
                timer: 1500,
                showConfirmButton: false
              });
            } else {
              throw new Error(data.error || 'Error al guardar');
            }
          })
          .catch(error => {
            console.error('Error al guardar evento:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: 'No se pudo guardar el evento',
              footer: '<small>Revisa la consola para más detalles</small>'
            });
          });
        }
      });
    },

    eventClick: function(info) {
      const e = info.event;
      const esTachado = e.extendedProps.tachado || false;
      
      Swal.fire({
        title: e.title,
        html: `
          <div style="text-align: left; padding: 10px;">
            <p><b>📅 Fecha:</b> ${e.start.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            ${e.extendedProps.descripcion ? `<p><b>📝 Descripción:</b> ${e.extendedProps.descripcion}</p>` : ''}
            <p><b>🎨 Color:</b> <span style="display:inline-block;width:20px;height:20px;background:${e.backgroundColor};border-radius:50%;vertical-align:middle;"></span></p>
            <p><b>📊 Estado:</b> ${esTachado ? '<span style="color:#d33">✗ Tachado</span>' : '<span style="color:#28a745">✓ Activo</span>'}</p>
          </div>
        `,
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: 'Cerrar',
        denyButtonText: esTachado ? '↩️ Destachar' : '✗ Tachar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#fe8c24',
        denyButtonColor: esTachado ? '#28a745' : '#d33',
        cancelButtonColor: '#6c757d',
        reverseButtons: true
      }).then((result) => {
        if (result.isDenied) {
              const esTachadoAhora = e.extendedProps.tachado || false;
              const accion = esTachadoAhora ? 'destachar' : 'tachar';

              fetch(`index.php?action=CalendarioToggleTachado&id=${e.id}`, { method: 'GET' })
                .then(response => response.json())
                .then(data => {
                  if (data.success) {
                    // Cambiar estado local sin refrescar
                    e.setExtendedProp('tachado', !esTachadoAhora);

                    // 🔹 Buscar el elemento visual
                    const eventElement = info.el.querySelector('.fc-event-main') || info.el;
                    if (!eventElement) return;

                    // 🔹 Si se tacha
                    if (!esTachadoAhora) {
                      // Añadir la cruz inmediatamente
                      const line1 = document.createElement('div');
                      const line2 = document.createElement('div');
                      [line1, line2].forEach(line => {
                        Object.assign(line.style, {
                          position: 'absolute',
                          top: '50%',
                          left: '10%',
                          width: '80%',
                          height: '2px',
                          background: 'rgba(255,255,255,0.9)',
                          borderRadius: '2px',
                          boxShadow: '0 0 6px rgba(255,255,255,0.7)',
                          transformOrigin: 'center',
                          opacity: '0',
                          animation: 'fadeInCross 0.4s forwards ease-out',
                          zIndex: '10'
                        });
                      });
                      line1.style.transform = 'translateY(-50%) rotate(45deg)';
                      line2.style.transform = 'translateY(-50%) rotate(-45deg)';
                      eventElement.appendChild(line1);
                      eventElement.appendChild(line2);
                      eventElement.style.opacity = '0.7';
                      eventElement.style.filter = 'grayscale(40%)';
                    } else {
                      // 🔹 Si se destacha: eliminar las líneas
                      eventElement.querySelectorAll('div').forEach(div => {
                        if (div.style.transform?.includes('rotate')) div.remove();
                      });
                      eventElement.style.opacity = '1';
                      eventElement.style.filter = 'none';
                    }

                    // Feedback visual
                    Swal.fire({
                      icon: 'success',
                      title: '¡Actualizado!',
                      text: `El evento ha sido ${esTachadoAhora ? 'destachado' : 'tachado'} correctamente`,
                      timer: 1300,
                      showConfirmButton: false
                    });
                  } else {
                    throw new Error(data.error || 'Error al actualizar');
                  }
                })
                .catch(error => {
                  console.error('Error al actualizar:', error);
                  Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.message || 'No se pudo actualizar el evento',
                    footer: '<small>Revisa la consola para más detalles</small>'
                  });
                });
           
        }
      });
    },
    eventDidMount: function(info) {
      const eventColor = info.event.backgroundColor || info.event.extendedProps?.color || '#fe8c24';
      const esTachado = info.event.extendedProps?.tachado || false;

      const eventElement = info.el.querySelector('.fc-event-main') || info.el;
      eventElement.style.position = 'relative';
      eventElement.style.overflow = 'visible';
      eventElement.style.whiteSpace = 'normal';
      eventElement.style.wordBreak = 'break-word';
      eventElement.style.lineHeight = '1.3em';
      eventElement.style.display = 'flex';
      eventElement.style.flexDirection = 'column';
      eventElement.style.justifyContent = 'center';
      eventElement.style.alignItems = 'center';
      eventElement.style.textAlign = 'center';
      // ==== Estilo base ====
        Object.assign(eventElement.style, {
          background: eventColor,
          color: '#fff',
          border: 'none',
          borderRadius: '10px',
          fontWeight: '700',
          fontSize: '15px',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          boxShadow: '3px 3px 8px rgba(0,0,0,0.2)',
          padding: '12px 8px',
          margin: '3px',
          textAlign: 'center',
          cursor: 'pointer',
          transition: 'all 0.25s ease',
          textOverflow: 'ellipsis',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          whiteSpace: 'normal',
          wordBreak: 'break-word',
          lineHeight: '1.2em',
        });


      // ==== Línea decorativa superior ====
      const topLine = document.createElement('div');
      Object.assign(topLine.style, {
        position: 'absolute',
        top: '0',
        left: '0',
        width: '100%',
        height: '4px',
        background: 'rgba(255,255,255,0.65)',
        boxShadow: '0 1px 6px rgba(255,255,255,0.45)',
        borderTopLeftRadius: '10px',
        borderTopRightRadius: '10px',
        transition: 'all 0.3s ease'
      });
      eventElement.appendChild(topLine);

      // ==== Cruz de tachado ====
      if (esTachado) {
        const line1 = document.createElement('div');
        const line2 = document.createElement('div');

        [line1, line2].forEach(line => {
          Object.assign(line.style, {
            position: 'absolute',
            top: '50%',
            left: '10%',
            width: '80%',
            height: '2px',
            background: 'rgba(255,255,255,0.9)',
            borderRadius: '2px',
            boxShadow: '0 0 6px rgba(255,255,255,0.7)',
            transformOrigin: 'center',
            opacity: '0',
            animation: 'fadeInCross 0.4s forwards ease-out',
            zIndex: '10'
          });
        });

        line1.style.transform = 'translateY(-50%) rotate(45deg)';
        line2.style.transform = 'translateY(-50%) rotate(-45deg)';
        eventElement.appendChild(line1);
        eventElement.appendChild(line2);

        eventElement.style.opacity = '0.7';
        eventElement.style.filter = 'grayscale(40%)';
      }

      // ==== Efecto hover ====
      info.el.onmouseover = () => {
        eventElement.style.transform = 'translateY(-3px) scale(1.03)';
        eventElement.style.boxShadow = '5px 5px 15px rgba(0,0,0,0.3)';
        topLine.style.background = 'rgba(255,255,255,0.9)';
        info.el.style.zIndex = '100';
      };

      info.el.onmouseleave = () => {
        eventElement.style.transform = 'translateY(0) scale(1)';
        eventElement.style.boxShadow = '3px 3px 8px rgba(0,0,0,0.2)';
        topLine.style.background = 'rgba(255,255,255,0.65)';
        info.el.style.zIndex = 'auto';
      };
    }       
  });

  calendar.render();
});
