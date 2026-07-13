import { useParams, Link } from 'react-router-dom';
import Guitarras from './guitarras';
import Ukeleles from './ukeleles';
import Violines from './violines';
import Teclados from './teclados';
import Baterias from './baterias';
import Viento from './viento';
import Accesorios from './accesorios';

const categorias = {
    guitarras:  Guitarras,
    ukeleles:   Ukeleles,
    violines:   Violines,
    teclados:   Teclados,
    baterias:   Baterias,
    viento:     Viento,
    accesorios: Accesorios,
};

const categoriasList = [
    { slug: 'guitarras',  label: 'Guitarras',  img: '/img/guitarras.png' },
    { slug: 'ukeleles',   label: 'Ukeleles',   img: '/img/ukeleles.png' },
    { slug: 'violines',   label: 'Violines',   img: '/img/violines.png' },
    { slug: 'teclados',   label: 'Teclados',   img: '/img/teclados.png' },
    { slug: 'baterias',   label: 'Baterías',   img: '/img/baterias.png' },
    { slug: 'viento',     label: 'Viento',     img: 'https://amadeus123.com/cdn/shop/files/TB200.png?v=1720918836' },
    { slug: 'accesorios', label: 'Accesorios', img: '/img/accesorios.png' },
];

export default function Catalog() {
    const { categoria } = useParams();

    if (!categoria) {
        return (
            <section className="w-full my-[6vh] mb-[12vh] font-poppins mt-[110px]">
                <div className="max-w-[85%] mx-auto">
                    <p className="text-center text-[2rem] font-semibold uppercase">Catálogo</p>
                    <div className="mt-[5vh] flex justify-between flex-wrap gap-[50px] max-md:justify-center max-md:gap-6">
                        {categoriasList.map((cat) => (
                            <div
                                key={cat.slug}
                                className="group relative w-[313px] h-[313px] overflow-hidden rounded-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.1)] cursor-pointer"
                            >
                                <img
                                    src={cat.img}
                                    alt={cat.label}
                                    className="w-full h-full object-cover border border-[#ddd] rounded-[10px] transition-transform duration-300 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-[rgba(0,126,167,0.72)] flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <Link
                                        to={`/catalogo/${cat.slug}`}
                                        className="text-white text-[2rem] font-semibold tracking-[0.5px] text-center no-underline"
                                    >
                                        {cat.label}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    const Componente = categorias[categoria];

    if (!Componente) {
        return (
            <section className="py-16 text-center font-poppins mt-[68px] md:mt-[93px]">
                <h2 className="text-2xl font-semibold mb-4">Categoría no encontrada</h2>
                <Link to="/catalogo" className="text-[#007ea7] hover:underline">Ver todas las categorías</Link>
            </section>
        );
    }

    return <Componente />;
}
