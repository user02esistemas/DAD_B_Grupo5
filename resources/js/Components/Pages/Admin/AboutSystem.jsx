import AdminLayout from '../../Layout/AdminLayout';

const modules = [
    { icon: 'bi-receipt', title: 'Facturación electrónica', text: 'Ventas con comprobantes, descargas e integración preparada para SUNAT.' },
    { icon: 'bi-box-seam', title: 'Inventario', text: 'Gestión de categorías, productos, estados y control del catálogo comercial.' },
    { icon: 'bi-wallet2', title: 'Caja', text: 'Apertura, cierre y seguimiento de movimientos para el control diario.' },
    { icon: 'bi-graph-up-arrow', title: 'Reportes', text: 'Información operativa para ventas, compras, inventario y finanzas.' },
];

const details = [
    ['Nombre del sistema', 'Sistema MeggaMusic'],
    ['Versión', '1.0'],
    ['Lanzamiento', 'Enero 2025'],
    ['Tipo', 'Sistema de gestión comercial'],
    ['Soporte técnico', 'soporte@meggamusic.com'],
    ['Desarrollado por', 'Instrumentos Musicales MeggaMusic'],
];

export default function AboutSystem() {
    return (
        <AdminLayout title="Información del Sistema" icon="bi bi-info-circle-fill">
            <div className="max-w-6xl mx-auto space-y-6">
                <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-7 py-6 border-b border-slate-100 bg-gradient-to-r from-orange-50 to-white">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-[#fe5611] flex items-center justify-center">
                                <i className="bi bi-cpu-fill text-2xl" />
                            </div>
                            <div>
                                <h3 className="m-0 text-2xl font-black text-slate-900">Sistema MeggaMusic</h3>
                                <p className="m-0 mt-1 text-slate-500">Gestión comercial para ventas, compras, inventario, caja y control administrativo.</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                        {details.map(([label, value]) => (
                            <div key={label} className="px-7 py-4 border-b border-slate-100 md:odd:border-r md:border-r-slate-100">
                                <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">{label}</span>
                                <strong className="block mt-1 text-slate-800">{value}</strong>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {modules.map((item) => (
                        <article key={item.title} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                            <div className="w-11 h-11 rounded-xl bg-slate-100 text-[#fe5611] flex items-center justify-center mb-4">
                                <i className={`bi ${item.icon} text-xl`} />
                            </div>
                            <h4 className="m-0 text-base font-bold text-slate-900">{item.title}</h4>
                            <p className="m-0 mt-2 text-sm leading-6 text-slate-500">{item.text}</p>
                        </article>
                    ))}
                </section>

                <section className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm">
                    <h3 className="m-0 text-xl font-black text-slate-900 flex items-center gap-3">
                        <i className="bi bi-person-fill text-[#fe5611]" />
                        Integrante del proyecto
                    </h3>
                    <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-xl bg-slate-50 border border-slate-100 p-5">
                            <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">Nombre completo</span>
                            <strong className="block mt-1 text-slate-800">Luis Geordy Tantalean Chinchay</strong>
                        </div>
                        <div className="rounded-xl bg-slate-50 border border-slate-100 p-5">
                            <span className="block text-xs uppercase tracking-widest font-bold text-slate-400">Rol</span>
                            <strong className="block mt-1 text-slate-800">Desarrollador del sistema</strong>
                        </div>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
