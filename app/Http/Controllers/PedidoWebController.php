<?php

namespace App\Http\Controllers;

use App\Events\PedidoActualizado;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PedidoWebController extends Controller
{
    private function baseQuery()
    {
        return DB::table('pedidosweb as pw')
            ->whereNull('pw.DeletedAt')
            ->select(
                'pw.PedidoWebId',
                'pw.CodigoPedido',
                'pw.Fecha',
                'pw.NombreCliente',
                'pw.EmailCliente',
                'pw.TelefonoCliente',
                'pw.DireccionEnvio',
                'pw.TipoEntrega',
                'pw.Origen',
                'pw.Estado',
                'pw.EnviadoAt',
                'pw.EntregadoAt',
                'pw.Subtotal',
                'pw.CostoEnvio',
                'pw.MontoTotal',
                'pw.MetodoPago',
                'pw.Notas',
                'pw.VentaId',
                'pw.CreatedAt'
            )
            ->orderByDesc('pw.PedidoWebId');
    }

    public function index(Request $request)
    {
        $q      = $this->baseQuery();
        $search = $request->get('search', '');
        $estado = $request->get('estado', '');
        $tipo   = $request->get('tipo', '');
        $origen = $request->get('origen', '');

        if ($search) {
            $s = '%' . $search . '%';
            $q->where(fn ($sub) =>
                $sub->where('pw.CodigoPedido', 'like', $s)
                    ->orWhere('pw.NombreCliente', 'like', $s)
                    ->orWhere('pw.EmailCliente', 'like', $s)
                    ->orWhere('pw.TelefonoCliente', 'like', $s)
            );
        }

        if ($estado) {
            $q->where('pw.Estado', $estado);
        }

        if ($tipo) {
            $q->where('pw.TipoEntrega', $tipo);
        }

        if ($origen) {
            $q->where('pw.Origen', $origen);
        }

        $statsBase = fn () => DB::table('pedidosweb')
            ->whereNull('DeletedAt')
            ->when($tipo, fn ($query) => $query->where('TipoEntrega', $tipo))
            ->when($origen, fn ($query) => $query->where('Origen', $origen));

        $stats = [
            'total'       => (clone $statsBase())->count(),
            'pendientes'  => (clone $statsBase())->where('Estado', 'Pendiente')->count(),
            'enProceso'   => (clone $statsBase())->whereIn('Estado', ['Confirmado', 'En Preparación', 'Listo para Envío', 'Listo para Recoger'])->count(),
            'entregados'  => (clone $statsBase())->where('Estado', 'Entregado')->count(),
            'cancelados'  => (clone $statsBase())->where('Estado', 'Cancelado')->count(),
            'totalVentas' => (float) (clone $statsBase())->whereNotIn('Estado', ['Cancelado'])->sum('MontoTotal'),
            'porApp'      => (clone $statsBase())->where('Origen', 'App')->count(),
            'porWeb'      => (clone $statsBase())->where('Origen', 'Web')->count(),
        ];

        $paginated = $q->paginate(12);

        return response()->json(array_merge($paginated->toArray(), ['stats' => $stats]));
    }

    public function show(int $id)
    {
        $pedido = DB::table('pedidosweb as pw')
            ->whereNull('pw.DeletedAt')
            ->where('pw.PedidoWebId', $id)
            ->select(
                'pw.PedidoWebId',
                'pw.CodigoPedido',
                'pw.Fecha',
                'pw.NombreCliente',
                'pw.EmailCliente',
                'pw.TelefonoCliente',
                'pw.DireccionEnvio',
                'pw.TipoEntrega',
                'pw.Origen',
                'pw.Estado',
                'pw.EnviadoAt',
                'pw.EntregadoAt',
                'pw.Subtotal',
                'pw.CostoEnvio',
                'pw.MontoTotal',
                'pw.MetodoPago',
                'pw.Notas',
                'pw.VentaId',
                'pw.CreatedAt'
            )
            ->first();

        if (!$pedido) {
            return response()->json(['message' => 'Pedido no encontrado.'], 404);
        }

        $detalles = DB::table('detallepedidosweb as dp')
            ->join('productos as p', 'dp.ProductoId', '=', 'p.ProductoId')
            ->where('dp.PedidoWebId', $id)
            ->whereNull('dp.DeletedAt')
            ->select(
                'dp.DetallePedidoWebId',
                'dp.ProductoId',
                'dp.Cantidad',
                'dp.PrecioUnitario',
                'dp.Subtotal',
                'p.Nombre as NombreProducto',
                'p.Foto',
                'p.Marca'
            )
            ->get();

        return response()->json(['pedido' => $pedido, 'detalles' => $detalles]);
    }

    public function cambiarEstado(Request $request, int $id)
    {
        $estadosValidos = [
            'Pendiente',
            'Confirmado',
            'En Preparación',
            'Listo para Envío',
            'Enviado',
            'Listo para Recoger',
            'Entregado',
            'Cancelado',
        ];

        $request->validate([
            'estado' => 'required|in:' . implode(',', $estadosValidos),
        ]);

        $pedido = DB::table('pedidosweb')->where('PedidoWebId', $id)->whereNull('DeletedAt')->first();

        if (!$pedido) {
            return response()->json(['success' => false, 'message' => 'Pedido no encontrado.'], 404);
        }

        $cambios = [
            'Estado'    => $request->estado,
            'UpdatedAt' => now(),
        ];

        if ($request->estado === 'Enviado' && !$pedido->EnviadoAt) {
            $cambios['EnviadoAt'] = now();
        }
        if ($request->estado === 'Entregado' && !$pedido->EntregadoAt) {
            $cambios['EntregadoAt'] = now();
        }

        DB::table('pedidosweb')->where('PedidoWebId', $id)->update($cambios);

        $actualizado = DB::table('pedidosweb')->where('PedidoWebId', $id)->first();
        broadcast(new PedidoActualizado($actualizado));

        return response()->json(['success' => true, 'message' => 'Estado actualizado correctamente.']);
    }
}
