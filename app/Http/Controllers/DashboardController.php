<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $totalClientes    = DB::table('clientes')->whereNull('DeletedAt')->count();
        $totalProductos   = DB::table('productos')->whereNull('DeletedAt')->count();
        $totalProveedores = DB::table('proveedores')->whereNull('DeletedAt')->count();
        $cantidadCompras  = DB::table('compras')->whereNull('DeletedAt')->count();
        $totalUsuarios    = DB::table('usuarios')->whereNull('DeletedAt')->count();
        $totalCategorias  = DB::table('categorias')->whereNull('DeletedAt')->count();

        $totalVentas  = DB::table('ventas')->whereNull('DeletedAt')->sum('MontoTotal');
        $totalCompras = DB::table('compras')->whereNull('DeletedAt')->sum('MontoTotal');

        $productosStockBajo = DB::table('productos')
            ->whereNull('DeletedAt')
            ->where('Estado', 'Activo')
            ->whereColumn('Stock', '<=', 'StockMinimo')
            ->select('Nombre', 'Stock', 'StockMinimo')
            ->get()
            ->toArray();

        $categoriasVendidas = DB::table('detalleventas as dv')
            ->join('productos as p', 'dv.ProductoId', '=', 'p.ProductoId')
            ->join('categorias as c', 'p.CategoriaId', '=', 'c.CategoriaId')
            ->join('ventas as v', 'dv.VentaId', '=', 'v.VentaId')
            ->whereNull('v.DeletedAt')
            ->whereNull('p.DeletedAt')
            ->select('c.Nombre as categoria', DB::raw('SUM(dv.Cantidad) as total_productos_vendidos'))
            ->groupBy('c.Nombre')
            ->orderByDesc('total_productos_vendidos')
            ->get()
            ->toArray();

        return view('Person.Admin.dashboard', compact(
            'totalClientes', 'totalProductos', 'totalProveedores',
            'cantidadCompras', 'totalUsuarios', 'totalCategorias',
            'totalVentas', 'totalCompras',
            'productosStockBajo', 'categoriasVendidas'
        ));
    }
}
