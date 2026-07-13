import CategoryLayout from './CategoryLayout';

const productos = [
    {
        id: 82,
        marca: 'VIZCAYA',
        nombre: 'Guitarra acústica Vizcaya 4/4 con cutaway FC-39CN',
        img: 'https://audiomusica.vtexassets.com/arquivos/ids/162755-800-auto?v=638645288339700000&width=800&height=auto&aspect=true',
    },
    {
        id: 83,
        marca: 'VIZCAYA',
        nombre: 'Guitarra electroacústica Vizcaya FC-39CE 4/4',
        img: 'https://audiomusica.vtexassets.com/arquivos/ids/161562-800-auto?v=638506919242130000&width=800&height=auto&aspect=true',
    },
    {
        id: 84,
        marca: 'IBANEZ',
        nombre: 'Guitarra acústica Ibanez GA3 OAM Open Pore Ambar',
        img: 'https://audiomusica.vtexassets.com/arquivos/ids/162777-800-auto?v=638648567836730000&width=800&height=auto&aspect=true',
        promo: true,
    },
];

export default function Guitarras() {
    return (
        <CategoryLayout
            heroTitle={<>El Arte de las Seis <span className="text-[#007ea7]">Cuerdas</span></>}
            heroSub={<>Melodía / <span className="text-[#007ea7]">Ritmo</span> / Sonido</>}
            heroText='"Descubre el sonido que define tu estilo. Desde las cálidas vibraciones de una guitarra clásica hasta la potencia de una eléctrica, cada instrumento cuenta una historia. Elige tu compañera musical y deja que la inspiración fluya."'
            heroImg="https://media.istockphoto.com/id/1190645702/es/foto/mano-de-hombre-tocando-guitarra-ac%C3%BAstica.jpg?s=612x612&w=0&k=20&c=xsGCqf0j9bzDM1yAXqxSGcUwLJCFz17UYofqCrTigqg="
            heroAlt="Guitarras"
            title="Guitarras"
            productos={productos}
        />
    );
}
