<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class CompraController extends Controller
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

        $query = DB::table('compras as c')
            ->leftJoin('proveedores as pr',  'pr.ProveedorId', '=', 'c.ProveedorId')
            ->leftJoin('metodopago as m',    'm.MetodoPagoId', '=', 'c.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo',      '=', 'c.TipoComprobante')
            ->select(
                'c.CompraId', 'c.Fecha', 'c.Serie', 'c.Numero', 'c.TipoComprobante',
                'c.MontoTotal', 'c.Subtotal', 'c.Igv', 'c.EstadoSunat', 'c.DeletedAt',
                'c.NumeroFacturaProveedor',
                'm.Nombre as MetodoPago', 'co.Nombre as TipoComprobanteNombre',
                'pr.RazonSocial as Proveedor'
            );

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('pr.RazonSocial', 'like', "%{$search}%")
                  ->orWhere('c.Serie',      'like', "%{$search}%")
                  ->orWhere('c.Numero',     'like', "%{$search}%")
                  ->orWhere('c.CompraId',   '=', is_numeric($search) ? (int)$search : -1);
            });
        }

        $total = $query->count();
        $data  = $query->orderByDesc('c.CompraId')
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
        $compra = DB::table('compras as c')
            ->leftJoin('proveedores as pr',  'pr.ProveedorId', '=', 'c.ProveedorId')
            ->leftJoin('metodopago as m',    'm.MetodoPagoId', '=', 'c.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo',      '=', 'c.TipoComprobante')
            ->where('c.CompraId', $id)
            ->select('c.*', 'm.Nombre as MetodoPago', 'co.Nombre as TipoComprobanteNombre', 'pr.RazonSocial as Proveedor')
            ->first();

        if (!$compra) {
            return response()->json(['ok' => false, 'message' => 'No encontrado'], 404);
        }

        $items = DB::table('detallecompras as dc')
            ->join('productos as p', 'p.ProductoId', '=', 'dc.ProductoId')
            ->where('dc.CompraId', $id)
            ->whereNull('dc.DeletedAt')
            ->select('dc.*', 'p.Nombre as Producto', 'p.Foto')
            ->get();

        return response()->json(['compra' => $compra, 'items' => $items]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'ProveedorId'              => 'required|integer',
            'TipoComprobante'          => 'required|integer',
            'MetodoPagoId'             => 'required|integer',
            'NumeroFacturaProveedor'   => 'nullable|string|max:30',
            'items'                    => 'required|array|min:1',
            'items.*.ProductoId'       => 'required|integer',
            'items.*.Cantidad'         => 'required|integer|min:1',
            'items.*.PrecioUnitario'   => 'required|numeric|min:0',
            'items.*.DescuentoPct'     => 'nullable|numeric|min:0|max:100',
        ]);

        $tipo  = (int) $request->TipoComprobante;
        $serie = 'C001';
        $last  = DB::table('compras')
            ->max(DB::raw('CAST(Numero AS UNSIGNED)')) ?? 0;
        $numero = str_pad($last + 1, 6, '0', STR_PAD_LEFT);

        $subtotal = 0;
        foreach ($request->items as $item) {
            $desc      = (float) ($item['DescuentoPct'] ?? 0);
            $subtotal += $item['PrecioUnitario'] * $item['Cantidad'] * (1 - $desc / 100);
        }
        $igv   = round($subtotal * 0.18, 2);
        $total = round($subtotal + $igv, 2);

        $compraId = DB::table('compras')->insertGetId([
            'ProveedorId'            => $request->ProveedorId,
            'TrabajadorId'           => session('trabajador_id'),
            'TipoComprobante'        => $tipo,
            'MetodoPagoId'           => $request->MetodoPagoId,
            'NumeroFacturaProveedor' => $request->NumeroFacturaProveedor,
            'Serie'                  => $serie,
            'Numero'                 => $numero,
            'Fecha'                  => now(),
            'Subtotal'               => round($subtotal, 2),
            'Igv'                    => $igv,
            'DescuentoTotal'         => 0,
            'MontoTotal'             => $total,
            'EstadoSunat'            => 'Pendiente',
            'CreatedAt'              => now(),
            'UpdatedAt'              => now(),
        ]);

        foreach ($request->items as $item) {
            $desc = (float) ($item['DescuentoPct'] ?? 0);
            $sub  = round($item['PrecioUnitario'] * $item['Cantidad'] * (1 - $desc / 100), 2);

            DB::table('detallecompras')->insert([
                'CompraId'       => $compraId,
                'ProductoId'     => $item['ProductoId'],
                'Cantidad'       => $item['Cantidad'],
                'PrecioUnitario' => $item['PrecioUnitario'],
                'DescuentoPct'   => $desc,
                'Subtotal'       => $sub,
                'CreatedAt'      => now(),
                'UpdatedAt'      => now(),
            ]);

            DB::table('productos')
                ->where('ProductoId', $item['ProductoId'])
                ->increment('Stock', $item['Cantidad']);
        }

        return response()->json(['ok' => true, 'CompraId' => $compraId]);
    }

    public function anular($id)
    {
        $compra = DB::table('compras')->where('CompraId', $id)->first();
        if (!$compra || $compra->DeletedAt) {
            return response()->json(['ok' => false, 'message' => 'Compra no encontrada o ya anulada'], 404);
        }

        $items = DB::table('detallecompras')->where('CompraId', $id)->whereNull('DeletedAt')->get();
        foreach ($items as $item) {
            DB::table('productos')
                ->where('ProductoId', $item->ProductoId)
                ->decrement('Stock', $item->Cantidad);
        }

        DB::table('compras')->where('CompraId', $id)->update([
            'DeletedAt' => now(),
            'UpdatedAt' => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    public function aprobar($id)
    {
        $compra = DB::table('compras')->where('CompraId', $id)->first();
        if (!$compra) {
            return response()->json(['ok' => false, 'message' => 'No encontrada'], 404);
        }

        DB::table('compras')->where('CompraId', $id)->update([
            'EstadoSunat' => 'Aceptado',
            'UpdatedAt'   => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    /**
     * Envía una compra a SUNAT para ser procesada
     */
    public function enviarSunat($id)
    {
        $compra = DB::table('compras')->where('CompraId', $id)->first();
        
        if (!$compra) {
            return response()->json(['ok' => false, 'message' => 'Compra no encontrada'], 404);
        }

        if ($compra->DeletedAt) {
            return response()->json(['ok' => false, 'message' => 'No se puede enviar una compra anulada'], 400);
        }

        if ($compra->EstadoSunat !== 'Pendiente') {
            return response()->json(['ok' => false, 'message' => 'Esta compra ya fue procesada'], 400);
        }

        // Obtener datos de proveedor
        $proveedor = DB::table('proveedores as pr')
            ->join('personas as p', 'p.Id', '=', 'pr.PersonaId')
            ->where('pr.ProveedorId', $compra->ProveedorId)
            ->select('p.Nombre', 'p.Apellido', 'p.NumeroDocumento', 'pr.RazonSocial')
            ->first();

        // Obtener items de la compra
        $items = DB::table('detallecompras as dc')
            ->join('productos as p', 'p.ProductoId', '=', 'dc.ProductoId')
            ->where('dc.CompraId', $id)
            ->whereNull('dc.DeletedAt')
            ->select('dc.Cantidad', 'dc.PrecioUnitario', 'p.Nombre as Descripcion', 'p.Codigo')
            ->get();

        if ($items->isEmpty()) {
            return response()->json(['ok' => false, 'message' => 'La compra no tiene items'], 400);
        }

        // Preparar datos para el servicio
        $datos = [
            'tipo_doc_cliente'    => '1', // 1=RUC (proveedor)
            'num_doc_cliente'     => $proveedor->NumeroDocumento,
            'nombre_cliente'      => $proveedor->RazonSocial ?? trim($proveedor->Nombre . ' ' . $proveedor->Apellido),
            'direccion_cliente'   => 'Lima, Perú',
            'items'               => $items->map(fn($item) => [
                'codigo'           => $item->Codigo,
                'descripcion'      => $item->Descripcion,
                'cantidad'         => $item->Cantidad,
                'precio_unitario'  => $item->PrecioUnitario,
            ])->toArray(),
        ];

        // Llamar al microservicio de facturación electrónica
        $datos['tipo_comprobante'] = $compra->TipoComprobante === '01' ? 2 : 1;
        $datos['venta_id']         = null;

        $response = $this->callFacturacionService(fn ($client) => $client->post('/comprobantes', $datos));

        if (!$response) {
            return response()->json([
                'ok'      => false,
                'message' => 'No se pudo contactar al servicio de facturación electrónica.',
            ], 502);
        }

        $resultado   = $response->json() ?? [];
        $comprobante = $resultado['comprobante'] ?? [];

        // Actualizar el estado de la compra
        if ($resultado['success'] ?? false) {
            DB::table('compras')->where('CompraId', $id)->update([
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
        $compra = DB::table('compras')->where('CompraId', $id)->first();
        
        if (!$compra) {
            return response()->json(['ok' => false, 'message' => 'Compra no encontrada'], 404);
        }

        // Si hay URL de PDF proporcionada por el servicio, redirigimos.
        if ($compra->UrlPdf) {
            return redirect($compra->UrlPdf);
        }

        // Si no hay PDF disponible desde SUNAT/Factiliza, renderiza la boleta formal (A4, no térmica)
        $compraDetalle = DB::table('compras as c')
            ->leftJoin('proveedores as pr', 'pr.ProveedorId', '=', 'c.ProveedorId')
            ->leftJoin('personas as p', 'p.Id', '=', 'pr.PersonaId')
            ->leftJoin('metodopago as m', 'm.MetodoPagoId', '=', 'c.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo', '=', 'c.TipoComprobante')
            ->where('c.CompraId', $id)
            ->select(
                'c.*',
                'm.Nombre as MetodoPago',
                'co.Nombre as TipoComprobanteNombre',
                'pr.RazonSocial as Proveedor',
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Contacto")
            )
            ->first();

        $items = DB::table('detallecompras as dc')
            ->join('productos as prod', 'prod.ProductoId', '=', 'dc.ProductoId')
            ->where('dc.CompraId', $id)
            ->whereNull('dc.DeletedAt')
            ->select('dc.*', 'prod.Nombre as Producto')
            ->get();

        if (!$compraDetalle) {
            return response()->json(['ok' => false, 'message' => 'Compra no encontrada'], 404);
        }

        // Renderiza la boleta formal (A4, no térmica)
        return response()->view('Comprobantes.Boleta.formal', ['venta' => $compraDetalle, 'items' => $items]);
    }

    /**
     * Descarga el XML del comprobante
     */
    public function descargarXml($id)
    {
        $compra = DB::table('compras')->where('CompraId', $id)->first();
        
        if (!$compra || !$compra->UrlXml) {
            return response()->json(['ok' => false, 'message' => 'XML no disponible'], 404);
        }

        return redirect($compra->UrlXml);
    }

    /**
     * Obtiene el HTML para imprimir ticket térmico
     */
    public function imprimirTicket($id)
    {
        $compra = DB::table('compras as c')
            ->leftJoin('proveedores as pr', 'pr.ProveedorId', '=', 'c.ProveedorId')
            ->leftJoin('personas as p', 'p.Id', '=', 'pr.PersonaId')
            ->leftJoin('metodopago as m', 'm.MetodoPagoId', '=', 'c.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo', '=', 'c.TipoComprobante')
            ->where('c.CompraId', $id)
            ->select(
                'c.*',
                'm.Nombre as MetodoPago',
                'co.Nombre as TipoComprobanteNombre',
                'pr.RazonSocial as Proveedor',
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Contacto")
            )
            ->first();

        if (!$compra) {
            return response()->json(['ok' => false, 'message' => 'Compra no encontrada'], 404);
        }

        if ($compra->Fecha) {
            $compra->Fecha = Carbon::parse($compra->Fecha);
        }

        $items = DB::table('detallecompras as dc')
            ->join('productos as prod', 'prod.ProductoId', '=', 'dc.ProductoId')
            ->where('dc.CompraId', $id)
            ->whereNull('dc.DeletedAt')
            ->select('dc.*', 'prod.Nombre as Producto')
            ->get();

        // Generar HTML para ticket térmico (ancho típico 80mm)
        $html = view('Comprobantes.Tickets.termico', [
            'venta' => $compra,
            'items' => $items,
        ])->render();

        return response()->json(['ok' => true, 'html' => $html]);
    }
}
