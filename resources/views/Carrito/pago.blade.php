<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Pago – Comenares</title>
    <link rel="icon" href="{{ asset('img/icono.png') }}" type="image/x-icon">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <link rel="stylesheet" href="{{ asset('css/menu-footer.css') }}">
    <link rel="stylesheet" href="{{ asset('css/pago.css') }}">
    <link rel="stylesheet" href="{{ asset('css/carrito.css') }}">
    <link rel="stylesheet" href="{{ asset('css/pago_responsive.css') }}">
</head>
<body>

    <div id="toast-container"></div>

    <section class="productos-total">
        <div class="productos-t-ctn">

            <div class="cart-summary">
                <h2>Resumen de tu Carrito</h2>
                <div id="cartDetails"></div>
                <div class="total-price" id="totalPrice"></div>
            </div>

            <div class="form-container">
                <div class="form-container-ctn">

                    {{-- PASO 1: Datos del Cliente --}}
                    <div class="formu" id="step1">
                        <div class="formu-title">
                            <img src="{{ asset('img/user.svg') }}" alt="">
                            <h2>Datos del Cliente</h2>
                        </div>
                        <form id="clientForm">
                            <label for="name">Nombre:</label>
                            <input type="text" id="name" required>
                            <label for="email">Correo:</label>
                            <input type="email" id="email" required>
                            <label for="phone">Teléfono:</label>
                            <input type="tel" id="phone" required maxlength="9"
                                   pattern="[0-9]{9}" title="El número debe tener exactamente 9 dígitos">
                            <div class="buttons">
                                <button type="button" id="next1">Siguiente</button>
                            </div>
                        </form>
                    </div>

                    {{-- PASO 2: Método de Pago --}}
                    <div class="formu" id="step2" style="display:none;">
                        <div class="formu-title">
                            <img src="{{ asset('img/payment.svg') }}" alt="">
                            <h2>Método de pago</h2>
                        </div>
                        <div class="payment-methods">
                            <div class="method" id="yape">
                                <img src="https://images.seeklogo.com/logo-png/39/2/yape-app-logo-png_seeklogo-399697.png" class="icon-pago">
                                <h2>Yape</h2>
                            </div>
                            <div class="method" id="plin">
                                <img src="https://www.bbva.pe/content/dam/public-web/peru/images/promo-sliders/promo-plin.png" class="icon-pago">
                                <h2>Plin</h2>
                            </div>
                            <div class="method" id="tarjeta">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/1200px-Visa_Inc._logo.svg.png" class="icon-pago">
                                <h2>Tarjeta</h2>
                            </div>
                        </div>
                        <div id="paymentDetails"></div>
                        <div class="buttons">
                            <button type="button" id="prev2">Atrás</button>
                            <button type="button" id="next2">Siguiente</button>
                        </div>
                    </div>

                    {{-- PASO 3: Tipo de Entrega --}}
                    <div class="formu" id="step3" style="display:none;">
                        <div class="formu-title">
                            <img src="{{ asset('img/envio.svg') }}" alt="">
                            <h2>Tipo de Entrega</h2>
                        </div>
                        <div class="delivery-options">
                            <div class="option" id="delivery">
                                <img src="{{ asset('img/envios.svg') }}" alt="">
                                <h2>Delivery</h2>
                            </div>
                            <div class="option" id="pickup">
                                <img src="{{ asset('img/store.svg') }}" alt="">
                                <h2>Recojo en tienda</h2>
                            </div>
                        </div>
                        <div id="deliveryDetails"></div>
                        <div class="buttons">
                            <button type="button" id="prev3">Atrás</button>
                            <button type="button" id="submit">Aceptar</button>
                        </div>
                    </div>

                </div>
            </div>

        </div>
    </section>

    <script src="{{ asset('js/pago.js') }}?v={{ time() }}"></script>
</body>
</html>
