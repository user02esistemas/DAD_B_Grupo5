export default function ComplaintsBook() {
    return (
        <div className="font-poppins">
            <section className="mt-[68px] bg-[#f4fbff] py-16 md:mt-[93px]">
                <div className="mx-auto max-w-[86%]">
                    <div className="mb-10 text-center">
                        <span className="inline-flex rounded-full bg-white px-5 py-2 text-sm font-bold uppercase tracking-[1px] text-[#007ea7] shadow-[0_8px_22px_rgba(0,126,167,0.10)]">
                            Atención al cliente
                        </span>
                        <h1 className="mx-auto mt-5 max-w-[760px] text-[2.6rem] font-extrabold leading-tight text-[#10293b] max-md:text-[2rem]">
                            Libro de Reclamaciones
                        </h1>
                        <p className="mx-auto mt-3 max-w-[760px] text-[1.05rem] leading-8 text-[#435466]">
                            Registra tu reclamo o queja para que podamos
                            atenderte de manera clara y oportuna.
                        </p>
                    </div>

                    <div className="grid grid-cols-[0.82fr_1.18fr] gap-8 max-lg:grid-cols-1">
                        <aside className="rounded-lg border border-[#c7edf8] bg-white p-8 shadow-[0_14px_34px_rgba(0,75,115,0.10)]">
                            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#00a9d6] shadow-[0_10px_24px_rgba(0,169,214,0.24)]">
                                <img
                                    src="/img/libro.svg"
                                    alt=""
                                    className="h-12 w-12 object-contain"
                                />
                            </div>
                            <h2 className="text-[1.7rem] font-bold text-[#10293b]">
                                Megga Music Chiclayo
                            </h2>
                            <div className="mt-6 space-y-4 text-[#435466]">
                                <p className="m-0 flex gap-3">
                                    <i className="bi bi-geo-alt-fill mt-1 text-[#007ea7]" />
                                    <span>
                                        Av. Juan Cuglivan #884, Chiclayo - Perú
                                    </span>
                                </p>
                                <p className="m-0 flex gap-3">
                                    <i className="bi bi-telephone-fill mt-1 text-[#007ea7]" />
                                    <span>967 271 498</span>
                                </p>
                                <p className="m-0 flex gap-3">
                                    <i className="bi bi-clock-fill mt-1 text-[#007ea7]" />
                                    <span>Lunes a sábado de 10am a 8pm</span>
                                </p>
                            </div>
                        </aside>

                        <form className="rounded-lg border border-[#c7edf8] bg-white p-8 shadow-[0_14px_34px_rgba(0,75,115,0.10)] max-md:p-5">
                            <div className="grid grid-cols-2 gap-5 max-md:grid-cols-1">
                                {[
                                    ["Nombre completo", "text"],
                                    ["DNI / CE", "text"],
                                    ["Teléfono", "tel"],
                                    ["Correo electrónico", "email"],
                                ].map(([label, type]) => (
                                    <label key={label} className="block">
                                        <span className="mb-2 block text-sm font-semibold text-[#10293b]">
                                            {label}
                                        </span>
                                        <input
                                            type={type}
                                            className="h-12 w-full rounded-lg border border-[#cdebf5] px-4 text-[#263746] outline-none transition-colors focus:border-[#00a9d6]"
                                        />
                                    </label>
                                ))}
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-5 max-md:grid-cols-1">
                                <label className="block">
                                    <span className="mb-2 block text-sm font-semibold text-[#10293b]">
                                        Tipo
                                    </span>
                                    <select className="h-12 w-full rounded-lg border border-[#cdebf5] px-4 text-[#263746] outline-none transition-colors focus:border-[#00a9d6]">
                                        <option>Reclamo</option>
                                        <option>Queja</option>
                                    </select>
                                </label>
                                <label className="block">
                                    <span className="mb-2 block text-sm font-semibold text-[#10293b]">
                                        Producto o servicio
                                    </span>
                                    <input className="h-12 w-full rounded-lg border border-[#cdebf5] px-4 text-[#263746] outline-none transition-colors focus:border-[#00a9d6]" />
                                </label>
                            </div>

                            <label className="mt-5 block">
                                <span className="mb-2 block text-sm font-semibold text-[#10293b]">
                                    Detalle del reclamo o queja
                                </span>
                                <textarea
                                    rows="5"
                                    className="w-full resize-none rounded-lg border border-[#cdebf5] px-4 py-3 text-[#263746] outline-none transition-colors focus:border-[#00a9d6]"
                                />
                            </label>

                            <button
                                type="button"
                                className="mt-6 rounded-lg bg-[#00a9d6] px-7 py-3 font-bold text-white shadow-[0_10px_22px_rgba(0,169,214,0.25)] transition-colors hover:bg-[#007ea7]"
                            >
                                Enviar solicitud
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}
