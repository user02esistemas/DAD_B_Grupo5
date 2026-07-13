<?php

namespace App\Http\Controllers;

use App\Events\PreguntaRespondida;
use App\Models\PreguntaProducto;
use Illuminate\Http\Request;

// Panel admin: ver y responder las preguntas que hacen los clientes sobre productos
// (llegan desde la app Android / cliente-web via Api\V1\PreguntaController).
class PreguntaController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->get('search', '');
        $estado = $request->get('estado', '');
        $perPage = 15;

        $query = PreguntaProducto::query()
            ->leftJoin('productos', 'productos.ProductoId', '=', 'preguntas_productos.ProductoId')
            ->whereNull('preguntas_productos.DeletedAt')
            ->select('preguntas_productos.*', 'productos.Nombre as ProductoNombre', 'productos.Foto as ProductoFoto');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('preguntas_productos.Pregunta', 'like', "%$search%")
                    ->orWhere('preguntas_productos.ClienteNombre', 'like', "%$search%")
                    ->orWhere('productos.Nombre', 'like', "%$search%");
            });
        }

        if ($estado) {
            $query->where('preguntas_productos.Estado', $estado);
        }

        $totalPendientes = PreguntaProducto::whereNull('DeletedAt')->where('Estado', 'Pendiente')->count();
        $totalRespondidas = PreguntaProducto::whereNull('DeletedAt')->where('Estado', 'Respondida')->count();

        $paginated = $query->orderByDesc('preguntas_productos.CreatedAt')->paginate($perPage)->withQueryString();

        return response()->json(array_merge($paginated->toArray(), [
            'totalPendientes' => $totalPendientes,
            'totalRespondidas' => $totalRespondidas,
        ]));
    }

    public function responder(Request $request, int $id)
    {
        $data = $request->validate([
            'respuesta' => 'required|string|max:2000',
        ]);

        $pregunta = PreguntaProducto::whereNull('DeletedAt')->findOrFail($id);
        $pregunta->update([
            'Respuesta' => $data['respuesta'],
            'RespondidoPor' => session('nombre_completo') ?? session('username') ?? 'Staff',
            'RespondidoAt' => now(),
            'Estado' => 'Respondida',
        ]);

        broadcast(new PreguntaRespondida($pregunta->fresh()));

        return response()->json(['success' => true, 'pregunta' => $pregunta->fresh()]);
    }
}
