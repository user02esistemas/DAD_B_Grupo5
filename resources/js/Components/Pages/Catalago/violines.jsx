import CategoryLayout from './CategoryLayout';

const productos = [
    { id: 70, marca: 'CREMONA',   nombre: 'Violín HV100 Cervini by Cremona',               img: 'https://artmusic.com.pe/upload/products/150_1.jpg?v=1732683682' },
    { id: 71, marca: 'CREMONA',   nombre: 'Violín Cremona SV 75 4/4 Natural',               img: 'https://artmusic.com.pe/upload/products/153_1.jpg?v=1732683557' },
    { id: 72, marca: 'CREMONA',   nombre: 'Violín HV150 Cervini by Cremona',                img: 'https://yaparu.com/wp-content/uploads/2022/12/EM-00150-2.jpg' },
    { id: 73, marca: 'CREMONA',   nombre: 'Violín HV500 Cervini by Cremona',                img: 'https://artmusic.com.pe/upload/products/151_1.jpg?v=1732683344' },
    { id: 74, marca: 'GLAMBERRY', nombre: 'Guitarra eléctrica Glamberry Strat MTG HSS',     img: 'https://audiomusica.vtexassets.com/arquivos/ids/162224-800-auto?v=638596751022230000&width=800&height=auto&aspect=true' },
    { id: 75, marca: 'CREMONA',   nombre: 'Violín Eléctrico Profesional SV180',             img: 'https://www.sagamusic.com/wp-content/uploads/2020/07/SV-180E_a_bg_2022.png' },
];

export default function Violines() {
    return (
        <CategoryLayout
            heroTitle={<>El Alma de la <span className="text-[#007ea7]">Música Clásica</span></>}
            heroSub={<>Expresión / <span className="text-[#007ea7]">Elegancia</span> / Pasión</>}
            heroText='"Desde los sonidos melancólicos hasta las notas vibrantes, el violín es un puente entre el corazón y el arte. Este instrumento clásico convierte cada movimiento del arco en una experiencia emotiva, llenando el aire de una belleza sin igual."'
            heroImg="https://img.freepik.com/fotos-premium/alumnas-tocando-violin-grupo_45381-290.jpg?w=360"
            heroAlt="Violines"
            title="Violines"
            productos={productos}
        />
    );
}
