<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Igual que PagoController::procesar (checkout de invitado de la web publica),
// pero como endpoint JSON para que lo consuman clientes externos (cliente-web).
// Misma tabla, mismo contrato de entrada/salida, mismo comportamiento (no valida
// precios contra la BD, confia en lo que mando el carrito - igual que el original).
class PedidoInvitadoController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:150',
            'email' => 'required|email|max:100',
            'telefono' => 'required|string|max:20',
            'metodoPago' => 'required|string',
            'tipoEntrega' => 'required|in:delivery,pickup',
            'productos' => 'required|array|min:1',
            'productos.*.id' => 'required',
            'productos.*.price' => 'required|numeric|min:0',
            'productos.*.quantity' => 'required|integer|min:1',
        ]);

        $productos = $request->productos;
        $subtotal = collect($productos)->sum(fn ($p) => $p['price'] * $p['quantity']);
        $costoEnvio = $request->tipoEntrega === 'delivery' ? 0 : 0;
        $total = $subtotal + $costoEnvio;

        $codigoPedido = 'PED-' . strtoupper(substr(uniqid('', true), -8));

        $metodoPagoMap = ['yape' => 'Yape', 'plin' => 'Plin', 'tarjeta' => 'Tarjeta'];
        $tipoEntregaMap = ['delivery' => 'Envio', 'pickup' => 'Recojo'];

        DB::beginTransaction();
        try {
            $pedidoId = DB::table('pedidosweb')->insertGetId([
                'CodigoPedido' => $codigoPedido,
                'NombreCliente' => $request->nombre,
                'EmailCliente' => $request->email,
                'TelefonoCliente' => $request->telefono,
                'DireccionEnvio' => $request->direccion,
                'TipoEntrega' => $tipoEntregaMap[$request->tipoEntrega] ?? 'Envio',
                'Origen' => 'Web',
                'MetodoPago' => $metodoPagoMap[$request->metodoPago] ?? $request->metodoPago,
                'Subtotal' => $subtotal,
                'CostoEnvio' => $costoEnvio,
                'MontoTotal' => $total,
                'Estado' => 'Pendiente',
            ]);

            foreach ($productos as $p) {
                DB::table('detallepedidosweb')->insert([
                    'PedidoWebId' => $pedidoId,
                    'ProductoId' => $p['id'],
                    'Cantidad' => $p['quantity'],
                    'PrecioUnitario' => $p['price'],
                ]);

                DB::table('productos')->where('ProductoId', $p['id'])->decrement('Stock', $p['quantity']);
            }

            DB::commit();

            $comprobante = 'B001-' . str_pad($pedidoId, 6, '0', STR_PAD_LEFT);

            return response()->json([
                'ok' => true,
                'codigoPedido' => $codigoPedido,
                'pedidoId' => $pedidoId,
                'comprobante' => $comprobante,
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['ok' => false, 'error' => 'Error al guardar el pedido'], 500);
        }
    }
}
