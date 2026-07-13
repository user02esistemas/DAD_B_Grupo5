<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\PublicController;
use App\Http\Controllers\LoginController;
use App\Http\Controllers\BusquedaController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PagoController;
use App\Http\Controllers\ProductoApiController;
use App\Http\Controllers\AdminInternaController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\VentaController;
use App\Http\Controllers\ClienteController;
use App\Http\Controllers\TrabajadorController;
use App\Http\Controllers\ConsultaApiController;
use App\Http\Controllers\ProveedorController;
use App\Http\Controllers\CategoryController;

use App\Http\Controllers\CompraController;
use App\Http\Controllers\ComprobanteController;
use App\Http\Controllers\CajaController;
use App\Http\Controllers\AsistenciaController;
use App\Http\Controllers\PedidoWebController;
use App\Http\Controllers\PagoTrabajadorController;
use App\Http\Controllers\BalanceController;
use App\Http\Controllers\ChatProductoController;
use App\Http\Controllers\CotizacionController;
use App\Http\Controllers\ContactoController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\PreguntaController;
use App\Http\Controllers\CalificacionController;

// ─── Contacto (público) ────────────────────────────────────────────────────
Route::post('/api/contacto', [ContactoController::class, 'store'])->name('contacto.store')
    ->middleware('throttle:5,1');
Route::get('/contacto', [PublicController::class, 'home'])->name('contacto');

// ─── Páginas públicas ───────────────────────────────────────────────────────
Route::get('/',                      [PublicController::class, 'home'])->name('home');
Route::get('/nosotros',              [PublicController::class, 'aboutUs'])->name('aboutUs');
Route::get('/libro-reclamaciones',   [PublicController::class, 'complaintsBook'])->name('complaintsBook');
Route::get('/catalogo',              [PublicController::class, 'guitarras'])->name('catalogo');
Route::get('/catalogo/guitarras',    [PublicController::class, 'guitarras'])->name('guitarras');
Route::get('/catalogo/ukeleles',     [PublicController::class, 'ukeleles'])->name('ukeleles');
Route::get('/catalogo/violines',     [PublicController::class, 'violines'])->name('violines');
Route::get('/catalogo/teclados',     [PublicController::class, 'teclados'])->name('teclados');
Route::get('/catalogo/baterias',     [PublicController::class, 'baterias'])->name('baterias');
Route::get('/catalogo/viento',       [PublicController::class, 'viento'])->name('viento');
Route::get('/catalogo/accesorios',   [PublicController::class, 'accesorios'])->name('accesorios');
Route::get('/catalogo/buscar',       [PublicController::class, 'buscar'])->name('buscar');

// ─── AJAX búsqueda de productos ─────────────────────────────────────────────
Route::post('/api/buscar-productos', [BusquedaController::class, 'buscarProductos'])->name('buscar.productos');
Route::get('/api/producto/{id}',    [ProductoApiController::class, 'info'])->name('api.producto.info');
Route::get('/api/consulta-dni',     [ConsultaApiController::class, 'dni'])->name('api.consulta.dni');
Route::get('/api/check-dni',        [ConsultaApiController::class, 'checkDni'])->name('api.check.dni');
Route::get('/api/consulta-ruc',     [ConsultaApiController::class, 'ruc'])->name('api.consulta.ruc');
Route::get('/api/check-ruc',        [ConsultaApiController::class, 'checkRuc'])->name('api.check.ruc');
Route::post('/chat-productos', [ChatProductoController::class, 'responder'])->name('chat.productos')->middleware('throttle:20,1');

// ─── Autenticación ──────────────────────────────────────────────────────────
Route::get('/login',  [LoginController::class, 'showForm'])->name('login');
Route::post('/login', [LoginController::class, 'login'])->name('login.post');
Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

// ─── Pago / Checkout ────────────────────────────────────────────────────────
Route::get('/pago',          [PagoController::class, 'show'])->name('pago');
Route::post('/pago/procesar',[PagoController::class, 'procesar'])->name('pago.procesar');
Route::get('/resumen',       [PagoController::class, 'resumen'])->name('resumen');

// ─── Admin (protegido) ──────────────────────────────────────────────────────
Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard')->middleware('auth.admin');

