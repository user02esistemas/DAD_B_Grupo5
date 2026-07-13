import { useCart } from './CartContext';

export default function CartModal() {
    const { items, open, setOpen, changeQty, removeItem, total, count } = useCart();

    return (
        <>
            {/* Overlay */}
            <div
                onClick={() => setOpen(false)}
                className={`fixed inset-x-0 bottom-0 top-[68px] md:top-[99px] bg-black/50 backdrop-blur-sm z-[998] transition-opacity duration-300
                    ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
            />

            {/* Drawer */}
            <div className={`fixed right-0 top-[68px] md:top-[99px] h-[calc(100vh-68px)] md:h-[calc(100vh-99px)] w-full max-w-[420px] bg-white shadow-2xl flex flex-col z-[999]
                transform transition-transform duration-300 ease-in-out
                ${open ? 'translate-x-0' : 'translate-x-full'}`}
            >
                {/* ── Header ── */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#e0f4f9' }}>
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="#007ea7" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 11H4L5 9z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-800 text-lg leading-tight">Mi Carrito</h2>
                            <p className="text-xs text-slate-400">{count} {count === 1 ? 'producto' : 'productos'}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setOpen(false)}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* ── Body ── */}
                <div className="flex-1 overflow-y-auto">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-400 px-6">
                            <svg className="w-20 h-20 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 11H4L5 9z" />
                            </svg>
                            <p className="font-semibold text-base text-slate-500">Tu carrito está vacío</p>
                            <p className="text-sm text-center text-slate-400">Agrega productos desde el catálogo para comenzar tu compra.</p>
                            <button
                                onClick={() => setOpen(false)}
                                className="mt-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                                style={{ background: 'linear-gradient(135deg,#007ea7,#00a9d6)' }}
                            >
                                Ver catálogo
                            </button>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-50">
                            {items.map(item => (
                                <div key={item.id} className="flex gap-4 p-4 hover:bg-slate-50/60 transition-colors">
                                    {/* Imagen */}
                                    <div className="w-20 h-20 rounded-xl bg-slate-50 flex-shrink-0 flex items-center justify-center overflow-hidden border border-slate-100">
                                        <img src={item.image} alt={item.name} className="w-full h-full object-contain p-1" />
                                    </div>
                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-800 leading-snug line-clamp-2 mb-1">{item.name}</p>
                                        <p className="text-base font-bold mb-2" style={{ color: '#007ea7' }}>
                                            S/ {(item.price * item.quantity).toFixed(2)}
                                        </p>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => changeQty(item.id, -1)}
                                                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-base hover:border-[#007ea7] hover:text-[#007ea7] transition-colors leading-none"
                                            >−</button>
                                            <span className="w-6 text-center text-sm font-bold text-slate-800">{item.quantity}</span>
                                            <button
                                                onClick={() => changeQty(item.id, 1)}
                                                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-base hover:border-[#007ea7] hover:text-[#007ea7] transition-colors leading-none"
                                            >+</button>
                                            <button
                                                onClick={() => removeItem(item.id)}
                                                className="ml-auto w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-400 hover:bg-red-50 transition-colors"
                                                title="Eliminar"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                        <p className="text-xs text-slate-400 mt-1">S/ {item.price.toFixed(2)} c/u</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                {items.length > 0 && (
                    <div className="border-t border-slate-100 p-5 bg-white">
                        <div className="flex items-center justify-between mb-1 text-sm text-slate-500">
                            <span>Subtotal ({count} {count === 1 ? 'producto' : 'productos'})</span>
                            <span className="font-semibold text-slate-700">S/ {total.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between mb-5">
                            <span className="font-bold text-slate-800">Total</span>
                            <span className="text-2xl font-bold" style={{ color: '#007ea7' }}>S/ {total.toFixed(2)}</span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setOpen(false)}
                                className="flex-1 py-3 px-3 rounded-xl border-2 border-slate-200 text-slate-600 text-sm font-semibold hover:border-slate-300 hover:bg-slate-50 transition-all"
                            >
                                ← Seguir
                            </button>
                            <button
                                onClick={() => { window.location.href = '/pago'; }}
                                className="flex-1 py-3 px-3 rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-all shadow-md"
                                style={{ background: 'linear-gradient(135deg,#007ea7,#00a9d6)' }}
                            >
                                Ir a Pagar →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
