import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Header from './Components/Layout/Header';
import Footer from './Components/Layout/Footer';
import WhatsAppButton from './Components/Layout/WhatsAppButton';
import ChatMeggaMusic from './Components/ChatMeggaMusic';
import Home from './Components/Pages/Person/Client/Home';
import About from './Components/Pages/Person/Client/About';
import Contact from './Components/Pages/Person/Client/Contact';
import ComplaintsBook from './Components/Pages/Person/Client/ComplaintsBook';
import Catalog from './Components/Pages/Catalago/Catalog';
import { CartProvider } from './Components/Cart/CartContext';
import CartModal from './Components/Cart/CartModal';
import CartNotifications from './Components/Cart/CartNotifications';
import Login from './Components/Pages/Auth/Login';
import Usuarios from './Components/Pages/Admin/Usuarios';
import Proveedores from './Components/Pages/Admin/Proveedores';
import Categorias from './Components/Pages/Admin/Categorias';
import Productos from './Components/Pages/Admin/Productos';
import Ventas from './Components/Pages/Admin/Ventas';
import VentaCreate from './Components/Pages/Admin/VentaCreate';
import Compras from './Components/Pages/Admin/Compras';
import CompraCreate from './Components/Pages/Admin/CompraCreate';
import Comprobantes from './Components/Pages/Admin/Comprobantes';
import Cajas from './Components/Pages/Admin/Cajas';
import Clientes from './Components/Pages/Admin/Clientes';
import Trabajadores from './Components/Pages/Admin/Trabajadores';
import AboutSystem from './Components/Pages/Admin/AboutSystem';
import MyAttendance from './Components/Pages/Admin/MyAttendance';
import AttendanceControl from './Components/Pages/Admin/AttendanceControl';
import PedidosWeb from './Components/Pages/Admin/PedidosWeb';
import Balances from './Components/Pages/Admin/Balances';
import PagoTrabajadores from './Components/Pages/Admin/PagoTrabajadores';
import Cotizaciones from './Components/Pages/Admin/Cotizaciones';
import CotizacionForm from './Components/Pages/Admin/CotizacionForm';
import CotizacionDetalle from './Components/Pages/Admin/CotizacionDetalle';
import Calendario from './Components/Pages/Admin/Calendario';
import Preguntas from './Components/Pages/Admin/Preguntas';
import Calificaciones from './Components/Pages/Admin/Calificaciones';

const isAdmin = window.location.pathname.startsWith('/admin/');
const isAuth  = window.location.pathname === '/login';

export default function App() {
    if (isAuth) {
        return (
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                </Routes>
            </BrowserRouter>
        );
    }

    if (isAdmin) {
        return (
            <BrowserRouter>
                <Routes>
                    <Route path="/admin/clientes"    element={<Clientes />} />
                    <Route path="/admin/trabajadores" element={<Trabajadores />} />
                    <Route path="/admin/usuarios"    element={<Usuarios />} />
                    <Route path="/admin/proveedores" element={<Proveedores />} />
                    <Route path="/admin/categorias"  element={<Categorias />} />
                    <Route path="/admin/productos"   element={<Productos />} />
                    <Route path="/admin/ventas"      element={<Ventas />} />
                    <Route path="/admin/ventas/nueva" element={<VentaCreate />} />
                    <Route path="/admin/compras"     element={<Compras />} />
                    <Route path="/admin/compras/nueva" element={<CompraCreate />} />
                    <Route path="/admin/cotizaciones" element={<Cotizaciones />} />
                    <Route path="/admin/cotizaciones/nueva" element={<CotizacionForm />} />
                    <Route path="/admin/cotizaciones/:id/editar" element={<CotizacionForm />} />
                    <Route path="/admin/cotizaciones/:id" element={<CotizacionDetalle />} />
                    <Route path="/admin/comprobantes"       element={<Comprobantes />} />
                    <Route path="/admin/calendario"         element={<Calendario />} />
                    <Route path="/admin/pedidos"           element={<PedidosWeb />} />
                    <Route path="/admin/pedidos-envio"     element={<PedidosWeb />} />
                    <Route path="/admin/pedidos-recojo"    element={<PedidosWeb />} />
                    <Route path="/admin/cajas"             element={<Cajas />} />
                    <Route path="/admin/balances"          element={<Balances />} />
                    <Route path="/admin/pagos-trabajadores" element={<PagoTrabajadores />} />
                    <Route path="/admin/acerca-sistema"    element={<AboutSystem />} />
                    <Route path="/admin/mi-asistencia"     element={<MyAttendance />} />
                    <Route path="/admin/asistencias"       element={<AttendanceControl />} />
                    <Route path="/admin/preguntas"          element={<Preguntas />} />
                    <Route path="/admin/calificaciones"     element={<Calificaciones />} />
                </Routes>
            </BrowserRouter>
        );
    }

    return (
        <CartProvider>
            <BrowserRouter>
                <Header />
                <main>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/nosotros" element={<About />} />
                        <Route path="/contacto" element={<Contact />} />
                        <Route path="/libro-reclamaciones" element={<ComplaintsBook />} />
                        <Route path="/catalogo" element={<Catalog />} />
                        <Route path="/catalogo/:categoria" element={<Catalog />} />
                    </Routes>
                </main>
                <Footer />
                <ChatMeggaMusic />
                <WhatsAppButton />
                <CartModal />
                <CartNotifications />
            </BrowserRouter>
        </CartProvider>
    );
}