// ─── Clientes & Trabajadores (antes del resource 'admin' para evitar colisión) ──
Route::middleware('auth.admin')->group(function () {
    // SPA pages (Clientes y Trabajadores migrados a React)
    Route::get('/admin/clientes',    fn () => view('app'))->name('clientes.index');
    Route::get('/admin/trabajadores', fn () => view('app'))->name('trabajadores.index');

    // Clientes API JSON
    Route::get('/api/admin/clientes',               [ClienteController::class, 'indexApi']);
    Route::get('/api/admin/clientes/{id}',          [ClienteController::class, 'show'])->whereNumber('id');
    Route::post('/api/admin/clientes',              [ClienteController::class, 'store']);
    Route::put('/api/admin/clientes/{id}',          [ClienteController::class, 'update']);
    Route::patch('/api/admin/clientes/{id}/estado', [ClienteController::class, 'toggleEstado']);

    // Trabajadores API JSON
    Route::get('/api/admin/trabajadores',                [TrabajadorController::class, 'indexApi']);
    Route::get('/api/admin/cargos',                      [TrabajadorController::class, 'cargos']);
    Route::post('/api/admin/trabajadores',               [TrabajadorController::class, 'store']);
    Route::put('/api/admin/trabajadores/{id}',           [TrabajadorController::class, 'update']);
    Route::delete('/api/admin/trabajadores/{id}',        [TrabajadorController::class, 'destroy']);
    Route::patch('/api/admin/trabajadores/{id}/restore', [TrabajadorController::class, 'restore']);
});

// ─── Módulos internos (admin) ────────────────────────────────────────────────
Route::resource('admin', AdminInternaController::class)->only(['index']);

// ─── Auth session info (para React) ─────────────────────────────────────────
Route::get('/api/auth/me', function () {
    if (!session('user_id')) return response()->json(null, 401);
    return response()->json([
        'id'       => session('user_id'),
        'usuario'  => session('username'),
        'nombre'   => session('nombre_completo'),
        'rol'      => session('roles'),
        'permisos' => session('permisos', []),
    ]);
});

