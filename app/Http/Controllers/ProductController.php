<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $search      = trim($request->get('search', ''));
        $categoriaId = (int) $request->get('categoria', 0);
        $page        = max(1, (int) $request->get('page', 1));
        $perPage     = 10;

        $query = DB::table('productos as p')
            ->leftJoin('categorias as c', 'c.CategoriaId', '=', 'p.CategoriaId')
            ->whereNull('p.DeletedAt')
            ->select('p.*', 'c.Nombre as CategoriaNombre');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('p.Nombre', 'like', "%{$search}%")
                  ->orWhere('p.Marca', 'like', "%{$search}%")
                  ->orWhere('p.Codigo', 'like', "%{$search}%");
            });
        }

        if ($categoriaId > 0) {
            $query->where('p.CategoriaId', $categoriaId);
        }

        $total = $query->count();
        $data  = $query->orderBy('p.ProductoId')
                       ->offset(($page - 1) * $perPage)
                       ->limit($perPage)
                       ->get();

        $categorias = DB::table('categorias')
            ->whereNull('DeletedAt')
            ->where('Estado', 'Activo')
            ->select('CategoriaId', 'Nombre')
            ->orderBy('Nombre')
            ->get();

        return response()->json([
            'data'         => $data,
            'total'        => $total,
            'current_page' => $page,
            'last_page'    => max(1, (int) ceil($total / $perPage)),
            'categorias'   => $categorias,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'Nombre'      => 'required|string|max:100',
            'Marca'       => 'nullable|string|max:80',
            'Descripcion' => 'nullable|string',
            'CategoriaId' => 'required|integer',
            'Precio'      => 'required|numeric|min:0',
            'Stock'       => 'required|integer|min:0',
            'Unidad'      => 'nullable|string|max:20',
            'StockMinimo' => 'nullable|integer|min:0',
            'foto'        => 'nullable|image|max:2048',
        ]);

        $fotoPath = null;
        if ($request->hasFile('foto')) {
            $fotoPath = $request->file('foto')->store('productos', 'public');
        }

        $id = DB::table('productos')->insertGetId([
            'Nombre'      => $request->Nombre,
            'Marca'       => $request->Marca,
            'Descripcion' => $request->Descripcion,
            'CategoriaId' => $request->CategoriaId,
            'Precio'      => $request->Precio,
            'Stock'       => $request->Stock,
            'Unidad'      => $request->Unidad ?? 'UND',
            'StockMinimo' => $request->StockMinimo ?? 5,
            'Estado'      => 'Activo',
            'Foto'        => $fotoPath,
            'CreatedAt'   => now(),
            'UpdatedAt'   => now(),
        ]);

        return response()->json(['ok' => true, 'id' => $id]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'Nombre'      => 'required|string|max:100',
            'Marca'       => 'nullable|string|max:80',
            'Descripcion' => 'nullable|string',
            'CategoriaId' => 'required|integer',
            'Precio'      => 'required|numeric|min:0',
            'Stock'       => 'required|integer|min:0',
            'Unidad'      => 'nullable|string|max:20',
            'StockMinimo' => 'nullable|integer|min:0',
            'foto'        => 'nullable|image|max:2048',
        ]);

        $data = [
            'Nombre'      => $request->Nombre,
            'Marca'       => $request->Marca,
            'Descripcion' => $request->Descripcion,
            'CategoriaId' => $request->CategoriaId,
            'Precio'      => $request->Precio,
            'Stock'       => $request->Stock,
            'Unidad'      => $request->Unidad ?? 'UND',
            'StockMinimo' => $request->StockMinimo ?? 5,
            'UpdatedAt'   => now(),
        ];

        if ($request->hasFile('foto')) {
            $data['Foto'] = $request->file('foto')->store('productos', 'public');
        }

        DB::table('productos')->where('ProductoId', $id)->update($data);

        return response()->json(['ok' => true]);
    }

    public function toggleEstado($id)
    {
        $p = DB::table('productos')->where('ProductoId', $id)->first();
        if (!$p) {
            return response()->json(['ok' => false, 'message' => 'No encontrado'], 404);
        }

        $nuevo = $p->Estado === 'Activo' ? 'Inactivo' : 'Activo';

        DB::table('productos')->where('ProductoId', $id)->update([
            'Estado'    => $nuevo,
            'UpdatedAt' => now(),
        ]);

        return response()->json(['ok' => true, 'nuevoEstado' => $nuevo]);
    }
}
