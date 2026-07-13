<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class ProductoApiController extends Controller
{
    public function info(int $id)
    {
        $producto = DB::table('productos')
            ->where('ProductoId', $id)
            ->whereNull('DeletedAt')
            ->select('Stock', 'Precio', 'Estado')
            ->first();

        if (!$producto) {
            return response()->json(['ok' => false, 'error' => 'Producto no encontrado'], 404);
        }

        return response()->json([
            'ok'     => true,
            'stock'  => (int) $producto->Stock,
            'precio' => (float) $producto->Precio,
            'estado' => $producto->Estado,
        ]);
    }
}
