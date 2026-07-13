<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BusquedaController extends Controller
{
    public function buscarProductos(Request $request)
    {
        $categoria = $request->input('categoria');
        $texto     = $request->input('texto');

        $query = DB::table('productos as p')
            ->leftJoin('categorias as c', 'p.CategoriaId', '=', 'c.CategoriaId')
            ->where('p.Estado', 'Activo')
            ->whereNull('p.DeletedAt')
            ->select('p.ProductoId', 'p.Nombre', 'p.Precio', 'p.Stock', 'p.Foto', 'p.Marca');

        if ($categoria) {
            $query->where('c.Nombre', 'like', "%{$categoria}%");
        }

        if ($texto) {
            $query->where(function ($q) use ($texto) {
                $q->where('p.Nombre', 'like', "%{$texto}%")
                  ->orWhere('p.Marca', 'like', "%{$texto}%");
            });
        }

        $productos = $query->get();

        return response()->json([
            'success'   => true,
            'productos' => $productos,
        ]);
    }
}
