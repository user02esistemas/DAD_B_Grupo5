<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\CalificacionCreada;
use App\Http\Controllers\Controller;
use App\Models\CalificacionProducto;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Calificaciones (estrellas) de un producto. Lectura publica; calificar
// requiere cliente logueado. Un cliente solo tiene una calificacion vigente
// por producto: volver a calificar actualiza la anterior (upsert).
class CalificacionController extends Controller
{
    public function index(int $productoId)
    {
        $producto = DB::table('productos')->where('ProductoId', $productoId)->whereNull('DeletedAt')->first();
        if (!$producto) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado.'], 404);
        }

        $calificaciones = CalificacionProducto::where('ProductoId', $productoId)
            ->whereNull('DeletedAt')
            ->orderByDesc('CreatedAt')
            ->get();

        $promedio = round((float) $calificaciones->avg('Estrellas'), 1);

        return response()->json([
            'success' => true,
            'promedio' => $promedio,
            'total' => $calificaciones->count(),
            'calificaciones' => $calificaciones,
        ]);
    }

    public function store(Request $request, int $productoId)
    {
        $cliente = $request->attributes->get('cliente');

        $producto = DB::table('productos')->where('ProductoId', $productoId)->whereNull('DeletedAt')->first();
        if (!$producto) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado.'], 404);
        }

        $data = $request->validate([
            'estrellas' => 'required|integer|min:1|max:5',
            'comentario' => 'nullable|string|max:500',
        ]);

        $calificacion = CalificacionProducto::updateOrCreate(
            ['ProductoId' => $productoId, 'ClienteEmail' => $cliente['email']],
            [
                'ClienteNombre' => $cliente['nombre_completo'],
                'Estrellas' => $data['estrellas'],
                'Comentario' => $data['comentario'] ?? null,
                'DeletedAt' => null,
            ]
        );

        broadcast(new CalificacionCreada($calificacion));

        return response()->json(['success' => true, 'calificacion' => $calificacion], 201);
    }
}
