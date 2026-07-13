// Obtener los datos del cliente y del carrito desde localStorage
const clientData = JSON.parse(localStorage.getItem('finalData')) || {};
// Los productos ahora están dentro de finalData (ya que el cart se borra después de confirmar)
const cart = clientData.productos || JSON.parse(localStorage.getItem('cart')) || [];

// Mostrar detalles del cliente
const userDetails = document.getElementById('userDetails');
if (clientData.name && clientData.email && clientData.phone) {
  userDetails.innerHTML = `
        <h2>Detalles del Cliente</h2>
        ${clientData.codigoPedido ? `<p><strong>Código de Pedido:</strong> ${clientData.codigoPedido}</p>` : ''}
        ${clientData.comprobante ? `<p><strong>Comprobante:</strong> ${clientData.comprobante}</p>` : ''}
        <p><strong>Nombre:</strong> ${clientData.name}</p>
        <p><strong>Email:</strong> ${clientData.email}</p>
        <p><strong>Teléfono:</strong> ${clientData.phone}</p>
        <p><strong>Método de pago:</strong> ${clientData.paymentMethod || 'No seleccionado'}</p>
        <p><strong>Tipo de entrega:</strong> ${clientData.deliveryType === 'pickup' ? 'Recojo en tienda' : 'Delivery'}</p>
        ${clientData.deliveryType === 'delivery' ? `<p><strong>Dirección de entrega:</strong> ${clientData.address || 'No especificada'}</p>` : ''}
        <button id="generatePDF">Generar PDF</button>
        <button id="regresar">Regresar</button>
    `;
} else {
  userDetails.innerHTML = '<p>No se encontraron detalles del cliente.</p>';
}

// Función para completar la compra y vaciar el carrito
function completarCompra() {
  // Guardar la orden en localStorage (opcional, para historial)
  const ordenCompletada = {
    fecha: new Date().toISOString(),
    detalles: clientData,
    productos: cart,
    total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  };

  // Guardar en historial de órdenes
  const historialOrdenes = JSON.parse(localStorage.getItem('historialOrdenes') || '[]');
  historialOrdenes.push(ordenCompletada);
  localStorage.setItem('historialOrdenes', JSON.stringify(historialOrdenes));

  // Vaciar el carrito
  localStorage.removeItem('cart');
  localStorage.removeItem('finalData');
  localStorage.removeItem('clientData');
  // Mostrar mensaje de éxito bonito con SweetAlert2 si está disponible
  const successText = '¡Gracias por tu compra! Tu pedido ha sido procesado correctamente.';
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: 'Compra completada',
      html: successText,
      icon: 'success',
      confirmButtonText: 'Ir al inicio',
      confirmButtonColor: '#fe5611',
      timer: 2000,
      timerProgressBar: true,
      allowOutsideClick: false
    }).then(() => {
      window.location.href = '/';
    });
  } else {
    // Fallback simple
    alert(successText);
    window.location.href = '/';
  }
}

// Evento para el botón regresar
document.getElementById('regresar').addEventListener('click', function () {
  const message = '¿Deseas completar la compra? Presiona Aceptar para finalizar la compra o Cancelar para volver al inicio sin completar la compra.';
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: 'Confirmar compra',
      text: message,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#fe5611'
    }).then((result) => {
      if (result.isConfirmed) completarCompra();
      else window.location.href = '/';
    });
  } else {
    if (confirm(message)) completarCompra();
    else window.location.href = '/';
  }
});



