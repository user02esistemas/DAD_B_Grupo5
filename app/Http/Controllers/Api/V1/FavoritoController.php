<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FavoritoController extends Controller
{
    public function index(Request $request)
    {
        $email = $request->attributes->get('cliente')['email'];

        $productos = DB::table('favoritos_productos as f')
            ->join('productos as p', 'p.ProductoId', '=', 'f.ProductoId')
            ->where('f.ClienteEmail', $email)
            ->whereNull('p.DeletedAt')
            ->orderByDesc('f.CreatedAt')
            ->select('p.*')
            ->get();

        return response()->json(['success' => true, 'productos' => $productos]);
    }

    public function store(Request $request, int $productoId)
    {
        $email = $request->attributes->get('cliente')['email'];
        $existe = DB::table('productos')->where('ProductoId', $productoId)->whereNull('DeletedAt')->exists();
        if (!$existe) {
            return response()->json(['success' => false, 'message' => 'Producto no encontrado.'], 404);
        }

        DB::table('favoritos_productos')->updateOrInsert(
            ['ClienteEmail' => $email, 'ProductoId' => $productoId],
            ['CreatedAt' => now()]
        );

        return response()->json(['success' => true, 'favorito' => true]);
    }

    public function destroy(Request $request, int $productoId)
    {
        $email = $request->attributes->get('cliente')['email'];
        DB::table('favoritos_productos')
            ->where('ClienteEmail', $email)
            ->where('ProductoId', $productoId)
            ->delete();

        return response()->json(['success' => true, 'favorito' => false]);
    }
}