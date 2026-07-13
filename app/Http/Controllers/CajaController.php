<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class CajaController extends Controller
{
    /* ── helpers ──────────────────────────────────────────────────────── */

    private function calcularSaldo(int $cajaSesionId): array
    {
        $ingresos = DB::table('cajamovimientos')
            ->where('CajaSesionId', $cajaSesionId)
            ->where('Tipo', 'Ingreso')
            ->whereNull('DeletedAt')
            ->sum('Monto');

        $egresos = DB::table('cajamovimientos')
            ->where('CajaSesionId', $cajaSesionId)
            ->where('Tipo', 'Egreso')
            ->whereNull('DeletedAt')
            ->sum('Monto');

        return ['ingresos' => (float) $ingresos, 'egresos' => (float) $egresos];
    }

    private function enrichCaja(object $caja): object
    {
        $calc = $this->calcularSaldo($caja->CajaSesionId);
        $caja->TotalIngresos   = $calc['ingresos'];
        $caja->TotalEgresos    = $calc['egresos'];
        $caja->SaldoActual     = $caja->MontoApertura + $calc['ingresos'] - $calc['egresos'];
        $caja->TotalMovimientos = DB::table('cajamovimientos')
            ->where('CajaSesionId', $caja->CajaSesionId)
            ->whereNull('DeletedAt')
            ->count();
        return $caja;
    }

    private function cajasQuery(?int $soloUsuarioId = null)
    {
        return DB::table('cajasesiones as cs')
            ->leftJoin('usuarios as u', 'cs.UsuarioId', '=', 'u.Id')
            ->leftJoin('personas as p', 'u.PersonaId', '=', 'p.Id')
            ->select(
                'cs.CajaSesionId', 'cs.UsuarioId',
                'cs.FechaApertura', 'cs.MontoApertura',
                'cs.FechaCierre', 'cs.MontoCierreSistema',
                'cs.MontoCierreReal', 'cs.Diferencia',
                'cs.Estado', 'cs.Observaciones',
                DB::raw("TRIM(CONCAT(IFNULL(p.Nombre,''), ' ', IFNULL(p.Apellido,''))) as NombreCompleto"),
                'u.NombreUsuario as Username'
            )
            ->whereNull('cs.DeletedAt')
            ->when($soloUsuarioId, fn ($q) => $q->where('cs.UsuarioId', $soloUsuarioId));
    }

    /* ── GET /api/admin/cajas/estado ──────────────────────────────────── */

    public function estado()
    {
        $userId = (int) session('user_id');
        $rol    = session('roles');

        $soloUsuario = $rol !== 'Administrador' ? $userId : null;

        $cajasAbiertas = $this->cajasQuery($soloUsuario)
            ->where('cs.Estado', 'Abierta')
            ->orderByDesc('cs.CajaSesionId')
            ->get()
            ->map(fn ($c) => $this->enrichCaja($c));

        return response()->json([
            'cajasAbiertas' => $cajasAbiertas,
            'totalAbiertas' => $cajasAbiertas->count(),
            'saldoTotal'    => $cajasAbiertas->sum('SaldoActual'),
            'rol'           => $rol,
            'userId'        => $userId,
        ]);
    }

    /* ── GET /api/admin/cajas ─────────────────────────────────────────── */

    public function index(Request $request)
    {
        $userId = (int) session('user_id');
        $rol    = session('roles');

        $soloUsuario = $rol !== 'Administrador' ? $userId : null;

        $q = $this->cajasQuery($soloUsuario)
            ->orderByDesc('cs.CajaSesionId');

        if ($request->filled('search')) {
            $s = '%' . $request->search . '%';
            $q->where(fn ($sub) =>
                $sub->where('u.NombreUsuario', 'like', $s)
                    ->orWhere('p.Nombre', 'like', $s)
                    ->orWhere('p.Apellido', 'like', $s)
            );
        }

        if ($request->filled('estado') && $request->estado !== 'Todos') {
            $q->where('cs.Estado', $request->estado);
        }

        return response()->json($q->paginate(10));
    }

    /* ── GET /api/admin/cajas/usuarios-activos ────────────────────────── */

    public function usuariosActivos()
    {
        $usuarios = DB::table('usuarios as u')
            ->join('personas as p', 'u.PersonaId', '=', 'p.Id')
            ->join('trabajadores as t', function ($join) {
                $join->on('t.PersonaId', '=', 'p.Id')
                    ->whereNull('t.DeletedAt');
            })
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->leftJoin('usuariorol as ur', 'u.Id', '=', 'ur.UsuarioId')
            ->leftJoin('roles as r', 'ur.RolId', '=', 'r.RolId')
            ->select(
                'u.Id',
                DB::raw("TRIM(CONCAT(IFNULL(p.Nombre,''), ' ', IFNULL(p.Apellido,''))) as NombreCompleto"),
                'u.NombreUsuario',
                't.TrabajadorId',
                'c.Nombre as Cargo',
                'r.Nombre as Rol'
            )
            ->where('u.Estado', 'Activo')
            ->whereNull('u.DeletedAt')
            ->whereNull('p.DeletedAt')
            ->orderBy('p.Nombre')
            ->get();

        return response()->json($usuarios);
    }

    /* ── POST /api/admin/cajas/abrir ──────────────────────────────────── */

    public function abrir(Request $request)
    {
        if (session('roles') !== 'Administrador') {
            return response()->json(['success' => false, 'message' => 'Solo el administrador puede abrir una caja.'], 403);
        }

        $v = Validator::make($request->all(), [
            'usuarioId'    => 'required|integer',
            'montoInicial' => 'required|numeric|min:0',
        ]);

        if ($v->fails()) {
            return response()->json(['success' => false, 'message' => $v->errors()->first()]);
        }

        $existing = DB::table('cajasesiones')
            ->where('UsuarioId', $request->usuarioId)
            ->where('Estado', 'Abierta')
            ->whereNull('DeletedAt')
            ->exists();

        if ($existing) {
            return response()->json(['success' => false, 'message' => 'Este usuario ya tiene una caja abierta.']);
        }

        $id = DB::table('cajasesiones')->insertGetId([
            'UsuarioId'     => $request->usuarioId,
            'FechaApertura' => Carbon::now(),
            'MontoApertura' => $request->montoInicial,
            'Estado'        => 'Abierta',
            'Observaciones' => $request->observaciones ?? null,
            'CreatedAt'     => Carbon::now(),
            'UpdatedAt'     => Carbon::now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Caja abierta correctamente.', 'id' => $id]);
    }

    /* ── PATCH /api/admin/cajas/{id}/cerrar ───────────────────────────── */

    public function cerrar(Request $request, int $id)
    {
        $userId = (int) session('user_id');
        $rol    = session('roles');

        $sesion = DB::table('cajasesiones')->where('CajaSesionId', $id)->whereNull('DeletedAt')->first();

        if (!$sesion) {
            return response()->json(['success' => false, 'message' => 'Sesión no encontrada.'], 404);
        }

        if ($sesion->Estado === 'Cerrada') {
            return response()->json(['success' => false, 'message' => 'Esta caja ya fue cerrada.']);
        }

        if ($rol !== 'Administrador' && $sesion->UsuarioId !== $userId) {
            return response()->json(['success' => false, 'message' => 'No tiene permiso para cerrar esta caja.'], 403);
        }

        $v = Validator::make($request->all(), [
            'montoCierreReal' => 'required|numeric|min:0',
        ]);

        if ($v->fails()) {
            return response()->json(['success' => false, 'message' => $v->errors()->first()]);
        }

        $calc               = $this->calcularSaldo($id);
        $montoCierreSistema = $sesion->MontoApertura + $calc['ingresos'] - $calc['egresos'];
        $montoCierreReal    = (float) $request->montoCierreReal;
        $diferencia         = $montoCierreReal - $montoCierreSistema;

        DB::table('cajasesiones')->where('CajaSesionId', $id)->update([
            'FechaCierre'        => Carbon::now(),
            'MontoCierreSistema' => $montoCierreSistema,
            'MontoCierreReal'    => $montoCierreReal,
            'Diferencia'         => $diferencia,
            'Estado'             => 'Cerrada',
            'Observaciones'      => $request->observaciones ?? $sesion->Observaciones,
            'UpdatedAt'          => Carbon::now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Caja cerrada correctamente.']);
    }

    /* ── GET /api/admin/cajas/{id} ────────────────────────────────────── */

    public function show(int $id)
    {
        $userId = (int) session('user_id');
        $rol    = session('roles');

        $sesion = $this->cajasQuery()
            ->where('cs.CajaSesionId', $id)
            ->first();

        if (!$sesion) {
            return response()->json(null, 404);
        }

        if ($rol !== 'Administrador' && $sesion->UsuarioId !== $userId) {
            return response()->json(['message' => 'No autorizado.'], 403);
        }

        $sesion = $this->enrichCaja($sesion);

        $movimientos = DB::table('cajamovimientos')
            ->where('CajaSesionId', $id)
            ->whereNull('DeletedAt')
            ->orderBy('FechaHora')
            ->get();

        return response()->json(['sesion' => $sesion, 'movimientos' => $movimientos]);
    }
}