// Mostrar detalles del carrito
const cartDetails = document.getElementById('cartDetails');
if (cart.length > 0) {
  cart.forEach(item => {
    const itemDiv = document.createElement('div');
    itemDiv.classList.add('cart-item');
    itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" style="width: 100px; height: auto;">
            <div>
                <h3>${item.name}</h3>
                <p><strong>Precio:</strong> S/${item.price.toFixed(2)}</p>
                <p><strong>Cantidad</strong>: ${item.quantity}</p>
                <p><strong>Total</strong> : S/${(item.price * item.quantity).toFixed(2)}</p>
            </div>
        `;
    cartDetails.appendChild(itemDiv);
  });

  const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalPriceDiv = document.createElement('div');
  totalPriceDiv.innerHTML = `<h4>Total: S/${totalPrice.toFixed(2)}</h4>`;
  cartDetails.appendChild(totalPriceDiv);
} else {
  cartDetails.innerHTML = '<p>No hay artículos en el carrito.</p>';
}

// Función para convertir número a letras (simplificada)
function numeroALetras(numero) {
  let entero = Math.floor(numero);
  const decimal = Math.round((numero - entero) * 100);

  const unidades = ["", "UNO", "DOS", "TRES", "CUATRO", "CINCO", "SEIS", "SIETE", "OCHO", "NUEVE"];
  const decenas = ["", "DIEZ", "VEINTE", "TREINTA", "CUARENTA", "CINCUENTA", "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"];
  const centenas = ["", "CIENTO", "DOSCIENTOS", "TRESCIENTOS", "CUATROCIENTOS", "QUINIENTOS", "SEISCIENTOS", "SETECIENTOS", "OCHOCIENTOS", "NOVECIENTOS"];
  const miles = ["", "MIL", "DOS MIL", "TRES MIL", "CUATRO MIL", "CINCO MIL", "SEIS MIL", "SIETE MIL", "OCHO MIL", "NUEVE MIL"];

  if (entero === 0) return `CERO CON ${String(decimal).padStart(2, '0')}/100`;

  let texto = "";
  if (entero >= 1000) {
    const mil = Math.floor(entero / 1000);
    texto += miles[mil] + " ";
    entero = entero % 1000;
  }
  if (entero >= 100) {
    const cien = Math.floor(entero / 100);
    texto += centenas[cien] + " ";
    entero = entero % 100;
  }
  if (entero >= 10) {
    const dec = Math.floor(entero / 10);
    texto += decenas[dec] + " ";
    entero = entero % 10;
  }
  if (entero > 0) {
    texto += unidades[entero];
  }

  return `${texto.trim()} CON ${String(decimal).padStart(2, '0')}/100`;
}

async function crearYGuardarPDF() {
  try {
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();

    // === CALCULAR TOTALES ===
    const valorVenta = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const igv = valorVenta * 0.18;
    const importeTotal = valorVenta + igv;

    const numeroComprobante = clientData.comprobante ||
      `B001-${String(Math.floor(Math.random() * 100000)).padStart(6, '0')}`;

    /* ============================================================
       ENCABEZADO ESTILO SUNAT
    ============================================================ */

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);

    // CUADRO EMPRESA
    pdf.rect(10, 10, 120, 30);
    pdf.text("INSTRUMENTOS MUSICALES MeggaMusic", 12, 18);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text("Calle Cuglievan #884", 12, 24);
    pdf.text("CHICLAYO - CHICLAYO - CHICLAYO", 12, 29);
    pdf.text("Teléfono: 967 271 498", 12, 34);

    // CUADRO COMPROBANTE
    pdf.rect(130, 10, 70, 30);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(9);
    pdf.text("BOLETA DE VENTA ELECTRÓNICA", 165, 18, { align: "center" });
    pdf.setFont("helvetica", "normal");
    pdf.text("RUC: 20123456789", 165, 24, { align: "center" });
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.text(numeroComprobante, 165, 31, { align: "center" });

    /* ============================================================
       CUADRO CLIENTE
    ============================================================ */
    let y = 45;
    const fechaEmision = new Date().toLocaleDateString("es-PE");

    pdf.rect(10, y, 190, 42);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);

    pdf.text("Fecha de Emisión :", 12, y + 7);
    pdf.text(fechaEmision, 55, y + 7);

    pdf.text("Señor(es) :", 12, y + 14);
    pdf.text(clientData.name || "PÚBLICO GENERAL", 55, y + 14);

    pdf.text("DNI :", 12, y + 21);
    pdf.text(clientData.phone || "-", 55, y + 21);

    pdf.text("Dirección :", 12, y + 28);
    pdf.text(clientData.address || "RECOJO EN TIENDA", 55, y + 28);

    pdf.text("Tipo de Moneda :", 12, y + 35);
    pdf.text("SOLES", 55, y + 35);


    /* ============================================================
       TABLA DE PRODUCTOS SUNAT
    ============================================================ */

    y = 90;

    // ENCABEZADO TABLA
    pdf.rect(10, y, 190, 8);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(8);

    pdf.text("Cantidad", 13, y + 6);
    pdf.text("Unidad", 33, y + 6);
    pdf.text("Código", 55, y + 6);
    pdf.text("Descripción", 85, y + 6);
    pdf.text("Valor Unitario", 155, y + 6, { align: "right" });
    pdf.text("Importe", 195, y + 6, { align: "right" });

    y += 8;

    pdf.setFont("helvetica", "normal");

    cart.forEach(item => {
      const importeItem = item.price * item.quantity;

      pdf.rect(10, y, 190, 8);
      pdf.text(item.quantity.toFixed(2), 13, y + 5);
      pdf.text("UNID", 33, y + 5);
      pdf.text(item.code || "-", 55, y + 5);
      pdf.text(item.name.substring(0, 20), 85, y + 5);
      pdf.text(item.price.toFixed(2), 155, y + 5, { align: "right" });
      pdf.text(importeItem.toFixed(2), 195, y + 5, { align: "right" });

      y += 8;
    });

    /* ============================================================
       CUADROS TOTALES
    ============================================================ */

    y += 4;

    // SON
    pdf.rect(10, y, 120, 25);
    pdf.setFont("helvetica", "bold");
    pdf.text("SON:", 12, y + 8);

    pdf.setFont("helvetica", "normal");
    let letras = numeroALetras(importeTotal) + " SOLES";
    let txt = pdf.splitTextToSize(letras, 110);
    pdf.text(txt, 12, y + 14);

    // CUADRO TOTALES
    pdf.rect(130, y, 70, 35);
    let ty = y + 6;

    pdf.text("Op. Gravada :", 132, ty);
    pdf.text(`S/ ${valorVenta.toFixed(2)}`, 198, ty, { align: "right" });

    ty += 6;
    pdf.text("IGV (18%) :", 132, ty);
    pdf.text(`S/ ${igv.toFixed(2)}`, 198, ty, { align: "right" });

    ty += 6;
    pdf.text("Otros Tributos :", 132, ty);
    pdf.text("S/ 0.00", 198, ty, { align: "right" });

    ty += 6;
    pdf.setFont("helvetica", "bold");
    pdf.text("Importe Total :", 132, ty);
    pdf.text(`S/ ${importeTotal.toFixed(2)}`, 198, ty, { align: "right" });


    /* ============================================================
       PIE DE PÁGINA
    ============================================================ */

    let pieY = ty + 18;
    pdf.setFontSize(7);
    const pie =
      "Esta es una representación impresa de la boleta electrónica. " +
      "Puede verificarla utilizando su clave SOL en SUNAT.";

    pdf.text(pdf.splitTextToSize(pie, 180), 105, pieY, { align: "center" });


    // GUARDAR PDF
    const now = new Date();
    const pad = n => n.toString().padStart(2, '0');
    const filename = `Boleta_${numeroComprobante}_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}.pdf`;

    pdf.save(filename);
    return filename;

  } catch (error) {
    console.error("Error al generar PDF:", error);
    alert("Error: " + error.message);
    throw error;
  }
}


// Evento para generar PDF
document.getElementById('generatePDF')?.addEventListener('click', async () => {
  const finalMsg = '¿Deseas finalizar la compra? El carrito se vaciará y serás redirigido al inicio.';
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      title: 'Finalizar compra',
      text: finalMsg,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, finalizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#fe5611'
    }).then(async (result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Generando comprobante...',
          html: 'Por favor espera mientras preparamos tu boleta electrónica.',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading(),
        });
        try {
          const filename = await crearYGuardarPDF();
          Swal.close();
          Swal.fire({
            icon: 'success',
            title: 'Boleta Electrónica generada',
            text: `Se ha descargado ${filename}`,
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            allowOutsideClick: false
          });
          // Redirigir después de 2 segundos
          setTimeout(() => {
            completarCompra();
          }, 2000);
        } catch (error) {
          Swal.close();
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se pudo generar el PDF. Por favor, intenta nuevamente.',
            confirmButtonColor: '#fe5611'
          });
        }
      }
    });
  } else {
    if (confirm(finalMsg)) {
      try {
        const filename = await crearYGuardarPDF();
        alert(`Comprobante generado: ${filename}`);
        completarCompra();
      } catch (error) {
        alert('Error al generar el PDF');
      }
    }
  }
});

// Cargar imagen desde la ruta
function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo cargar la imagen.'));
    img.src = url;
  });
}
