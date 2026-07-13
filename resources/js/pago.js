

/*///////////////////////////////////////////////////////////////////////*/
/*/////////////// FUNCIÓN PARA MOSTRAR NOTIFICACIONES BONITAS ///////////*/
/*///////////////////////////////////////////////////////////////////////*/
function showToast(message, type = 'warning') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    // Crear el elemento de notificación
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // Definir iconos según el tipo
    const icons = {
        warning: '⚠️',
        error: '❌',
        success: '✅',
        info: 'ℹ️'
    };

    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.warning}</span>
        <span class="toast-message">${message}</span>
    `;

    // Agregar al contenedor
    container.appendChild(toast);

    // Remover después de 4 segundos con animación
    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => {
            if (toast.parentElement) {
                toast.parentElement.removeChild(toast);
            }
        }, 300);
    }, 4000);
}

/*///////////////////////////////////////////////////////////////////////*/
/*///////////////Evitar seleccion Multiple de metodos de pago////////////*/
/*///////////////////////////////////////////////////////////////////////*/
function togglePaymentMethod(checkbox, method) {
    const methods = ['yape', 'plin', 'card'];
    methods.forEach(m => {
        if (m !== method) {
            document.getElementById(m).checked = false;
            document.getElementById(m + 'QRCode').style.display = 'none';
            document.getElementById(m + 'Form').style.display = 'none';
        }
    });

    if (checkbox.checked) {
        if (method === 'yape') {
            document.getElementById('yapeQRCode').style.display = 'block';
        } else if (method === 'plin') {
            document.getElementById('plinQRCode').style.display = 'block';
        } else if (method === 'card') {
            document.getElementById('cardForm').style.display = 'block';
        }
    }
}

/*///////////////////////////////////////////////////////////////////////*/
/*///////////////Mostrar Carrito al cargar la página/////////////////////*/
/*///////////////////////////////////////////////////////////////////////*/

// Recupera los datos del carrito desde el almacenamiento local o inicializa un carrito vacío
const cart = JSON.parse(localStorage.getItem('cart')) || [];
// Referencia al contenedor donde se mostrarán los elementos del carrito
const cartDetails = document.getElementById('cartDetails');
// Referencia al elemento donde se mostrará el precio total
const totalPriceElement = document.getElementById('totalPrice');
let totalPrice = 0; // Variable para almacenar el precio total del carrito

// Función para actualizar la visualización del carrito
function updateCartDisplay() {
    // Limpia el contenido del contenedor de detalles del carrito
    cartDetails.innerHTML = '';
    totalPrice = 0; // Reinicia el total del precio

    // Itera sobre cada ítem en el carrito y lo agrega a la vista
    cart.forEach((item, index) => {
        // Calcula el total acumulado sumando el precio de cada ítem multiplicado por su cantidad
        totalPrice += item.price * item.quantity;

        // Crea un div para mostrar cada ítem del carrito
        const itemDiv = document.createElement('div');
        itemDiv.classList.add('cart-item');
        itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details">
                <h3>${item.name}</h3>
                <p>
                    <span class="label">Precio:</span> 
                    <span class="value">S/${item.price.toFixed(2)}</span>
                </p>
            </div>

            <div class="cart-item-controls">
                <div class="quantity-label">
                    <span class="label">Cantidad</span>
                </div>
                <div class="quantity-controls">
                    <!-- Botón para disminuir la cantidad de un ítem -->
                    <button onclick="decreaseQuantity(${index})">-</button>
                    <!-- Muestra la cantidad actual del ítem -->
                    <span class="value">${item.quantity}</span>
                    <!-- Botón para aumentar la cantidad de un ítem -->
                    <button onclick="increaseQuantity(${index})">+</button>
                </div>
                <!-- Botón para eliminar el ítem del carrito -->
                <button onclick="removeItem(${index})">Eliminar</button>
            </div>
        `;

        // Agrega el ítem creado al contenedor de detalles del carrito
        cartDetails.appendChild(itemDiv);
    });

    // Actualiza el elemento que muestra el total a pagar
    totalPriceElement.innerHTML = `<span class="total-label">Total a pagar:</span> <span class="total-value">S/${totalPrice.toFixed(2)}</span>`;

    // Guarda el carrito actualizado en el almacenamiento local
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Función para disminuir la cantidad de un ítem en el carrito
function decreaseQuantity(index) {
    // Verifica si la cantidad es mayor a 1 para disminuirla o elimina el ítem si es 1
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        removeItem(index);
    }
    // Actualiza la visualización después de cambiar la cantidad
    updateCartDisplay();
}

