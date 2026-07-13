<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\PreguntaCreada;
use App\Http\Controllers\Controller;
use App\Models\PreguntaProducto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Preguntas de clientes sobre un producto (app Android / cliente-web).
// Lectura publica (solo api.key); crear pregunta requiere cliente logueado.
class PreguntaController extends Controller
{
    public function index(int $productoId)
    {
        $producto = DB::table('productos')->where('ProductoId', $productoId)->whereNull('DeletedAt')->first();
        if (!$producto) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado.'], 404);
        }

        $preguntas = PreguntaProducto::where('ProductoId', $productoId)
            ->whereNull('DeletedAt')
            ->orderByDesc('CreatedAt')
            ->get();

        return response()->json(['success' => true, 'preguntas' => $preguntas]);
    }

    public function store(Request $request, int $productoId)
    {
        $cliente = $request->attributes->get('cliente');

        $producto = DB::table('productos')->where('ProductoId', $productoId)->whereNull('DeletedAt')->first();
        if (!$producto) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado.'], 404);
        }

        $data = $request->validate([
            'pregunta' => 'required|string|max:500',
        ]);

        $pregunta = PreguntaProducto::create([
            'ProductoId' => $productoId,
            'ClienteEmail' => $cliente['email'],
            'ClienteNombre' => $cliente['nombre_completo'],
            'Pregunta' => $data['pregunta'],
            'Estado' => 'Pendiente',
        ]);

        broadcast(new PreguntaCreada($pregunta));

        return response()->json(['success' => true, 'pregunta' => $pregunta], 201);
    }
}
