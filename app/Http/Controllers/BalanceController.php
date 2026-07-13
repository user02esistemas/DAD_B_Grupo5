<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BalanceController extends Controller
{
    private const NOMBRES_MESES = [
        1 => 'Enero', 2 => 'Febrero', 3 => 'Marzo',    4 => 'Abril',
        5 => 'Mayo',  6 => 'Junio',   7 => 'Julio',    8 => 'Agosto',
        9 => 'Septiembre', 10 => 'Octubre', 11 => 'Noviembre', 12 => 'Diciembre',
    ];

    /* ── GET /api/admin/balances ────────────────────────────────────── */
    public function index(Request $request)
    {
        $anio = (int) $request->get('anio', date('Y'));

        // Ventas por mes (excluye anuladas con DeletedAt)
        $ventasPorMes = DB::table('ventas')
            ->whereNull('DeletedAt')
            ->whereYear('Fecha', $anio)
            ->selectRaw('MONTH(Fecha) as mes, SUM(MontoTotal) as total')
            ->groupBy(DB::raw('MONTH(Fecha)'))
            ->pluck('total', 'mes');

        // Compras por mes
        $comprasPorMes = DB::table('compras')
            ->whereNull('DeletedAt')
            ->where('EstadoSunat', 'Aceptado')
            ->whereYear('Fecha', $anio)
            ->selectRaw('MONTH(Fecha) as mes, SUM(MontoTotal) as total')
            ->groupBy(DB::raw('MONTH(Fecha)'))
            ->pluck('total', 'mes');

        // Pagos a trabajadores por mes (nombre de mes → número)
        $mesNombreANum = array_flip(self::NOMBRES_MESES);
        $pagosTrabRaw = DB::table('pago_trabajadores')
            ->where('Anio', $anio)
            ->where('Estado', 'Pagado')
            ->selectRaw('Mes, SUM(TotalPagado) as total')
            ->groupBy('Mes')
            ->get();

        $pagosTrabPorMes = [];
        foreach ($pagosTrabRaw as $pt) {
            $num = $mesNombreANum[$pt->Mes] ?? null;
            if ($num) $pagosTrabPorMes[$num] = (float) $pt->total;
        }

        // Construir tabla mensual
        $meses = [];
        for ($m = 1; $m <= 12; $m++) {
            $v  = (float) ($ventasPorMes[$m]  ?? 0);
            $c  = (float) ($comprasPorMes[$m] ?? 0);
            $pt = (float) ($pagosTrabPorMes[$m] ?? 0);
            $meses[] = [
                'mes'               => $m,
                'nombre'            => self::NOMBRES_MESES[$m],
                'ventas'            => $v,
                'compras'           => $c,
                'pagosTrabajadores' => $pt,
                'egresos'           => $c + $pt,
                'utilidad'          => $v - $c - $pt,
            ];
        }

        $totales = [
            'ventas'            => array_sum(array_column($meses, 'ventas')),
            'compras'           => array_sum(array_column($meses, 'compras')),
            'pagosTrabajadores' => array_sum(array_column($meses, 'pagosTrabajadores')),
            'egresos'           => array_sum(array_column($meses, 'egresos')),
            'utilidad'          => array_sum(array_column($meses, 'utilidad')),
        ];

        // Años disponibles
        $primerVenta  = DB::table('ventas')->whereNull('DeletedAt')->min(DB::raw('YEAR(Fecha)'));
        $primerCompra = DB::table('compras')
            ->whereNull('DeletedAt')
            ->where('EstadoSunat', 'Aceptado')
            ->min(DB::raw('YEAR(Fecha)'));
        $primerAnio   = min(array_filter([$primerVenta, $primerCompra, date('Y')]));

        return response()->json([
            'anio'             => $anio,
            'meses'            => $meses,
            'totales'          => $totales,
            'aniosDisponibles' => array_reverse(range($primerAnio, (int) date('Y'))),
        ]);
    }
}
