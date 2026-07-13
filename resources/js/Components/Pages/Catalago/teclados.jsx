import CategoryLayout from './CategoryLayout';

const productos = [
    { id: 66, marca: 'CASIO',  nombre: 'Teclado Casio LK-S250 iluminación de teclas - 61 T', img: 'https://audiomusica.vtexassets.com/arquivos/ids/158742-800-auto?v=638070609821500000&width=800&height=auto&aspect=true' },
    { id: 67, marca: 'ROLAND', nombre: 'Teclado Personal Roland E-X10 Arranger',              img: 'https://audiomusica.vtexassets.com/arquivos/ids/158899-800-auto?v=638073245319530000&width=800&height=auto&aspect=true' },
    { id: 68, marca: 'CASIO',  nombre: 'Teclado Casio CT-S410C2 Casiotone - Black',           img: 'https://audiomusica.vtexassets.com/arquivos/ids/158895-800-auto?v=638073207249930000&width=800&height=auto&aspect=true', promo: true },
    { id: 69, marca: 'CASIO',  nombre: 'Teclado personal Casio CT-X5000 - BLACK',             img: 'https://audiomusica.vtexassets.com/arquivos/ids/159769-800-auto?v=638248656432670000&width=800&height=auto&aspect=true' },
];

export default function Teclados() {
    return (
        <CategoryLayout
            heroTitle={<>Versatilidad en <span className="text-[#007ea7]">Cada Nota</span></>}
            heroSub={<>Armonía / <span className="text-[#007ea7]">Innovación</span> / Creatividad</>}
            heroText='"Desde suaves baladas hasta composiciones electrónicas, el teclado ofrece un mundo de posibilidades musicales. Con cada tecla, desata tu imaginación y crea paisajes sonoros que abarcan desde lo clásico hasta lo contemporáneo."'
            heroImg="https://adagiocantabile.com/wp-content/uploads/2023/04/trasnsposicion-de-tonalidades-en-teclados.jpg"
            heroAlt="Teclados"
            title="Teclados"
            productos={productos}
        />
    );
}
