<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

// Catalogo real de la tienda (tabla `productos`), consumido por la app Android
// y la web de clientes. Mismo dato que usa /catalogo en la web, expuesto como JSON.
class ProductoController extends Controller
{
    public function index()
    {
        $productos = DB::table('productos as p')
            ->leftJoin('categorias as c', 'p.CategoriaId', '=', 'c.CategoriaId')
            ->whereNull('p.DeletedAt')
            ->where('p.Estado', 'Activo')
            ->where('p.Stock', '>', 0)
            ->select(
                'p.ProductoId',
                'p.Codigo',
                'p.Nombre',
                'p.Marca',
                'p.Descripcion',
                'p.Precio',
                'p.Stock',
                'p.Foto',
                'c.Nombre as Categoria'
            )
            ->orderBy('p.Nombre')
            ->get();

        return response()->json(['success' => true, 'productos' => $productos]);
    }

    public function show(int $id)
    {
        $producto = DB::table('productos as p')
            ->leftJoin('categorias as c', 'p.CategoriaId', '=', 'c.CategoriaId')
            ->whereNull('p.DeletedAt')
            ->where('p.ProductoId', $id)
            ->select(
                'p.ProductoId',
                'p.Codigo',
                'p.Nombre',
                'p.Marca',
                'p.Descripcion',
                'p.Precio',
                'p.Stock',
                'p.Estado',
                'p.Foto',
                'c.Nombre as Categoria'
            )
            ->first();

        if (!$producto) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado.'], 404);
        }

        return response()->json(['success' => true, 'producto' => $producto]);
    }
}
