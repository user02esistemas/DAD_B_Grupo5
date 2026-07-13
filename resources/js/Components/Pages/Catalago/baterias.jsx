import CategoryLayout from './CategoryLayout';

const productos = [
    { id: 60, marca: 'STS',      nombre: 'Batería Acústica STS de 5 piezas color Rojo',           img: 'https://casamusicalstrauss.com.pe/cdn/shop/files/BATERIA_STS_ROJA_1.webp?v=1722101872&width=1200', estrellas: 4 },
    { id: 61, marca: 'TAMA',     nombre: 'Batería Stagestar 5 piezas Tama - SG52KH4 BK',          img: 'https://casamusicalstrauss.com.pe/cdn/shop/files/209667_1_7c656d86-f25d-4cb8-bb07-e0e294a45513.jpg?v=1688769168&width=1000' },
    { id: 62, marca: 'TAMA',     nombre: 'Batería 5 piezas Tama SilverStar - VD52KRS-BCB',        img: 'https://casamusicalstrauss.com.pe/cdn/shop/products/209498.jpg?v=1665515282&width=1200' },
    { id: 63, marca: 'ALESIS',   nombre: 'Batería Electrónica Alesis - E-Drum - Negra',            img: 'https://casamusicalstrauss.com.pe/cdn/shop/products/Alesis-E-Drum-Total.jpg?v=1659127967&width=1000' },
    { id: 64, marca: 'BEHRINGER',nombre: 'Batería Electrónica Behringer - XD80USB',                img: 'https://casamusicalstrauss.com.pe/cdn/shop/files/XD80USBFront.webp?v=1732400514&width=1200' },
    { id: 65, marca: 'ALESIS',   nombre: 'Batería Eléctrica Alesis de 8 piezas - Nitro Mesh Special', img: 'https://casamusicalstrauss.com.pe/cdn/shop/products/14841126_800.jpg?v=1610918382&width=500' },
];

export default function Baterias() {
    return (
        <CategoryLayout
            heroTitle={<>El Corazón del <span className="text-[#007ea7]">Ritmo</span></>}
            heroSub={<>Energía / <span className="text-[#007ea7]">Precisión</span> / Dinámica</>}
            heroText='"Cada golpe de la batería marca el pulso de la música. Con su potencia y precisión, es el motor que impulsa cualquier género, desde el jazz suave hasta el rock más intenso. ¡Déjate llevar por el ritmo y haz que tu energía resuene!"'
            heroImg="https://images.unsplash.com/photo-1701590223282-f137316edea0?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3"
            heroAlt="Baterías"
            title="Baterías"
            productos={productos}
        />
    );
}
