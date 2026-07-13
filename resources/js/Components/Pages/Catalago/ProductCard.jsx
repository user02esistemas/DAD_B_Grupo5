import { useState, useEffect } from 'react';
import { useCart } from '../../Cart/CartContext';

export default function ProductCard({ producto }) {
    const { addItem } = useCart();
    const estrellas = '★'.repeat(producto.estrellas || 5) + '☆'.repeat(5 - (producto.estrellas || 5));

    const [precio,   setPrecio]   = useState(null);
    const [stock,    setStock]    = useState(null);
    const [disabled, setDisabled] = useState(false);
    const [btnText,  setBtnText]  = useState('Agregar');

    useEffect(() => {
        fetch(`/api/producto/${producto.id}`)
            .then(r => r.ok ? r.json() : null)
            .then(data => {
                if (!data?.ok) return;

                setPrecio(parseFloat(data.precio).toFixed(2));

                if (data.estado === 'Inactivo') {
                    setStock('No disponible');
                    setDisabled(true);
                    setBtnText('No disponible');
                } else if (data.stock === 0) {
                    setStock('Agotado');
                    setDisabled(true);
                    setBtnText('Agotado');
                } else {
                    setStock(`${data.stock} unidades`);
                }
            })
            .catch(() => { /* deja "Cargando..." si falla la red */ });
    }, [producto.id]);

    const stockColor = disabled ? '#dc3545' : '#007ea7';

    return (
        <div
            className="w-[320px] h-[530px] flex flex-col items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.185)] rounded-[10px] relative z-[1]"
            data-id={producto.id}
        >
            {/* Imagen + rating + badge promo */}
            <div className="w-full flex items-center justify-center overflow-visible relative z-[10]">
                <img
                    src={producto.img}
                    alt={producto.nombre}
                    className="my-[25px] mb-[15px] cursor-pointer w-[60%] transition-transform duration-300 hover:scale-[1.2]"
                />

                {/* Rating */}
                <div className="absolute -top-[30px] -right-[8px] bg-white/95 px-[10px] py-[5px] rounded-[20px] shadow-[0_2px_8px_rgba(0,0,0,0.15)] z-[20]">
                    <span className="text-[14px] text-[#FFD700] tracking-[2px]">{estrellas}</span>
                </div>

                {/* Badge promo */}
                {producto.promo && (
                    <div className="absolute -top-7 -left-2.5 z-[50] flex items-center gap-1.5 overflow-hidden rounded-[40px] bg-gradient-to-br from-[#00a9d6] to-[#007ea7] px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.8px] text-white shadow-[0_4px_10px_rgba(0,169,214,0.35)]">
                        <span>PROMOCIÓN</span>
                    </div>
                )}
            </div>

            {/* Info */}
            <div className="text-center w-full px-[10px]">
                <h3 className="text-center text-[15px] text-[#414850] font-normal my-[15px]">
                    {producto.marca}
                </h3>
                <h2 className="text-center text-[18px] max-w-[80%] mx-auto my-[5px] mb-[15px] font-semibold">
                    {producto.nombre}
                </h2>

                <p className="text-[0.85rem] text-[#666] mt-2 mb-3">
                    <strong>Precio:</strong>{' '}
                    <span className="precio-producto text-[#007ea7] font-bold">
                        {precio !== null ? `S/ ${precio}` : 'Cargando...'}
                    </span>
                </p>
                <p className="text-[0.85rem] text-[#666] mt-2 mb-3">
                    <strong>Stock:</strong>{' '}
                    <span className="stock-cantidad font-bold" style={{ color: stockColor }}>
                        {stock !== null ? stock : 'Cargando...'}
                    </span>
                </p>
                <p className="text-[0.75rem] text-[#888] mt-1 mb-3 italic">
                    ⚠️ Máximo 3 unidades por persona
                </p>

                <button
                    className="w-[90%] bg-[#00a9d6] text-white py-[10px] text-center my-[1px] rounded-[5px] border-none text-[15px] cursor-pointer transition-colors hover:bg-[#007ea7]"
                    disabled={disabled}
                    style={disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                    onClick={() => addItem({ id: producto.id, name: producto.nombre, image: producto.img })}
                >
                    {btnText}
                </button>
            </div>
        </div>
    );
}
