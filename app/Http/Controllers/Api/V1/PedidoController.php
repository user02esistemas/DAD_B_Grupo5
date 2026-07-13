<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Version API (JSON, con login de cliente) del mismo flujo que ya existe en
// PagoController::procesar para la web. Usa las tablas reales pedidosweb/detallepedidosweb.
// ClienteId se deja null a proposito: el cliente autenticado (JWT de auth-service) no
// tiene por que existir en la tabla `clientes` interna del monolito (son identidades
// distintas); se identifica al dueño del pedido por EmailCliente.
class PedidoController extends Controller
{
    public function store(Request $request)
    {
        $cliente = $request->attributes->get('cliente');

        $data = $request->validate([
            'telefono' => 'required|string|max:20',
            'direccion_envio' => 'required|string|max:255',
            'tipo_entrega' => 'required|in:Envio,Recojo',
            'metodo_pago' => 'required|string|max:50',
            'items' => 'required|array|min:1',
            'items.*.producto_id' => 'required|integer',
            'items.*.cantidad' => 'required|integer|min:1',
        ]);

        $pedidoId = DB::transaction(function () use ($cliente, $data) {
            $subtotal = 0;
            $lineas = [];

            foreach ($data['items'] as $item) {
                $producto = DB::table('productos')
                    ->where('ProductoId', $item['producto_id'])
                    ->where('Estado', 'Activo')
                    ->whereNull('DeletedAt')
                    ->lockForUpdate()
                    ->first();

                if (!$producto) {
                    throw ValidationException::withMessages([
                        'items' => "Producto {$item['producto_id']} no disponible.",
                    ]);
                }
                if ($producto->Stock < $item['cantidad']) {
                    throw ValidationException::withMessages([
                        'items' => "Stock insuficiente para {$producto->Nombre}.",
                    ]);
                }

                $subtotal += $producto->Precio * $item['cantidad'];
                $lineas[] = ['producto' => $producto, 'cantidad' => $item['cantidad']];
            }

            $codigoPedido = 'PED-' . strtoupper(substr(uniqid('', true), -8));

            $pedidoId = DB::table('pedidosweb')->insertGetId([
                'CodigoPedido' => $codigoPedido,
                'NombreCliente' => $cliente['nombre_completo'],
                'EmailCliente' => $cliente['email'],
                'TelefonoCliente' => $data['telefono'],
                'DireccionEnvio' => $data['direccion_envio'],
                'TipoEntrega' => $data['tipo_entrega'],
                'Origen' => 'App',
                'MetodoPago' => $data['metodo_pago'],
                'Subtotal' => $subtotal,
                'CostoEnvio' => 0,
                'MontoTotal' => $subtotal,
                'Estado' => 'Pendiente',
            ]);

            foreach ($lineas as $linea) {
                DB::table('detallepedidosweb')->insert([
                    'PedidoWebId' => $pedidoId,
                    'ProductoId' => $linea['producto']->ProductoId,
                    'Cantidad' => $linea['cantidad'],
                    'PrecioUnitario' => $linea['producto']->Precio,
                ]);

                DB::table('productos')
                    ->where('ProductoId', $linea['producto']->ProductoId)
                    ->decrement('Stock', $linea['cantidad']);
            }

            return $pedidoId;
        });

        $pedido = DB::table('pedidosweb')->where('PedidoWebId', $pedidoId)->first();
        $detalles = DB::table('detallepedidosweb as d')
            ->join('productos as p', 'd.ProductoId', '=', 'p.ProductoId')
            ->where('d.PedidoWebId', $pedidoId)
            ->select('d.*', 'p.Nombre as ProductoNombre')
            ->get();

        return response()->json([
            'success' => true,
            'pedido' => $pedido,
            'detalles' => $detalles,
        ], 201);
    }

    public function index(Request $request)
    {
        $cliente = $request->attributes->get('cliente');

        $pedidos = DB::table('pedidosweb')
            ->where('EmailCliente', $cliente['email'])
            ->whereNull('DeletedAt')
            ->orderByDesc('CreatedAt')
            ->get();

        $detallesPorPedido = DB::table('detallepedidosweb as d')
            ->join('productos as p', 'd.ProductoId', '=', 'p.ProductoId')
            ->whereIn('d.PedidoWebId', $pedidos->pluck('PedidoWebId'))
            ->select('d.*', 'p.Nombre as ProductoNombre', 'p.Foto as ProductoFoto')
            ->get()
            ->groupBy('PedidoWebId');

        $pedidos->transform(function ($pedido) use ($detallesPorPedido) {
            $pedido->detalles = $detallesPorPedido->get($pedido->PedidoWebId, collect())->values();
            return $pedido;
        });

        return response()->json(['success' => true, 'pedidos' => $pedidos]);
    }

    public function comprobante(Request $request, int $id)
    {
        $cliente = $request->attributes->get('cliente');

        $pedido = DB::table('pedidosweb')
            ->where('PedidoWebId', $id)
            ->where('EmailCliente', $cliente['email'])
            ->whereNull('DeletedAt')
            ->first();

        if (!$pedido) {
            return response()->json(['success' => false, 'message' => 'Pedido no encontrado.'], 404);
        }

        $detalles = DB::table('detallepedidosweb as d')
            ->join('productos as p', 'd.ProductoId', '=', 'p.ProductoId')
            ->where('d.PedidoWebId', $id)
            ->select('d.*', 'p.Nombre as ProductoNombre')
            ->get();

        return Pdf::loadView('Comprobantes.PedidoWeb.boleta', [
            'pedido' => $pedido,
            'detalles' => $detalles,
        ])->setPaper('a4')->stream("{$pedido->CodigoPedido}.pdf");
    }
}
