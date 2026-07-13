import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

const LIMIT = 3;

export function CartProvider({ children }) {
    const [items, setItems] = useState(() =>
        JSON.parse(localStorage.getItem('cart')) || []
    );
    const [open,   setOpen]   = useState(false);
    const [toasts, setToasts] = useState([]);

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(items));
    }, [items]);

    const toast = useCallback((type, title, msg) => {
        const id = Date.now() + Math.random();
        setToasts(t => [...t, { id, type, title, msg }]);
        setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
    }, []);

    const addItem = useCallback(async ({ id, name, image }) => {
        const strId = String(id);
        try {
            const res  = await fetch(`/api/producto/${strId}`);
            const data = await res.json();

            if (!data.ok)               { toast('error',   'Error',           'No se pudo verificar el producto'); return; }
            if (data.estado==='Inactivo'){ toast('error',   'No disponible',   'Este producto no está disponible'); return; }
            if (data.stock <= 0)         { toast('error',   'Agotado',         'Este producto está agotado');       return; }

            const existing = items.find(x => x.id === strId);
            const qty      = existing?.quantity ?? 0;

            if (qty >= LIMIT)      { toast('warning', 'Límite alcanzado', `Máximo ${LIMIT} unidades por producto`);           return; }
            if (qty >= data.stock) { toast('warning', 'Sin stock',        `Solo hay ${data.stock} unidades disponibles`);    return; }

            const price = parseFloat(data.precio);
            setItems(prev => {
                const idx = prev.findIndex(x => x.id === strId);
                if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1, maxStock: data.stock };
                    return copy;
                }
                return [...prev, { id: strId, name, price, image, quantity: 1, maxStock: data.stock }];
            });
            toast('success', '¡Agregado!', `${name} se añadió al carrito`);
            setOpen(true);
        } catch {
            toast('error', 'Error de conexión', 'No se pudo conectar con el servidor');
        }
    }, [items, toast]);

    const changeQty = useCallback((id, delta) => {
        setItems(prev => {
            const idx = prev.findIndex(x => x.id === id);
            if (idx < 0) return prev;
            const item   = prev[idx];
            const newQty = item.quantity + delta;
            if (newQty <= 0) return prev.filter(x => x.id !== id);
            if (delta > 0 && newQty > LIMIT)                  { toast('warning', 'Límite', `Máximo ${LIMIT} unidades`); return prev; }
            if (delta > 0 && newQty > (item.maxStock || 999)) { toast('warning', 'Sin stock', 'Stock máximo alcanzado');  return prev; }
            const copy = [...prev];
            copy[idx]  = { ...copy[idx], quantity: newQty };
            return copy;
        });
    }, [toast]);

    const removeItem = useCallback((id) => {
        setItems(prev => prev.filter(x => x.id !== id));
    }, []);

    const total = items.reduce((s, x) => s + x.price * x.quantity, 0);
    const count = items.reduce((s, x) => s + x.quantity, 0);

    return (
        <CartContext.Provider value={{ items, open, setOpen, addItem, changeQty, removeItem, total, count, toasts }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
