<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CategoryController extends Controller
{
    public function index(Request $request)
    {
        $search  = trim($request->get('search', ''));
        $page    = max(1, (int) $request->get('page', 1));
        $perPage = 10;

        $query = DB::table('categorias')->whereNull('DeletedAt');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('Nombre', 'like', "%{$search}%")
                  ->orWhere('Descripcion', 'like', "%{$search}%");
            });
        }

        $total = $query->count();
        $data  = $query->orderBy('CategoriaId')
                       ->offset(($page - 1) * $perPage)
                       ->limit($perPage)
                       ->get();

        return response()->json([
            'data'         => $data,
            'total'        => $total,
            'current_page' => $page,
            'last_page'    => max(1, (int) ceil($total / $perPage)),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'Nombre'      => 'required|string|max:50',
            'Descripcion' => 'nullable|string|max:150',
        ]);

        $id = DB::table('categorias')->insertGetId([
            'Nombre'      => $request->Nombre,
            'Descripcion' => $request->Descripcion,
            'Estado'      => 'Activo',
            'CreatedAt'   => now(),
            'UpdatedAt'   => now(),
        ]);

        return response()->json(['ok' => true, 'id' => $id]);
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'Nombre'      => 'required|string|max:50',
            'Descripcion' => 'nullable|string|max:150',
        ]);

        DB::table('categorias')->where('CategoriaId', $id)->update([
            'Nombre'      => $request->Nombre,
            'Descripcion' => $request->Descripcion,
            'UpdatedAt'   => now(),
        ]);

        return response()->json(['ok' => true]);
    }

    public function toggleEstado($id)
    {
        $cat = DB::table('categorias')->where('CategoriaId', $id)->first();
        if (!$cat) {
            return response()->json(['ok' => false, 'message' => 'No encontrado'], 404);
        }

        $nuevo = $cat->Estado === 'Activo' ? 'Inactivo' : 'Activo';

        DB::table('categorias')->where('CategoriaId', $id)->update([
            'Estado'    => $nuevo,
            'UpdatedAt' => now(),
        ]);

        return response()->json(['ok' => true, 'nuevoEstado' => $nuevo]);
    }
}
