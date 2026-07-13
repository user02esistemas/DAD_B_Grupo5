<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;

class VentaController extends Controller
{
    private function facturacionClient()
    {
        return Http::withHeaders([
                'X-API-Key' => config('services.facturacion_service.api_key'),
            ])
            ->baseUrl(rtrim(config('services.facturacion_service.url'), '/') . '/api/v1')
            ->timeout(30);
    }

    /**
     * Llama al microservicio de facturación y traduce fallos de red/servidor
     * a una respuesta 502 explícita en vez de dejar una excepción sin capturar.
     */
    private function callFacturacionService(callable $call)
    {
        try {
            $response = $call($this->facturacionClient());
        } catch (ConnectionException $e) {
            Log::error('facturacion-service no responde.', ['error' => $e->getMessage()]);
            return null;
        }

        return $response->serverError() ? null : $response;
    }

    public function index(Request $request)
    {
        $search  = trim($request->get('search', ''));
        $page    = max(1, (int) $request->get('page', 1));
        $perPage = 10;

        $query = DB::table('ventas as v')
            ->leftJoin('clientes as c',    'c.ClienteId',    '=', 'v.ClienteId')
            ->leftJoin('personas as p',    'p.Id',           '=', 'c.PersonaId')
            ->leftJoin('metodopago as m',  'm.MetodoPagoId', '=', 'v.MetodoPagoId')
            ->leftJoin('comprobantes as co','co.Codigo',      '=', 'v.TipoComprobante')
            ->select(
                'v.VentaId', 'v.Fecha', 'v.Serie', 'v.Numero', 'v.TipoComprobante',
                'v.MontoTotal', 'v.Subtotal', 'v.Igv', 'v.EstadoSunat', 'v.DeletedAt',
                'm.Nombre as MetodoPago', 'co.Nombre as TipoComprobanteNombre',
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Cliente")
            );

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('p.Nombre',   'like', "%{$search}%")
                  ->orWhere('p.Apellido','like', "%{$search}%")
                  ->orWhere('v.Serie',   'like', "%{$search}%")
                  ->orWhere('v.Numero',  'like', "%{$search}%")
                  ->orWhere('v.VentaId', '=', is_numeric($search) ? (int)$search : -1);
            });
        }

        $total = $query->count();
        $data  = $query->orderByDesc('v.VentaId')
                       ->offset(($page - 1) * $perPage)
                       ->limit($perPage)
                       ->get();

        return response()->json([
            'data'         => $data,
            'total'        => $total,
            'current_page' => $page,
            'last_page'    => max(1, (int) ceil($total / $perPage)),
        ]);
    }

    public function show($id)
    {
        $venta = DB::table('ventas as v')
            ->leftJoin('clientes as c',    'c.ClienteId',    '=', 'v.ClienteId')
            ->leftJoin('personas as p',    'p.Id',           '=', 'c.PersonaId')
            ->leftJoin('usuarios as u',    'u.Id',           '=', 'v.UsuarioId')
            ->leftJoin('personas as pv',   'pv.Id',          '=', 'u.PersonaId')
            ->leftJoin('metodopago as m',  'm.MetodoPagoId', '=', 'v.MetodoPagoId')
            ->leftJoin('comprobantes as co','co.Codigo',      '=', 'v.TipoComprobante')
            ->where('v.VentaId', $id)
            ->select(
                'v.*', 'm.Nombre as MetodoPago', 'co.Nombre as TipoComprobanteNombre',
                'u.NombreUsuario as UsuarioVendedor',
                DB::raw("TRIM(CONCAT(COALESCE(pv.Nombre,''),' ',COALESCE(pv.Apellido,''))) as Vendedor"),
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Cliente")
            )
            ->first();

        if (!$venta) {
            return response()->json(['ok' => false, 'message' => 'No encontrado'], 404);
        }

        $items = DB::table('detalleventas as dv')
            ->join('productos as prod', 'prod.ProductoId', '=', 'dv.ProductoId')
            ->where('dv.VentaId', $id)
            ->whereNull('dv.DeletedAt')
            ->select(
                'dv.*', 'prod.Nombre as Producto', 'prod.Foto',
                DB::raw('(dv.Cantidad * dv.PrecioUnitario * (1 - COALESCE(dv.DescuentoPct, 0) / 100)) as SubtotalCalculado')
            )
            ->get();

        return response()->json(['venta' => $venta, 'items' => $items]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'ClienteId'            => 'required|integer',
            'TipoComprobante'      => 'required|integer',
            'MetodoPagoId'         => 'required|integer',
            'NumeroOperacion'      => 'nullable|string|max:100',
            'CotizacionId'         => 'nullable|integer',
            'items'                => 'required|array|min:1',
            'items.*.ProductoId'   => 'required|integer|distinct',
            'items.*.Cantidad'     => 'required|integer|min:1',
            'items.*.PrecioUnitario' => 'nullable|numeric|min:0.01',
            'items.*.DescuentoPct' => 'nullable|numeric|min:0|max:100',
        ]);

        $userId = (int) session('user_id');
        if (!$userId) {
            return response()->json(['message' => 'La sesión del vendedor ha expirado.'], 401);
        }

        $clienteValido = DB::table('clientes')
            ->where('ClienteId', $validated['ClienteId'])
            ->where('Estado', 'Activo')
            ->whereNull('DeletedAt')
            ->exists();

        if (!$clienteValido) {
            throw ValidationException::withMessages(['ClienteId' => 'El cliente seleccionado no está disponible.']);
        }

        $metodo = DB::table('metodopago')
            ->where('MetodoPagoId', $validated['MetodoPagoId'])
            ->whereNull('DeletedAt')
            ->first();

        if (!$metodo) {
            throw ValidationException::withMessages(['MetodoPagoId' => 'El método de pago seleccionado no es válido.']);
        }

        $nombreMetodo = Str::lower(Str::ascii($metodo->Nombre ?? ''));
        if (str_contains($nombreMetodo, 'credito')
            || str_contains($nombreMetodo, 'fiado')
            || str_contains($nombreMetodo, 'parcial')) {
            throw ValidationException::withMessages([
                'MetodoPagoId' => 'MeggaMusic solo registra ventas pagadas en su totalidad.',
            ]);
        }

        $requiereOperacion = in_array($nombreMetodo, ['yape', 'plin'], true)
            || str_contains($nombreMetodo, 'transferencia');
        $numeroOperacion = trim((string) ($validated['NumeroOperacion'] ?? ''));

        if ($requiereOperacion && $numeroOperacion === '') {
            throw ValidationException::withMessages([
                'NumeroOperacion' => 'Ingrese el número de operación para este método de pago.',
            ]);
        }

        $resultado = DB::transaction(function () use ($validated, $userId, $numeroOperacion) {
            $clienteId = (int) $validated['ClienteId'];
            $cotizacion = null;
            $itemsVenta = $validated['items'];

            if (!empty($validated['CotizacionId'])) {
                $cotizacion = DB::table('cotizaciones')
                    ->where('id', (int) $validated['CotizacionId'])
                    ->lockForUpdate()
                    ->first();

                if (!$cotizacion) {
                    throw ValidationException::withMessages([
                        'CotizacionId' => 'La cotizacion seleccionada no existe.',
                    ]);
                }

                if (!in_array($cotizacion->estado, ['Pendiente', 'Enviada', 'Aceptada'], true)
                    || $cotizacion->venta_id !== null) {
                    throw ValidationException::withMessages([
                        'CotizacionId' => 'Esta cotizacion no se puede convertir en venta.',
                    ]);
                }

                if ((int) $cotizacion->cliente_id !== $clienteId) {
                    throw ValidationException::withMessages([
                        'ClienteId' => 'El cliente no coincide con la cotizacion.',
                    ]);
                }

                $itemsVenta = DB::table('cotizacion_detalles')
                    ->where('cotizacion_id', $cotizacion->id)
                    ->get()
                    ->map(fn ($detalle) => [
                        'ProductoId' => (int) $detalle->producto_id,
                        'Cantidad' => (int) $detalle->cantidad,
                        'PrecioUnitario' => (float) $detalle->precio_unitario,
                        'DescuentoPct' => (float) $detalle->descuento,
                    ])
                    ->all();

                if (empty($itemsVenta)) {
                    throw ValidationException::withMessages([
                        'CotizacionId' => 'La cotizacion no tiene productos.',
                    ]);
                }
            }

            $productoIds = collect($itemsVenta)->pluck('ProductoId')->map(fn ($id) => (int) $id)->all();
            $productos = DB::table('productos')
                ->whereIn('ProductoId', $productoIds)
                ->whereNull('DeletedAt')
                ->lockForUpdate()
                ->get()
                ->keyBy('ProductoId');

            $detalles = [];
            $totalAntesDescuento = 0;
            $totalConIgv = 0;

            foreach ($itemsVenta as $item) {
                $producto = $productos->get((int) $item['ProductoId']);
                $cantidad = (int) $item['Cantidad'];
                $descuento = (float) ($item['DescuentoPct'] ?? 0);

                if (!$producto || $producto->Estado !== 'Activo') {
                    throw ValidationException::withMessages([
                        'items' => 'Uno de los productos ya no está disponible.',
                    ]);
                }

                if ($cantidad > (int) $producto->Stock) {
                    throw ValidationException::withMessages([
                        'items' => "Stock insuficiente para {$producto->Nombre}. Disponible: {$producto->Stock}.",
                    ]);
                }

                $precio = $cotizacion
                    ? (float) $item['PrecioUnitario']
                    : (float) $producto->Precio;
                $bruto = $precio * $cantidad;
                $importe = $bruto * (1 - $descuento / 100);
                $totalAntesDescuento += $bruto;
                $totalConIgv += $importe;
                $detalles[] = compact('producto', 'cantidad', 'descuento', 'precio');
            }

            $total = round($totalConIgv, 2);
            if ($total <= 0) {
                throw ValidationException::withMessages(['items' => 'El total de la venta debe ser mayor a cero.']);
            }

            $tipo = (int) $validated['TipoComprobante'];
            $comprobanteValido = DB::table('comprobantes')->where('Codigo', $tipo)->exists();
            if (!$comprobanteValido) {
                throw ValidationException::withMessages(['TipoComprobante' => 'El comprobante seleccionado no es válido.']);
            }

            $serie = $tipo === 2 ? 'F001' : 'B001';
            $last = DB::table('ventas')
                ->where('TipoComprobante', $tipo)
                ->max(DB::raw('CAST(Numero AS UNSIGNED)')) ?? 0;
            $numero = str_pad($last + 1, 6, '0', STR_PAD_LEFT);
            $subtotal = round($total / 1.18, 2);
            $igv = round($total - $subtotal, 2);
            $descuentoTotal = round($totalAntesDescuento - $total, 2);

            $trabajadorId = DB::table('usuarios as u')
                ->leftJoin('trabajadores as t', function ($join) {
                    $join->on('t.PersonaId', '=', 'u.PersonaId')->whereNull('t.DeletedAt');
                })
                ->where('u.Id', $userId)
                ->value('t.TrabajadorId');

            $ventaId = DB::table('ventas')->insertGetId([
                'ClienteId' => $clienteId,
                'TrabajadorId' => $trabajadorId,
                'UsuarioId' => $userId,
                'TipoComprobante' => $tipo,
                'MetodoPagoId' => $validated['MetodoPagoId'],
                'NumeroOperacion' => $numeroOperacion !== '' ? $numeroOperacion : null,
                'Serie' => $serie,
                'Numero' => $numero,
                'Fecha' => now(),
                'Subtotal' => $subtotal,
                'Igv' => $igv,
                'DescuentoTotal' => $descuentoTotal,
                'MontoTotal' => $total,
                'EstadoSunat' => 'Pendiente',
                'CreatedAt' => now(),
                'UpdatedAt' => now(),
            ]);

            foreach ($detalles as $detalle) {
                DB::table('detalleventas')->insert([
                    'VentaId' => $ventaId,
                    'ProductoId' => $detalle['producto']->ProductoId,
                    'Cantidad' => $detalle['cantidad'],
                    'PrecioUnitario' => $detalle['precio'],
                    'DescuentoPct' => $detalle['descuento'],
                    'CreatedAt' => now(),
                    'UpdatedAt' => now(),
                ]);

                DB::table('productos')
                    ->where('ProductoId', $detalle['producto']->ProductoId)
                    ->decrement('Stock', $detalle['cantidad']);
            }

            if ($cotizacion) {
                DB::table('cotizaciones')->where('id', $cotizacion->id)->update([
                    'estado' => 'Convertida en venta',
                    'venta_id' => $ventaId,
                    'updated_at' => now(),
                ]);
            }

            return compact('ventaId', 'serie', 'numero', 'total');
        }, 3);

        return response()->json([
            'ok' => true,
            'VentaId' => $resultado['ventaId'],
            'Serie' => $resultado['serie'],
            'Numero' => $resultado['numero'],
            'MontoTotal' => $resultado['total'],
            'pdf_url' => "/api/admin/ventas/{$resultado['ventaId']}/pdf",
            'ticket_url' => "/api/admin/ventas/{$resultado['ventaId']}/ticket",
        ]);
    }

    public function anular($id)
    {
        $venta = DB::table('ventas')->where('VentaId', $id)->first();
        if (!$venta || $venta->DeletedAt) {
            return response()->json(['ok' => false, 'message' => 'Venta no encontrada o ya anulada'], 404);
        }

        $items = DB::table('detalleventas')->where('VentaId', $id)->whereNull('DeletedAt')->get();
        foreach ($items as $item) {
            DB::table('productos')
                ->where('ProductoId', $item->ProductoId)
                ->increment('Stock', $item->Cantidad);
        }

        DB::table('ventas')->where('VentaId', $id)->update([
            'DeletedAt' => now(),
            'UpdatedAt' => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    public function clientesBuscar(Request $request)
    {
        $q = trim($request->get('q', ''));
        $clientes = DB::table('clientes as c')
            ->join('personas as p', 'p.Id', '=', 'c.PersonaId')
            ->whereNull('c.DeletedAt')
            ->where('c.Estado', 'Activo')
            ->where(function ($query) use ($q) {
                $query->where('p.Nombre',          'like', "%{$q}%")
                      ->orWhere('p.Apellido',       'like', "%{$q}%")
                      ->orWhere('p.NumeroDocumento','like', "%{$q}%");
            })
            ->select('c.ClienteId', 'p.Nombre', 'p.Apellido', 'p.NumeroDocumento', 'p.Telefono', 'p.Email')
            ->limit(10)
            ->get()
            ->map(fn($c) => [
                'ClienteId' => $c->ClienteId,
                'Nombre'    => trim($c->Nombre . ' ' . $c->Apellido),
                'Documento' => $c->NumeroDocumento,
                'Telefono'  => $c->Telefono,
                'Email'     => $c->Email,
            ]);

        return response()->json($clientes);
    }

    public function metodos()
    {
        return response()->json(
            DB::table('metodopago')->whereNull('DeletedAt')->get(['MetodoPagoId', 'Nombre'])
        );
    }

    /**
     * Envía una venta a SUNAT para ser procesada
     */
    public function enviarSunat($id)
    {
        $venta = DB::table('ventas')->where('VentaId', $id)->first();
        
        if (!$venta) {
            return response()->json(['ok' => false, 'message' => 'Venta no encontrada'], 404);
        }

        if ($venta->DeletedAt) {
            return response()->json(['ok' => false, 'message' => 'No se puede enviar una venta anulada'], 400);
        }

        if ($venta->EstadoSunat !== 'Pendiente') {
            return response()->json(['ok' => false, 'message' => 'Esta venta ya fue procesada'], 400);
        }

        // Obtener datos de cliente
        $cliente = DB::table('clientes as c')
            ->join('personas as p', 'p.Id', '=', 'c.PersonaId')
            ->where('c.ClienteId', $venta->ClienteId)
            ->select('p.Nombre', 'p.Apellido', 'p.NumeroDocumento')
            ->first();

        // Obtener items de la venta
        $items = DB::table('detalleventas as dv')
            ->join('productos as p', 'p.ProductoId', '=', 'dv.ProductoId')
            ->where('dv.VentaId', $id)
            ->whereNull('dv.DeletedAt')
            ->select('dv.Cantidad', 'dv.PrecioUnitario', 'p.Nombre as Descripcion', 'p.Codigo')
            ->get();

        if ($items->isEmpty()) {
            return response()->json(['ok' => false, 'message' => 'La venta no tiene items'], 400);
        }

        // Preparar datos para el servicio
        $datos = [
            'tipo_doc_cliente'    => '1', // 1=RUC, 6=DNI (ajustar según sea necesario)
            'num_doc_cliente'     => $cliente->NumeroDocumento,
            'nombre_cliente'      => trim($cliente->Nombre . ' ' . $cliente->Apellido),
            'direccion_cliente'   => 'Lima, Perú',
            'items'               => $items->map(fn($item) => [
                'codigo'           => $item->Codigo,
                'descripcion'      => $item->Descripcion,
                'cantidad'         => $item->Cantidad,
                'precio_unitario'  => $item->PrecioUnitario,
            ])->toArray(),
        ];

        // Llamar al microservicio de facturación electrónica
        $datos['tipo_comprobante'] = $venta->TipoComprobante === '01' ? 2 : 1;
        $datos['venta_id']         = $id;

        $response = $this->callFacturacionService(fn ($client) => $client->post('/comprobantes', $datos));

        if (!$response) {
            return response()->json([
                'ok'      => false,
                'message' => 'No se pudo contactar al servicio de facturación electrónica.',
            ], 502);
        }

        $resultado   = $response->json() ?? [];
        $comprobante = $resultado['comprobante'] ?? [];

        // Actualizar el estado de la venta
        if ($resultado['success'] ?? false) {
            DB::table('ventas')->where('VentaId', $id)->update([
                'EstadoSunat'     => $comprobante['Estado'] ?? 'Aceptado',
                'UrlPdf'          => $resultado['url_pdf'] ?? null,
                'UrlXml'          => $resultado['url_xml'] ?? null,
                'UpdatedAt'       => now(),
            ]);

            return response()->json([
                'ok'      => true,
                'message' => 'Comprobante enviado a SUNAT correctamente',
                'estado'  => $comprobante['Estado'] ?? null,
                'url_pdf' => $resultado['url_pdf'] ?? null,
            ]);
        } else {
            return response()->json([
                'ok'      => false,
                'message' => 'Error al enviar a SUNAT',
                'error'   => $resultado['mensaje'] ?? 'Error desconocido',
            ], 400);
        }
    }

    /**
     * Descarga el PDF del comprobante
     */
    public function descargarPdf($id)
    {
        $venta = DB::table('ventas')->where('VentaId', $id)->first();
        
        if (!$venta) {
            return response()->json(['ok' => false, 'message' => 'Venta no encontrada'], 404);
        }

        // Si hay URL de PDF proporcionada por el servicio, redirigimos.
        if ($venta->UrlPdf) {
            return redirect($venta->UrlPdf);
        }

        // Si no hay PDF disponible desde SUNAT/Factiliza, renderiza la vista formal (boleta/factura A4)
        $ventaDetalle = DB::table('ventas as v')
            ->leftJoin('clientes as c', 'c.ClienteId', '=', 'v.ClienteId')
            ->leftJoin('personas as p', 'p.Id', '=', 'c.PersonaId')
            ->leftJoin('usuarios as u', 'u.Id', '=', 'v.UsuarioId')
            ->leftJoin('personas as pv', 'pv.Id', '=', 'u.PersonaId')
            ->leftJoin('metodopago as m', 'm.MetodoPagoId', '=', 'v.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo', '=', 'v.TipoComprobante')
            ->where('v.VentaId', $id)
            ->select(
                'v.*',
                'm.Nombre as MetodoPago',
                'co.Nombre as TipoComprobanteNombre',
                'u.NombreUsuario as UsuarioVendedor',
                DB::raw("TRIM(CONCAT(COALESCE(pv.Nombre,''),' ',COALESCE(pv.Apellido,''))) as Vendedor"),
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Cliente")
            )
            ->first();

        $items = DB::table('detalleventas as dv')
            ->join('productos as prod', 'prod.ProductoId', '=', 'dv.ProductoId')
            ->where('dv.VentaId', $id)
            ->whereNull('dv.DeletedAt')
            ->select(
                'dv.*', 'prod.Nombre as Producto',
                DB::raw('(dv.Cantidad * dv.PrecioUnitario * (1 - COALESCE(dv.DescuentoPct, 0) / 100)) as SubtotalCalculado')
            )
            ->get();

        if (!$ventaDetalle) {
            return response()->json(['ok' => false, 'message' => 'Venta no encontrada'], 404);
        }

        // Renderiza la boleta formal (A4, no térmica)
        return response()->view('Comprobantes.Boleta.formal', ['venta' => $ventaDetalle, 'items' => $items]);
    }

    /**
     * Descarga el XML del comprobante
     */
    public function descargarXml($id)
    {
        $venta = DB::table('ventas')->where('VentaId', $id)->first();
        
        if (!$venta || !$venta->UrlXml) {
            return response()->json(['ok' => false, 'message' => 'XML no disponible'], 404);
        }

        return redirect($venta->UrlXml);
    }

    /**
     * Obtiene el HTML para imprimir ticket térmico
     */
    public function imprimirTicket($id)
    {
        $venta = DB::table('ventas as v')
            ->leftJoin('clientes as c', 'c.ClienteId', '=', 'v.ClienteId')
            ->leftJoin('personas as p', 'p.Id', '=', 'c.PersonaId')
            ->leftJoin('usuarios as u', 'u.Id', '=', 'v.UsuarioId')
            ->leftJoin('personas as pv', 'pv.Id', '=', 'u.PersonaId')
            ->leftJoin('metodopago as m', 'm.MetodoPagoId', '=', 'v.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo', '=', 'v.TipoComprobante')
            ->where('v.VentaId', $id)
            ->select(
                'v.*',
                'm.Nombre as MetodoPago',
                'co.Nombre as TipoComprobanteNombre',
                'u.NombreUsuario as UsuarioVendedor',
                DB::raw("TRIM(CONCAT(COALESCE(pv.Nombre,''),' ',COALESCE(pv.Apellido,''))) as Vendedor"),
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Cliente")
            )
            ->first();

        if (!$venta) {
            return response()->json(['ok' => false, 'message' => 'Venta no encontrada'], 404);
        }

        if ($venta->Fecha) {
            $venta->Fecha = Carbon::parse($venta->Fecha);
        }

        $items = DB::table('detalleventas as dv')
            ->join('productos as prod', 'prod.ProductoId', '=', 'dv.ProductoId')
            ->where('dv.VentaId', $id)
            ->whereNull('dv.DeletedAt')
            ->select(
                'dv.*', 'prod.Nombre as Producto',
                DB::raw('(dv.Cantidad * dv.PrecioUnitario * (1 - COALESCE(dv.DescuentoPct, 0) / 100)) as SubtotalCalculado')
            )
            ->get();

        // Generar HTML para ticket térmico (ancho típico 80mm)
        $html = view('Comprobantes.Tickets.termico', [
            'venta' => $venta,
            'items' => $items,
        ])->render();

        return response()->json(['ok' => true, 'html' => $html]);
    }

    /**
     * Endpoint de DEBUG para probar Factiliza
     */
    public function factilizaDebug(\Illuminate\Http\Request $request)
    {
        $response = $this->callFacturacionService(fn ($client) => $client->post('/debug/factiliza-test'));

        if (!$response) {
            return response()->json([
                'ok'      => false,
                'message' => 'No se pudo contactar al servicio de facturación electrónica.',
            ], 502);
        }

        return response()->json([
            'resultado'          => $response->json(),
            'facturacion_service' => config('services.facturacion_service.url'),
        ]);
    }
}
