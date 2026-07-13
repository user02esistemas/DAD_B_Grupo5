<?php

namespace App\Http\Controllers;

use App\Models\CalificacionProducto;
use Illuminate\Http\Request;

// Panel admin: ver (y moderar) las calificaciones por estrellas que dejan los
// clientes sobre productos.
class CalificacionController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->get('search', '');
        $estrellas = $request->get('estrellas', '');
        $perPage = 15;

        $query = CalificacionProducto::query()
            ->leftJoin('productos', 'productos.ProductoId', '=', 'calificaciones_productos.ProductoId')
            ->whereNull('calificaciones_productos.DeletedAt')
            ->select('calificaciones_productos.*', 'productos.Nombre as ProductoNombre');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('calificaciones_productos.ClienteNombre', 'like', "%$search%")
                    ->orWhere('calificaciones_productos.Comentario', 'like', "%$search%")
                    ->orWhere('productos.Nombre', 'like', "%$search%");
            });
        }

        if ($estrellas) {
            $query->where('calificaciones_productos.Estrellas', (int) $estrellas);
        }

        $promedioGeneral = (float) CalificacionProducto::whereNull('DeletedAt')->avg('Estrellas');
        $totalCalificaciones = CalificacionProducto::whereNull('DeletedAt')->count();

        $paginated = $query->orderByDesc('calificaciones_productos.CreatedAt')->paginate($perPage)->withQueryString();

        return response()->json(array_merge($paginated->toArray(), [
            'promedioGeneral' => round($promedioGeneral, 1),
            'totalCalificaciones' => $totalCalificaciones,
        ]));
    }

    public function destroy(int $id)
    {
        $calificacion = CalificacionProducto::whereNull('DeletedAt')->findOrFail($id);
        $calificacion->update(['DeletedAt' => now()]);

        return response()->json(['success' => true]);
    }
}