// Función para aumentar la cantidad de un ítem en el carrito
function increaseQuantity(index) {
    cart[index].quantity++;
    // Actualiza la visualización después de cambiar la cantidad
    updateCartDisplay();
}

// Función para eliminar un ítem del carrito
function removeItem(index) {
    // Elimina el ítem del carrito por su índice
    cart.splice(index, 1);
    // Actualiza la visualización después de eliminar el ítem
    updateCartDisplay();
}

updateCartDisplay();



/*///////////////////////////////////////////////////////////////////////////////////////////*/
/*//////////////////////////////Formularios/////////////////////////////////////////////////*/
/*/////////////////////////////////////////////////////////////////////////////////////////*/

// Variables de pasos — las asignamos cuando el DOM esté listo
let step1, step2, step3;

// Inicializar navegación y cargar datos guardados cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    try {
        step1 = document.getElementById('step1');
        step2 = document.getElementById('step2');
        step3 = document.getElementById('step3');

        // Cargar datos guardados en el formulario de cliente si existen
        const savedData = JSON.parse(localStorage.getItem('clientData')) || null;
        if (savedData) {
            document.getElementById('name').value = savedData.name || '';
            document.getElementById('email').value = savedData.email || '';
            document.getElementById('phone').value = savedData.phone || '';
        }

        // Botones de navegación — proteger por si no existen
        const next1 = document.getElementById('next1');
        const prev2 = document.getElementById('prev2');
        const next2 = document.getElementById('next2');
        const prev3 = document.getElementById('prev3');

        if (next1) {
            next1.addEventListener('click', () => {
                const form = document.getElementById('clientForm');
                if (form && form.checkValidity()) {
                    const name = document.getElementById('name').value.trim();
                    const email = document.getElementById('email').value.trim();
                    const phone = document.getElementById('phone').value.trim();

                    localStorage.setItem('clientData', JSON.stringify({ name, email, phone }));
                    if (step1) step1.style.display = 'none';
                    if (step2) step2.style.display = 'block';
                } else if (form) {
                    form.reportValidity();
                }
            });
        }

        if (prev2) {
            prev2.addEventListener('click', () => {
                if (step2) step2.style.display = 'none';
                if (step1) step1.style.display = 'block';
            });
        }

        if (next2) {
            next2.addEventListener('click', () => {
                // Verificar que haya un método de pago seleccionado
                const paymentMethod = document.querySelector('.method.active');

                if (!paymentMethod) {
                    showToast('Por favor, selecciona un método de pago antes de continuar.', 'warning');
                    return;
                }

                // Validar que se haya ingresado el código/número según el método
                if (paymentMethod.id === 'yape') {
                    const codigoYape = document.getElementById('codigoYape');
                    if (!codigoYape || !codigoYape.value || codigoYape.value.length !== 6) {
                        showToast('Por favor, ingresa el código de aprobación Yape (6 dígitos).', 'warning');
                        return;
                    }
                } else if (paymentMethod.id === 'plin') {
                    const codigoPlin = document.getElementById('codigoPlin');
                    if (!codigoPlin || !codigoPlin.value || codigoPlin.value.length < 8 || codigoPlin.value.length > 12) {
                        showToast('Por favor, ingresa el número de operación Plin (8 a 12 dígitos).', 'warning');
                        return;
                    }
                } else if (paymentMethod.id === 'tarjeta') {
                    const cardNumber = document.querySelector('.card-number');
                    const expiryDate = document.querySelector('.expiry-date');
                    const cvv = document.querySelector('.cvv');

                    if (!cardNumber || !cardNumber.value || cardNumber.value.replace(/\s/g, '').length < 13) {
                        showToast('Por favor, ingresa un número de tarjeta válido.', 'warning');
                        return;
                    }
                    if (!expiryDate || !expiryDate.value) {
                        showToast('Por favor, ingresa la fecha de vencimiento de la tarjeta.', 'warning');
                        return;
                    }
                    if (!cvv || !cvv.value || cvv.value.length !== 3) {
                        showToast('Por favor, ingresa el CVV de la tarjeta (3 dígitos).', 'warning');
                        return;
                    }
                }

                // Si todo está bien, avanzar al siguiente paso
                if (step2) step2.style.display = 'none';
                if (step3) step3.style.display = 'block';
            });
        }

        if (prev3) {
            prev3.addEventListener('click', () => {
                if (step3) step3.style.display = 'none';
                if (step2) step2.style.display = 'block';
            });
        }

    } catch (err) {
        console.error('Error inicializando la navegación de pasos:', err);
    }
});




