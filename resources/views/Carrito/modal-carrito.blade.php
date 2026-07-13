<!-- Modal del Carrito -->
<div id="cartModal" class="cart-modal">
    <div class="cart-overlay"></div>

    <div class="cart-modal-content">
        <div class="cart-header">
            <div class="cart-header-title">
                <i class="bi bi-bag-check-fill"></i>
                <span>Mi Carrito</span>
            </div>
            <button class="close-modal" onclick="toggleModal()">
                <i class="bi bi-x-lg"></i>
            </button>
        </div>
        <div class="cart-body">
            <div id="cartItems">
                <!-- Aquí se mostrarán los productos -->
            </div>
        </div>
        <div class="cart-footer">
            <div class="cart-summary">
                <div class="summary-row">
                    <span>Subtotal</span>
                    <span id="subtotalPrice">S/0.00</span>
                </div>
                <div class="summary-row total">
                    <span>Total</span>
                    <span id="totalPrice">S/0.00</span>
                </div>
            </div>
            <div class="cart-buttons">
                <button class="btn-continue" onclick="toggleModal()">
                    <i class="bi bi-arrow-left"></i> Seguir Comprando
                </button>
                <button class="btn-checkout" onclick="checkout()">
                    <i class="bi bi-credit-card"></i> Ir a Pagar
                </button>
            </div>
        </div>
    </div>
</div>
