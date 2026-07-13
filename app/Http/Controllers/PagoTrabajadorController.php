<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PagoTrabajadorController extends Controller
{
    private const MESES = [
        'Enero','Febrero','Marzo','Abril','Mayo','Junio',
        'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre',
    ];

    /* ── GET /api/admin/pagos-trabajadores ──────────────────────────── */
    public function index(Request $request)
    {
        $q = DB::table('pago_trabajadores as pt')
            ->join('trabajadores as t', 'pt.TrabajadorId', '=', 't.TrabajadorId')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->select(
                'pt.PagoId', 'pt.TrabajadorId', 'pt.Mes', 'pt.Anio',
                'pt.Salario', 'pt.Bonificacion', 'pt.Descuento', 'pt.TotalPagado',
                'pt.Estado', 'pt.FechaPago', 'pt.Observacion',
                DB::raw("TRIM(CONCAT(IFNULL(p.Nombre,''),' ',IFNULL(p.Apellido,''))) as NombreCompleto"),
                'c.Nombre as NombreCargo'
            )
            ->orderByDesc('pt.PagoId');

        if ($request->filled('search')) {
            $s = '%' . $request->search . '%';
            $q->where(fn ($sub) =>
                $sub->where('p.Nombre',   'like', $s)
                    ->orWhere('p.Apellido', 'like', $s)
            );
        }
        if ($request->filled('mes'))    $q->where('pt.Mes',    $request->mes);
        if ($request->filled('anio'))   $q->where('pt.Anio',   $request->anio);
        if ($request->filled('estado')) $q->where('pt.Estado', $request->estado);

        $stats = [
            'total'       => DB::table('pago_trabajadores')->count(),
            'pendientes'  => DB::table('pago_trabajadores')->where('Estado', 'Pendiente')->count(),
            'pagados'     => DB::table('pago_trabajadores')->where('Estado', 'Pagado')->count(),
            'totalPagado' => (float) DB::table('pago_trabajadores')->where('Estado', 'Pagado')->sum('TotalPagado'),
        ];

        return response()->json(array_merge($q->paginate(15)->toArray(), ['stats' => $stats]));
    }

    /* ── GET /api/admin/pagos-trabajadores/trabajadores ─────────────── */
    public function trabajadoresActivos()
    {
        return response()->json(
            DB::table('trabajadores as t')
                ->join('personas as p', 't.PersonaId', '=', 'p.Id')
                ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
                ->whereNull('t.DeletedAt')
                ->select(
                    't.TrabajadorId', 't.Salario',
                    DB::raw("TRIM(CONCAT(IFNULL(p.Nombre,''),' ',IFNULL(p.Apellido,''))) as NombreCompleto"),
                    'c.Nombre as NombreCargo'
                )
                ->orderBy('p.Nombre')
                ->get()
        );
    }

    /* ── POST /api/admin/pagos-trabajadores ─────────────────────────── */
    public function store(Request $request)
    {
        $request->validate([
            'trabajadorId' => 'required|integer',
            'mes'          => 'required|in:' . implode(',', self::MESES),
            'anio'         => 'required|integer|min:2000|max:2100',
            'salario'      => 'required|numeric|min:0',
            'bonificacion' => 'nullable|numeric|min:0',
            'descuento'    => 'nullable|numeric|min:0',
        ]);

        $existe = DB::table('pago_trabajadores')
            ->where('TrabajadorId', $request->trabajadorId)
            ->where('Mes',  $request->mes)
            ->where('Anio', $request->anio)
            ->exists();

        if ($existe) {
            return response()->json([
                'success' => false,
                'message' => "Ya existe un registro para este trabajador en {$request->mes} {$request->anio}.",
            ]);
        }

        $bono  = (float) ($request->bonificacion ?? 0);
        $desc  = (float) ($request->descuento    ?? 0);
        $sal   = (float)  $request->salario;
        $total = $sal + $bono - $desc;

        DB::table('pago_trabajadores')->insert([
            'TrabajadorId' => $request->trabajadorId,
            'Mes'          => $request->mes,
            'Anio'         => (int) $request->anio,
            'Salario'      => $sal,
            'Bonificacion' => $bono,
            'Descuento'    => $desc,
            'TotalPagado'  => $total,
            'Estado'       => 'Pendiente',
            'Observacion'  => $request->observacion ?? null,
            'CreatedAt'    => now(),
            'UpdatedAt'    => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Pago registrado correctamente.']);
    }

    /* ── PATCH /api/admin/pagos-trabajadores/{id}/marcar-pagado ─────── */
    public function marcarPagado(int $id)
    {
        $pago = DB::table('pago_trabajadores')->where('PagoId', $id)->first();

        if (!$pago) {
            return response()->json(['success' => false, 'message' => 'Pago no encontrado.'], 404);
        }
        if ($pago->Estado === 'Pagado') {
            return response()->json(['success' => false, 'message' => 'Este pago ya fue marcado como pagado.']);
        }

        DB::table('pago_trabajadores')->where('PagoId', $id)->update([
            'Estado'    => 'Pagado',
            'FechaPago' => now(),
            'UpdatedAt' => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Pago marcado como pagado.']);
    }

    /* ── DELETE /api/admin/pagos-trabajadores/{id} ──────────────────── */
    public function destroy(int $id)
    {
        $pago = DB::table('pago_trabajadores')->where('PagoId', $id)->first();

        if (!$pago) {
            return response()->json(['success' => false, 'message' => 'Pago no encontrado.'], 404);
        }
        if ($pago->Estado === 'Pagado') {
            return response()->json(['success' => false, 'message' => 'No se puede eliminar un pago ya realizado.']);
        }

        DB::table('pago_trabajadores')->where('PagoId', $id)->delete();
        return response()->json(['success' => true, 'message' => 'Registro eliminado.']);
    }
}