/*///////////////////////////////////////////////////////////////////////*/
/*/////////////// DETECTAR TIPO DE TARJETA //////////////////////////////*/
/*///////////////////////////////////////////////////////////////////////*/

function detectarTarjeta(numero) {
    numero = numero.replace(/\s/g, "");

    // VISA: Comienza con 4
    if (/^4/.test(numero)) return "VISA";

    // Mastercard: Comienza con 51-55 o 2221-2720
    if (/^(5[1-5]|2[2-7])/.test(numero)) {
        // Verificación más específica para el rango 2221-2720
        if (/^2/.test(numero)) {
            const firstFour = parseInt(numero.substring(0, 4));
            if (firstFour >= 2221 && firstFour <= 2720) {
                return "Mastercard";
            }
        } else {
            // Si empieza con 51-55, es Mastercard (incluye 5255)
            return "Mastercard";
        }
    }

    // AMEX: Comienza con 34 o 37
    if (/^3[47]/.test(numero)) return "AMEX";

    // Diners: Comienza con 36 o 300-305
    if (/^(36|30[0-5])/.test(numero)) return "Diners";

    return "DESCONOCIDA";
}

/*///////////////////////////////////////////////////////////////////////*/
/*/////////////// FORMATEAR TARJETA Y DETECTAR TIPO /////////////////////*/
/*///////////////////////////////////////////////////////////////////////*/

document.addEventListener('input', function (e) {
    if (e.target.classList.contains('card-number')) {

        let value = e.target.value.replace(/\D/g, "");
        if (value.length > 19) value = value.slice(0, 19);

        // Agrupar cada 4 números
        e.target.value = value.replace(/(.{4})/g, "$1 ").trim();

        // Detectar tipo de tarjeta
        let tipo = detectarTarjeta(value);
        console.log("Tarjeta detectada:", tipo);

        // Mostrar en HTML si deseas
        let lbl = document.getElementById("tipoTarjetaLabel");
        if (lbl) lbl.innerText = tipo;
    }
});

/*////////////////////////////////////////////////////////////////////////////////////////*/
/*//////////////////////////pPARA SELECIONAR LOS METODOS DE PAGO//////////////////////////*/
/*////////////////////////////////////////////////////////////////////////////////////////*/
// Registramos handlers cuando el DOM esté listo para evitar problemas si el script se carga antes
document.addEventListener('DOMContentLoaded', () => {
    try {
        const methods = Array.from(document.querySelectorAll('.method'));
        const paymentDetails = document.getElementById('paymentDetails');

        if (!paymentDetails) {
            console.warn('Elemento #paymentDetails no encontrado.');
            return;
        }

        methods.forEach(method => {
            method.addEventListener('click', () => {
                methods.forEach(m => m.classList.remove('active'));
                method.classList.add('active');

                console.log('Método de pago seleccionado:', method.id);
                if (method.id === 'yape') {
                    paymentDetails.innerHTML = `
                        <div class="codigo-aprobacion">
                            <label for="codigoYape">Código de aprobación Yape:</label>
                            <input type="text" id="codigoYape" class="codigo-input" placeholder="Ingresa 6 dígitos" maxlength="6" pattern="[0-9]{6}" title="Debe ser exactamente 6 números" required />
                        </div>
                    `;

                    // Agregar validación para solo números
                    setTimeout(() => {
                        const input = document.getElementById('codigoYape');
                        if (input) {
                            input.addEventListener('input', (e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                            });
                        }
                    }, 100);
                } else if (method.id === 'plin') {
                    paymentDetails.innerHTML = `
                        <div class="codigo-aprobacion">
                            <label for="codigoPlin">Número de operación Plin:</label>
                            <input type="text" id="codigoPlin" class="codigo-input" placeholder="Ingresa 8 a 12 dígitos" maxlength="12" pattern="[0-9]{8,12}" title="Debe tener entre 8 y 12 números" required />
                        </div>
                    `;

                    // Agregar validación para solo números
                    setTimeout(() => {
                        const input = document.getElementById('codigoPlin');
                        if (input) {
                            input.addEventListener('input', (e) => {
                                e.target.value = e.target.value.replace(/[^0-9]/g, '');
                            });
                        }
                    }, 100);
                } else {
                    paymentDetails.innerHTML = `
                        <p>Introduce los datos de tu tarjeta:</p>
                        <div class="card-info">
                            <input type="text" id="cardNumber" class="card-number" 
                                placeholder="Número de tarjeta"
                                maxlength="23"
                                title="Introduce un número de tarjeta válido (13 a 19 dígitos)" required />
                            <span id="tipoTarjetaLabel" style="display: block; margin-top: 5px; font-weight: 600; color: #0D97E1;"></span>
                        </div>
                        <div class="card-details">
                            <input type="date" class="expiry-date" placeholder="Fecha de vencimiento" required />
                            <input type="text" class="cvv" placeholder="CVV" 
                                   pattern="\\d{3}" maxlength="3" 
                                   title="Introduce un CVV de 3 dígitos" required />
                        </div>
                    `;
                }
            });
        });

        // Selección por defecto
        const defaultMethod = document.getElementById('yape');
        if (defaultMethod) {
            defaultMethod.classList.add('active');
            defaultMethod.click();
        }

    } catch (err) {
        console.error('Error al inicializar métodos de pago:', err);
    }
});




