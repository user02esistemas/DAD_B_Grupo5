import CategoryLayout from './CategoryLayout';

const productos = [
    { id: 54, marca: "D'ADDARIO", nombre: "Capotraste Planet Waves PW-CP-0725 NS Lite / Black", img: 'https://musicmarket.com.pe/cdn/shop/products/176-PW-CP-0725_275x275.png?v=1596761245' },
    { id: 55, marca: 'FENDER',    nombre: 'Uñas Fender 351 Shape - Moto Negro - Delgadas',       img: 'https://musicmarket.com.pe/cdn/shop/products/518091054_275x275.jpg?v=1611784687' },
    { id: 56, marca: 'CHERUB',    nombre: 'Afinador Cherub WST-675 White',                        img: 'https://musicmarket.com.pe/cdn/shop/products/336161001_275x275.png?v=1634578153', estrellas: 4 },
    { id: 57, marca: 'TAYLOR',    nombre: "Correa Taylor GS Mini de algodón de 2''",              img: 'https://musicmarket.com.pe/cdn/shop/products/342140024_275x275.png?v=1648158328' },
    { id: 58, marca: 'QUIK LOK',  nombre: 'Banqueta para teclado Quik Lok BX/8 con cojín',       img: 'https://musicmarket.com.pe/cdn/shop/products/10.00071_b_669x669.jpg?v=1674672487', estrellas: 4 },
    { id: 59, marca: 'FENDER',    nombre: 'Estuche para Guitarra Eléctrica Fender Gig Bag',       img: 'https://musicmarket.com.pe/cdn/shop/products/51091014_275x275.jpg?v=1600467172', estrellas: 3 },
];

export default function Accesorios() {
    return (
        <CategoryLayout
            heroTitle={<>Calidad en los <br /><span className="text-[#007ea7]">Detalles</span></>}
            heroSub={<>Calidad / <span className="text-[#007ea7]">Comodidad</span> / Estilo</>}
            heroText='"Desde cuerdas hasta baquetas, cada accesorio está diseñado para mejorar tu experiencia musical. Encuentra lo que necesitas para cuidar tus instrumentos y perfeccionar tu sonido, porque en la música, cada detalle cuenta."'
            heroImg="https://img.freepik.com/fotos-premium/seccion-media-hombre-tocando-guitarra_1048944-18526234.jpg"
            heroAlt="Accesorios"
            title="Accesorios"
            productos={productos}
        />
    );
}
