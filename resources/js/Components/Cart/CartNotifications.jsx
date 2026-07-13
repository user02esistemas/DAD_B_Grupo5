import { useCart } from './CartContext';

const icons = {
    success: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
    ),
    error: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
    warning: (
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
    ),
};

const colors = {
    success: { bg: '#f0fdf4', border: '#bbf7d0', icon: '#16a34a', title: '#15803d' },
    error:   { bg: '#fef2f2', border: '#fecaca', icon: '#dc2626', title: '#b91c1c' },
    warning: { bg: '#fffbeb', border: '#fde68a', icon: '#d97706', title: '#b45309' },
};

export default function CartNotifications() {
    const { toasts } = useCart();

    return (
        <div className="fixed bottom-5 right-5 z-[1100] flex flex-col gap-3 pointer-events-none">
            {toasts.map(t => {
                const c = colors[t.type] ?? colors.success;
                return (
                    <div
                        key={t.id}
                        className="pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg border w-[300px] max-w-[90vw]"
                        style={{ background: c.bg, borderColor: c.border }}
                    >
                        <span style={{ color: c.icon }}>{icons[t.type]}</span>
                        <div className="min-w-0">
                            <p className="text-sm font-bold leading-tight mb-0.5" style={{ color: c.title }}>{t.title}</p>
                            <p className="text-xs leading-snug" style={{ color: '#475569' }}>{t.msg}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
