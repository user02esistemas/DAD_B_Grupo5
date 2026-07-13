import CategoryLayout from './CategoryLayout';

const productos = [
    { id: 53, marca: 'BACH',   nombre: 'Trombón Bach TB200B',          img: 'https://amadeus123.com/cdn/shop/files/TB200.png?v=1720918836' },
    { id: 43, marca: 'SELMER', nombre: 'Saxofón Alto Selmer S-80',     img: '/img/prod_6915426c96839.webp' },
    { id: 42, marca: 'YAMAHA', nombre: 'Trompeta Yamaha YTR-2330',     img: '/img/prod_691545b87734b.png' },
];

export default function Viento() {
    return (
        <CategoryLayout
            heroTitle={<>Instrumentos de <span className="text-[#007ea7]">Viento</span></>}
            heroSub={<>Sonoridad / <span className="text-[#007ea7]">Expresión</span> / Pasión</>}
            heroText='"Descubre la magia de los instrumentos de viento. Desde la calidez de la flauta hasta la potencia del saxofón, cada nota te transportará a nuevas alturas. Elige tu instrumento y deja que la música fluya desde tu alma."'
            heroImg="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRhtzQK20RqzcwrjUkn1UuRNyhhmqc2ruIY3g&s"
            heroAlt="Viento"
            title="Instrumentos de Viento"
            productos={productos}
        />
    );
}