// ─── Admin React SPA + JSON API ──────────────────────────────────────────────
Route::middleware('auth.admin')->group(function () {
    // SPA pages (devuelven app.blade.php → React maneja el routing)
    Route::get('/admin/usuarios',    fn () => view('app'))->name('admin.usuarios');
    Route::get('/admin/proveedores', fn () => view('app'))->name('admin.proveedores');

    // Usuarios JSON
    Route::get('/api/admin/usuarios',                  [UserController::class,    'index']);
    Route::post('/api/admin/usuarios',                 [UserController::class,    'store']);
    Route::put('/api/admin/usuarios/{id}',             [UserController::class,    'update']);
    Route::patch('/api/admin/usuarios/{id}/estado',    [UserController::class,    'toggleEstado']);
    Route::get('/api/admin/trabajadores-disponibles',  [UserController::class,    'trabajadoresSinUsuario']);
    Route::get('/api/admin/roles',                     [UserController::class,    'roles']);
    Route::get('/api/admin/permisos',                  [UserController::class,    'permisos']);

    // Proveedores JSON
    Route::get('/api/admin/proveedores',               [ProveedorController::class, 'index']);
    Route::post('/api/admin/proveedores',              [ProveedorController::class, 'store']);
    Route::put('/api/admin/proveedores/{id}',          [ProveedorController::class, 'update']);
    Route::patch('/api/admin/proveedores/{id}/estado', [ProveedorController::class, 'toggleEstado']);

    // SPA — Catálogo
    Route::get('/admin/categorias', fn () => view('app'))->name('admin.categorias');
    Route::get('/admin/productos',  fn () => view('app'))->name('admin.productos');

    // Categorías JSON
    Route::get('/api/admin/categorias',               [CategoryController::class, 'index']);
    Route::post('/api/admin/categorias',              [CategoryController::class, 'store']);
    Route::put('/api/admin/categorias/{id}',          [CategoryController::class, 'update']);
    Route::patch('/api/admin/categorias/{id}/estado', [CategoryController::class, 'toggleEstado']);

    // Productos JSON
    Route::get('/api/admin/productos',               [ProductController::class, 'index']);
    Route::post('/api/admin/productos',              [ProductController::class, 'store']);
    Route::put('/api/admin/productos/{id}',          [ProductController::class, 'update']);
    Route::patch('/api/admin/productos/{id}/estado', [ProductController::class, 'toggleEstado']);

    // SPA — Atención al cliente (preguntas y calificaciones que hacen los clientes)
    Route::get('/admin/preguntas',       fn () => view('app'))->name('admin.preguntas');
    Route::get('/admin/calificaciones',  fn () => view('app'))->name('admin.calificaciones');

    // Preguntas JSON
    Route::get('/api/admin/preguntas',                [PreguntaController::class, 'index']);
    Route::post('/api/admin/preguntas/{id}/responder', [PreguntaController::class, 'responder']);

    // Calificaciones JSON
    Route::get('/api/admin/calificaciones',      [CalificacionController::class, 'index']);
    Route::delete('/api/admin/calificaciones/{id}', [CalificacionController::class, 'destroy']);

    // SPA — Operaciones
    Route::get('/admin/ventas',         fn () => view('app'))->name('admin.ventas');
    Route::get('/admin/ventas/nueva',   fn () => view('app'))->name('admin.ventas.nueva');
    Route::get('/admin/compras',        fn () => view('app'))->name('admin.compras');
    Route::get('/admin/compras/nueva',  fn () => view('app'))->name('admin.compras.nueva');
    Route::get('/admin/cotizaciones', fn () => view('app'))->name('admin.cotizaciones');
    Route::get('/admin/cotizaciones/nueva', fn () => view('app'))->name('admin.cotizaciones.nueva');
    Route::get('/admin/cotizaciones/{id}', fn () => view('app'))->whereNumber('id')->name('admin.cotizaciones.show');
    Route::get('/admin/cotizaciones/{id}/editar', fn () => view('app'))->whereNumber('id')->name('admin.cotizaciones.editar');

    // Ventas JSON
    Route::get('/api/admin/ventas',                  [VentaController::class, 'index']);
    Route::post('/api/admin/ventas',                 [VentaController::class, 'store']);
    Route::get('/api/admin/ventas/{id}',             [VentaController::class, 'show']);
    Route::patch('/api/admin/ventas/{id}/anular',    [VentaController::class, 'anular']);
    Route::post('/api/admin/ventas/{id}/enviar-sunat',  [VentaController::class, 'enviarSunat']);
    Route::get('/api/admin/ventas/{id}/pdf',         [VentaController::class, 'descargarPdf']);
    Route::get('/api/admin/ventas/{id}/xml',         [VentaController::class, 'descargarXml']);
    Route::get('/api/admin/ventas/{id}/ticket',      [VentaController::class, 'imprimirTicket']);
    Route::get('/api/admin/clientes-buscar',         [VentaController::class, 'clientesBuscar']);
    Route::get('/api/admin/metodos-pago',            [VentaController::class, 'metodos']);

    // Cotizaciones JSON
    Route::get('/api/admin/cotizaciones',               [CotizacionController::class, 'index']);
    Route::post('/api/admin/cotizaciones',              [CotizacionController::class, 'store']);
    Route::get('/api/admin/cotizaciones/{id}',          [CotizacionController::class, 'show'])->whereNumber('id');
    Route::put('/api/admin/cotizaciones/{id}',          [CotizacionController::class, 'update'])->whereNumber('id');
    Route::patch('/api/admin/cotizaciones/{id}/estado', [CotizacionController::class, 'cambiarEstado'])->whereNumber('id');
    Route::get('/api/admin/cotizaciones/{id}/pdf',      [CotizacionController::class, 'pdf'])->whereNumber('id');
    Route::post('/api/admin/cotizaciones/{id}/whatsapp', [CotizacionController::class, 'enviarWhatsapp'])->whereNumber('id');
    
    // Compras JSON
    Route::get('/api/admin/compras',                 [CompraController::class, 'index']);
    Route::post('/api/admin/compras',                [CompraController::class, 'store']);
    Route::get('/api/admin/compras/{id}',            [CompraController::class, 'show']);
    Route::patch('/api/admin/compras/{id}/anular',   [CompraController::class, 'anular']);
    Route::patch('/api/admin/compras/{id}/aprobar',  [CompraController::class, 'aprobar']);
    Route::post('/api/admin/compras/{id}/enviar-sunat', [CompraController::class, 'enviarSunat']);
    Route::get('/api/admin/compras/{id}/pdf',        [CompraController::class, 'descargarPdf']);
    Route::get('/api/admin/compras/{id}/xml',        [CompraController::class, 'descargarXml']);
    Route::get('/api/admin/compras/{id}/ticket',     [CompraController::class, 'imprimirTicket']);

    // SPA — Pedidos Web
    Route::get('/admin/pedidos',        fn () => view('app'))->name('admin.pedidos');
    Route::get('/admin/pedidos-envio',  fn () => view('app'))->name('admin.pedidos.envio');
    Route::get('/admin/pedidos-recojo', fn () => view('app'))->name('admin.pedidos.recojo');

    // Pedidos Web API JSON
    Route::get('/api/admin/pedidos',                  [PedidoWebController::class, 'index']);
    Route::get('/api/admin/pedidos/{id}',             [PedidoWebController::class, 'show']);
    Route::patch('/api/admin/pedidos/{id}/estado',    [PedidoWebController::class, 'cambiarEstado']);

    // SPA — Balances
    Route::get('/admin/balances',           fn () => view('app'))->name('admin.balances');
    Route::get('/api/admin/balances',       [BalanceController::class, 'index']);

    // SPA — Pagos a Trabajadores
    Route::get('/admin/pagos-trabajadores', fn () => view('app'))->name('admin.pagos-trabajadores');
    Route::get('/api/admin/pagos-trabajadores',                    [PagoTrabajadorController::class, 'index']);
    Route::get('/api/admin/pagos-trabajadores/trabajadores',       [PagoTrabajadorController::class, 'trabajadoresActivos']);
    Route::post('/api/admin/pagos-trabajadores',                   [PagoTrabajadorController::class, 'store']);
    Route::patch('/api/admin/pagos-trabajadores/{id}/marcar-pagado', [PagoTrabajadorController::class, 'marcarPagado']);
    Route::delete('/api/admin/pagos-trabajadores/{id}',            [PagoTrabajadorController::class, 'destroy']);

    // SPA — Cajas
    Route::get('/admin/cajas', fn () => view('app'))->name('admin.cajas');
    Route::get('/admin/acerca-sistema', fn () => view('app'))->name('admin.acerca-sistema');
    Route::get('/admin/mi-asistencia', fn () => view('app'))->name('admin.mi-asistencia');
    Route::get('/admin/asistencias', fn () => view('app'))->name('admin.asistencias');

    // Cajas JSON
    Route::get('/api/admin/cajas/estado',            [CajaController::class, 'estado']);
    Route::get('/api/admin/cajas/usuarios-activos',  [CajaController::class, 'usuariosActivos']);
    Route::get('/api/admin/cajas',                   [CajaController::class, 'index']);
    Route::post('/api/admin/cajas/abrir',            [CajaController::class, 'abrir']);
    Route::patch('/api/admin/cajas/{id}/cerrar',     [CajaController::class, 'cerrar']);
    Route::get('/api/admin/cajas/{id}',              [CajaController::class, 'show']);

    // Asistencias JSON
    Route::get('/api/admin/asistencias/me',           [AsistenciaController::class, 'me']);
    Route::post('/api/admin/asistencias/entrada',     [AsistenciaController::class, 'marcarEntrada']);
    Route::post('/api/admin/asistencias/salida',      [AsistenciaController::class, 'marcarSalida']);
    Route::get('/api/admin/asistencias',              [AsistenciaController::class, 'index']);
    Route::post('/api/admin/asistencias',             [AsistenciaController::class, 'store']);
    Route::put('/api/admin/asistencias/{id}',         [AsistenciaController::class, 'update']);
    Route::delete('/api/admin/asistencias/{id}',      [AsistenciaController::class, 'destroy']);
    Route::get('/api/admin/asistencias/trabajadores', [AsistenciaController::class, 'trabajadores']);

    // SPA — Comprobantes electrónicos (Factiliza sandbox)
    Route::get('/admin/comprobantes',        fn () => view('app'))->name('admin.comprobantes');

    // Contactos (mensajes del formulario público)
    Route::get('/api/admin/contactos',                      [ContactoController::class, 'index']);
    Route::patch('/api/admin/contactos/{id}/leido',         [ContactoController::class, 'marcarLeido']);
    Route::patch('/api/admin/contactos/{id}/respondido',    [ContactoController::class, 'marcarRespondido']);
    Route::delete('/api/admin/contactos/{id}',              [ContactoController::class, 'destroy']);

    // SPA — Debug Factiliza
    Route::post('/api/debug/factiliza-test', fn (\Illuminate\Http\Request $r) => (new \App\Http\Controllers\VentaController())->factilizaDebug($r));

    // Comprobantes JSON
    Route::get('/api/admin/comprobantes/stats',              [ComprobanteController::class, 'stats']);
    Route::get('/api/admin/comprobantes',                    [ComprobanteController::class, 'index']);
    Route::post('/api/comprobantes/generar',                 [ComprobanteController::class, 'generar']);
    // Anulaciones y notas
    Route::post('/api/admin/comprobantes/{id}/anular',       [ComprobanteController::class, 'anular']);
    Route::post('/api/admin/comprobantes/{id}/nota-credito', [ComprobanteController::class, 'notaCredito']);
    Route::post('/api/admin/comprobantes/{id}/nota-debito',  [ComprobanteController::class, 'notaDebito']);
    Route::get('/api/admin/comprobantes/{id}/notas',         [ComprobanteController::class, 'notas']);
    // PDF local de una nota (NC o ND) generado con DomPDF
    Route::get('/api/admin/notas/{id}/pdf',                  [ComprobanteController::class, 'notaPdf']);

    // SPA — Calendario/Agenda
    Route::get('/admin/calendario', fn () => view('app'))->name('admin.calendario');

    // Calendario JSON
    Route::get('/api/admin/calendario',              [CalendarController::class, 'index']);
    Route::post('/api/admin/calendario',              [CalendarController::class, 'store']);
    Route::patch('/api/admin/calendario/{id}',        [CalendarController::class, 'update']);
    Route::patch('/api/admin/calendario/{id}/tachar', [CalendarController::class, 'toggleTachado']);
    Route::delete('/api/admin/calendario/{id}',       [CalendarController::class, 'destroy']);

});
