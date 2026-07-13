import CategoryLayout from './CategoryLayout';

const productos = [
    { id: 76, marca: 'FREEMAN', nombre: 'Ukelele Soprano Azul Freeman - UK201-DB',      img: 'https://casamusicalstrauss.com.pe/cdn/shop/files/UKELELE-FREEMAN-AZUL.png?v=1699899415&width=1200' },
    { id: 77, marca: 'UKBOY',   nombre: 'Ukelele concierto Ukboy - PN12 - dark blue',   img: 'https://casamusicalstrauss.com.pe/cdn/shop/products/pn012pn012.png?v=1655164335&width=1200' },
    { id: 78, marca: 'MAULOA',  nombre: 'Ukelele concierto Mauloa - UKC-2312',          img: 'https://casamusicalstrauss.com.pe/cdn/shop/products/estesi.png?v=1614118813&width=1200' },
    { id: 79, marca: 'IBANEZ',  nombre: 'Ukelele acústico Ibanez UKC10 color open pore (OP)', img: 'https://audiomusica.vtexassets.com/arquivos/ids/155516-800-auto?v=637691707515000000&width=800&height=auto&aspect=true' },
    { id: 80, marca: 'IBANEZ',  nombre: 'Ukelele Concierto E/A Ibanez UEW15E OPN',     img: 'https://audiomusica.vtexassets.com/arquivos/ids/156350-800-auto?v=637752946973630000&width=800&height=auto&aspect=true' },
    { id: 81, marca: 'IBANEZ',  nombre: 'Ukelele Concierto Ibanez UICT10 - Negro',     img: 'https://audiomusica.vtexassets.com/arquivos/ids/157327-800-auto?v=637872200194300000&width=800&height=auto&aspect=true' },
];

export default function Ukeleles() {
    return (
        <CategoryLayout
            heroTitle={<>El Arte de las Cuatro <span className="text-[#007ea7]">Cuerdas</span></>}
            heroSub={<>Melodía / <span className="text-[#007ea7]">Ritmo</span> / Sonido</>}
            heroText='"Pequeño en tamaño, pero gigante en alma. El ukelele evoca sonidos cálidos y alegres que te transportan a playas soleadas y momentos felices. Con su vibración única y su tono suave, es el compañero ideal para quienes buscan melodías frescas."'
            heroImg="https://media.istockphoto.com/id/1190645702/es/foto/mano-de-hombre-tocando-guitarra-ac%C3%BAstica.jpg?s=612x612&w=0&k=20&c=xsGCqf0j9bzDM1yAXqxSGcUwLJCFz17UYofqCrTigqg="
            heroAlt="Ukeleles"
            title="Ukeleles"
            productos={productos}
        />
    );
}
