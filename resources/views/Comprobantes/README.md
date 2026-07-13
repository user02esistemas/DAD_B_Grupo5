# Estructura de Comprobantes - Sistema Comenares

## Organización de Carpetas

```
resources/views/Comprobantes/
├── Tickets/
│   ├── termico.blade.php       ← Ticket térmico (80mm ancho)
│   └── README.md               ← Esta documentación
├── Facturas/                   ← Facturas (futuro)
├── Boletas/                    ← Boletas (futuro)
└── NotasCredito/               ← Notas de crédito (futuro)
```

## Archivos Principales

### 🎟️ Ticket Térmico (`Tickets/termico.blade.php`)
- **Formato**: 80mm de ancho (estándar para impresoras térmicas)
- **Uso**: Impresión en punto de venta
- **Contenido**:
  - Encabezado con datos de la empresa
  - Información del comprobante (serie, número, fecha)
  - Detalle de productos con cantidades y precios
  - Totales (subtotal, IGV, monto final)
  - Estado SUNAT
  - Pie de página con agradecimiento

## Configuración del Sistema

### 📝 Variables de Entorno (`.env`)
```
FACTILIZA_URL=https://app.factiliza.com
FACTILIZA_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 🔧 Configuración de Servicios (`config/services.php`)
```php
'factiliza' => [
    'url'   => env('FACTILIZA_URL', 'https://app.factiliza.com'),
    'token' => env('FACTILIZA_TOKEN', ''),
],
```

## Flujo de Trabajo

### 1️⃣ Guardar Venta
```
Usuario crea venta → Estado inicial: "Pendiente" ✓
```

### 2️⃣ Enviar a SUNAT
```
Usuario hace clic en menú (⋮) → "Enviar a SUNAT"
Modal de confirmación aparece
Usuario confirma → Se envía a Factiliza
```

### 3️⃣ Después de Aceptación
```
SUNAT acepta → Estado: "Aceptado" ✓
Se generan URLs:
  - UrlPdf: Descargable
  - UrlXml: Descargable
Botones activados:
  - Descargar PDF
  - Descargar XML
  - Imprimir Ticket
```

## Rutas API

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/admin/ventas` | Listar ventas |
| `POST` | `/api/admin/ventas` | Crear venta |
| `GET` | `/api/admin/ventas/{id}` | Ver detalle |
| `PATCH` | `/api/admin/ventas/{id}/anular` | Anular venta |
| `POST` | `/api/admin/ventas/{id}/enviar-sunat` | Enviar a SUNAT |
| `GET` | `/api/admin/ventas/{id}/pdf` | Descargar PDF |
| `GET` | `/api/admin/ventas/{id}/xml` | Descargar XML |
| `GET` | `/api/admin/ventas/{id}/ticket` | HTML del ticket |

## Estados de Venta

| Estado | Descripción | Acciones Disponibles |
|--------|-------------|----------------------|
| `Pendiente` | Venta creada, sin enviar | Enviar a SUNAT, Anular |
| `Aceptado` | Aprobada por SUNAT | Descargar PDF/XML, Imprimir |
| `Rechazado` | Rechazada por SUNAT | Ver error, Anular |
| `ANULADO` | Venta anulada | Solo lectura |

## Próximas Mejoras

- [ ] Reimpresión de tickets
- [ ] Generación de facturas en PDF
- [ ] Notas de crédito automáticas
- [ ] Reporte de comprobantes
- [ ] Sincronización con SUNAT en tiempo real