/*////////////////////////////////////////////////////////////////////////////////////////*/
/*//////////////////////////PARA SELECIONAR TIPO DE ENTREGA///////////////////////////////*/
/*////////////////////////////////////////////////////////////////////////////////////////*/

// Seleccionamos las opciones de tipo de entrega
const options = document.querySelectorAll('.option');
options.forEach(option => {
    option.onclick = () => {
        // Quitamos la clase 'active' de todas las opciones
        options.forEach(o => o.classList.remove('active'));
        // Agregamos la clase 'active' a la opción seleccionada
        option.classList.add('active');

        // Mostramos los detalles de entrega correspondientes
        const deliveryDetails = document.getElementById('deliveryDetails');
        if (option.id === 'delivery') {
            deliveryDetails.innerHTML = '<p>Introduce tu dirección:</p><input type="text" placeholder="Dirección completa" />';
        } else {
            deliveryDetails.innerHTML = '<p>La dirección de la tienda es: Calle Cuglievan #884.</p>';
        }
    };
});

// Establecemos que la opción de 'delivery' sea la activa por defecto al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const defaultOption = document.getElementById('delivery');
    defaultOption.classList.add('active');

    const deliveryDetails = document.getElementById('deliveryDetails');
    deliveryDetails.innerHTML = '<p>Introduce tu dirección:</p><input type="text" placeholder="Dirección completa" />';
});


/*////////////////////////////////////////////////////////////////////////////////////////*/
/*/PARA ENVIAR LOS DATOS DEL CARRITO Y DATOS DE USUARIO A LA SIGUIENTE PAGINA DE RESUMEN//*/
/*////////////////////////////////////////////////////////////////////////////////////////*/

document.getElementById('submit').onclick = async () => {
    const clientData = JSON.parse(localStorage.getItem('clientData'));
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const paymentMethod = document.querySelector('.method.active')?.id || '';
    const deliveryType = document.querySelector('.option.active')?.id || '';
    const address = deliveryType === 'delivery' ?
        document.querySelector('#deliveryDetails input')?.value :
        '';

    if (!paymentMethod || !deliveryType) {
        showToast('Por favor, selecciona un método de pago y tipo de entrega.', 'warning');
        return;
    }

    if (deliveryType === 'delivery' && !address) {
        showToast('Por favor, ingresa una dirección de entrega.', 'warning');
        return;
    }

    if (cart.length === 0) {
        showToast('El carrito está vacío.', 'error');
        return;
    }

    // Preparar datos para enviar al servidor
    const datosEnvio = {
        nombre: clientData.name,
        email: clientData.email,
        telefono: clientData.phone,
        metodoPago: paymentMethod,
        tipoEntrega: deliveryType,
        direccion: address || null,
        productos: cart
    };

    try {
        // Mostrar indicador de carga
        const submitBtn = document.getElementById('submit');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Procesando...';

        // Enviar datos al servidor
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '';
        const response = await fetch('/pago/procesar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify(datosEnvio)
        });

        const resultado = await response.json();

        if (resultado.ok) {
            // Guardar código de pedido y productos para mostrar en resumen
            localStorage.setItem('finalData', JSON.stringify({
                ...clientData,
                paymentMethod,
                deliveryType,
                address,
                codigoPedido: resultado.codigoPedido,
                pedidoId: resultado.pedidoId,
                comprobante: resultado.comprobante || null,
                productos: cart // Guardar productos para mostrar en resumen
            }));

            // Limpiar carrito después de pedido exitoso
            localStorage.removeItem('cart');

            // Redirigir al resumen
            window.location.href = '/resumen';
        } else {
            showToast('Error al procesar el pedido: ' + (resultado.error || 'Intenta de nuevo'), 'error');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Aceptar';
        }

    } catch (error) {
        console.error('Error:', error);
        showToast('Error de conexión. Por favor, intenta de nuevo.', 'error');
        const submitBtn = document.getElementById('submit');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Aceptar';
    }
};
