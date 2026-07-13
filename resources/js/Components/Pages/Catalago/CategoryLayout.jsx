import ProductCard from './ProductCard';

/**
 * Layout reutilizable para todas las páginas de categoría.
 * heroTitle / heroSub aceptan JSX para poder incluir <span> de colores.
 */
export default function CategoryLayout({ heroTitle, heroSub, heroText, heroImg, heroAlt, title, productos }) {
    return (
        <div className="font-poppins">

            {/* ── Hero ── */}
            <section className="mt-[68px] md:mt-[93px] md:h-[calc(80vh-93px)] w-full max-md:my-[95px] max-md:h-auto">
                <div className="max-w-[80%] mx-auto h-full flex flex-wrap gap-5 max-md:flex-col">

                    {/* Texto */}
                    <div className="flex-1 h-full flex flex-col justify-center">
                        <h1 className="text-[3rem] text-[#160402] leading-[60px] mb-[19px] font-semibold max-md:text-[2.5rem] max-md:text-center">
                            {heroTitle}
                        </h1>
                        <h2 className="text-[16px] font-normal mb-[19px] max-md:text-[14px] max-md:text-center">
                            {heroSub}
                        </h2>
                        <p className="leading-[30px] font-normal text-[#414850] text-[15px] w-[90%] max-md:text-center max-md:w-full">
                            {heroText}
                        </p>
                    </div>

                    {/* Imagen */}
                    <div className="flex-1 h-full flex items-center justify-center">
                        <img src={heroImg} alt={heroAlt} className="w-full rounded-[15px] object-cover" />
                    </div>
                </div>
            </section>

            {/* ── Productos ── */}
            <section className="w-full my-[5vh]">
                <div className="max-w-[80%] mx-auto">
                    <div className="w-full py-[15px] flex justify-center items-center my-[5vh] border-b border-[#00a9d6]">
                        <h1 className="inline-block m-0 p-[10px] text-[#007ea7] text-[2.2rem] font-semibold max-md:text-[1.8rem]">
                            {title}
                        </h1>
                    </div>
                    <div className="w-full mt-[5vh] flex items-center justify-between gap-[30px] flex-wrap max-md:justify-center">
                        {productos.map((p) => (
                            <ProductCard key={p.id} producto={p} />
                        ))}
                    </div>
                </div>
            </section>

        </div>
    );
}
