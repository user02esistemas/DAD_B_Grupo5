# DAD_B_Grupo5
# Sistema de Ventas de Instrumentos Musicales — MeggaMusic

## Descripción

Sistema web full-stack para la gestión integral de una tienda de instrumentos musicales. Combina una **tienda virtual pública** (catálogo, carrito, checkout, seguimiento de pedidos) con un **panel administrativo interno** para controlar ventas, compras, inventario, personal, caja, facturación electrónica y reportes del negocio.

Construido con **Laravel 12** (backend/API) y **React 19** (SPA embebida vía Vite), con soporte de eventos en tiempo real mediante **Laravel Reverb**.

## Stack tecnológico

- **Backend:** PHP 8.2+, Laravel 12
- **Frontend:** React 19 + React Router, TailwindCSS 4, WireUI
- **Tiempo real:** Laravel Reverb + Laravel Echo (Pusher protocol)
- **PDF:** barryvdh/laravel-dompdf (boletas, facturas, cotizaciones, tickets)
- **Calendario:** FullCalendar
- **Autenticación API:** JWT (firebase/php-jwt) + API key para clientes externos (app móvil / web de clientes)
- **Build tool:** Vite

## Módulos y funcionalidades

### Tienda pública (clientes)
- Catálogo por categorías: guitarras, ukeleles, violines, teclados, baterías, instrumentos de viento y accesorios.
- Búsqueda de productos (AJAX) y ficha de producto.
- Chat de productos asistido por IA (integración con Ollama).
- Preguntas y calificaciones de productos.
- Carrito, checkout y pago (con opción de compra como invitado).
- Favoritos y libreta de direcciones para clientes registrados.
- Formulario de contacto y Libro de Reclamaciones.
- API REST versionada (`/api/v1`) para apps externas (Android/web), protegida con API key y autenticación de cliente.

### Panel administrativo (interno)
- **Usuarios y seguridad:** gestión de usuarios, roles y permisos; auditoría/actividad de usuarios.
- **Clientes y proveedores:** alta, edición y estado.
- **Trabajadores:** gestión de personal, cargos, asistencia (marcado de entrada/salida) y pagos a trabajadores.
- **Catálogo:** categorías y productos.
- **Ventas:** registro de ventas, anulación, envío a SUNAT, generación de PDF/XML y ticket de impresión.
- **Compras:** registro, aprobación, anulación, envío a SUNAT, PDF/XML y ticket.
- **Cotizaciones:** creación, PDF y envío por WhatsApp (integración OpenWA).
- **Comprobantes electrónicos:** boletas/facturas (sandbox Factiliza), notas de crédito y débito.
- **Pedidos web:** gestión de pedidos por envío o recojo en tienda.
- **Caja:** apertura/cierre de sesiones de caja y control de movimientos.
- **Balances y reportes:** reportes de ventas, compras, inventario y finanzas, con gráficos.
- **Calendario/agenda** interno.
- **Atención al cliente:** bandeja de preguntas y calificaciones de productos, mensajes de contacto.

## Estructura del proyecto

- `app/Http/Controllers` — controladores del panel admin y la tienda pública.
- `app/Http/Controllers/Api/V1` — API pública para clientes externos.
- `app/Models` — modelos Eloquent (ventas, compras, productos, caja, asistencia, etc.).
- `resources/js` — SPA en React (páginas del panel admin).
- `resources/views` — vistas Blade (tienda pública y layout de la SPA).
- `routes/web.php` / `routes/api.php` — rutas web (sesión) y API (JWT/API key).
- `database/migrations` — esquema de base de datos.

## Instalación

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
npm run build   # o `npm run dev` en desarrollo
php artisan serve
```

Configura en tu `.env` las credenciales de base de datos y, si vas a usar esas integraciones, las variables de:
- `OLLAMA_URL` / `OLLAMA_MODEL` (chat de productos con IA)
- `OPENWA_URL` / `OPENWA_API_KEY` (envío de cotizaciones por WhatsApp)
- `FACTURACION_SERVICE_URL` / `FACTURACION_SERVICE_KEY` (microservicio de facturación electrónica)
- `AUTH_SERVICE_URL` / `AUTH_SERVICE_KEY` / `JWT_SECRET` (microservicio de autenticación)

## Objetivo

Desarrollar una aplicación que permita gestionar de manera rápida, segura y organizada las operaciones de venta, compra, inventario, personal y facturación de una tienda de instrumentos musicales, tanto desde el punto de venta interno como desde la tienda virtual.
