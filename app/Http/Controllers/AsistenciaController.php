<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AsistenciaController extends Controller
{
    private array $estados = ['Presente', 'Ausente', 'Tardanza', 'Permiso', 'Vacaciones'];

    private function isAdmin(): bool
    {
        return in_array(session('roles'), ['Administrador', 'Gerente'], true);
    }

    private function requireAdmin()
    {
        if (!$this->isAdmin()) {
            abort(response()->json(['success' => false, 'message' => 'No tienes permiso para gestionar asistencias.'], 403));
        }
    }

    private function currentTrabajador()
    {
        $usuario = DB::table('usuarios')->where('Id', session('user_id'))->first();
        if (!$usuario || !$usuario->PersonaId) {
            return null;
        }

        return DB::table('trabajadores as t')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->where('t.PersonaId', $usuario->PersonaId)
            ->whereNull('t.DeletedAt')
            ->select('t.TrabajadorId', 'p.Nombre', 'p.Apellido', 'c.Nombre as Cargo')
            ->first();
    }

    private function asistenciaQuery()
    {
        return DB::table('asistencia as a')
            ->join('trabajadores as t', 'a.TrabajadorId', '=', 't.TrabajadorId')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->select(
                'a.AsistenciaId',
                'a.TrabajadorId',
                'a.Fecha',
                'a.HoraEntrada',
                'a.HoraSalida',
                'a.Estado',
                'a.Observaciones',
                'p.Nombre',
                'p.Apellido',
                'c.Nombre as Cargo'
            );
    }

    public function me()
    {
        $trabajador = $this->currentTrabajador();
        if (!$trabajador) {
            return response()->json([
                'success' => false,
                'message' => 'Tu usuario no tiene un trabajador activo asociado.',
            ], 404);
        }

        $hoy = Carbon::today()->toDateString();
        $asistenciaHoy = DB::table('asistencia')
            ->where('TrabajadorId', $trabajador->TrabajadorId)
            ->whereDate('Fecha', $hoy)
            ->first();

        $historial = $this->asistenciaQuery()
            ->where('a.TrabajadorId', $trabajador->TrabajadorId)
            ->orderByDesc('a.Fecha')
            ->limit(8)
            ->get();

        return response()->json([
            'success' => true,
            'trabajador' => $trabajador,
            'asistenciaHoy' => $asistenciaHoy,
            'historial' => $historial,
            'fecha' => $hoy,
            'horaServidor' => Carbon::now()->format('H:i:s'),
        ]);
    }

    public function marcarEntrada()
    {
        $trabajador = $this->currentTrabajador();
        if (!$trabajador) {
            return response()->json(['success' => false, 'message' => 'No hay trabajador asociado a tu usuario.'], 404);
        }

        $hoy = Carbon::today()->toDateString();
        $registro = DB::table('asistencia')
            ->where('TrabajadorId', $trabajador->TrabajadorId)
            ->whereDate('Fecha', $hoy)
            ->first();

        if ($registro && $registro->HoraEntrada) {
            return response()->json(['success' => false, 'message' => 'Ya marcaste tu entrada de hoy.'], 422);
        }

        if ($registro) {
            DB::table('asistencia')->where('AsistenciaId', $registro->AsistenciaId)->update([
                'HoraEntrada' => Carbon::now()->format('H:i:s'),
                'Estado' => 'Presente',
                'UpdatedAt' => now(),
            ]);
        } else {
            DB::table('asistencia')->insert([
                'TrabajadorId' => $trabajador->TrabajadorId,
                'Fecha' => $hoy,
                'HoraEntrada' => Carbon::now()->format('H:i:s'),
                'Estado' => 'Presente',
                'CreatedAt' => now(),
                'UpdatedAt' => now(),
            ]);
        }

        return response()->json(['success' => true, 'message' => 'Entrada registrada correctamente.']);
    }

    public function marcarSalida()
    {
        $trabajador = $this->currentTrabajador();
        if (!$trabajador) {
            return response()->json(['success' => false, 'message' => 'No hay trabajador asociado a tu usuario.'], 404);
        }

        $registro = DB::table('asistencia')
            ->where('TrabajadorId', $trabajador->TrabajadorId)
            ->whereDate('Fecha', Carbon::today()->toDateString())
            ->first();

        if (!$registro || !$registro->HoraEntrada) {
            return response()->json(['success' => false, 'message' => 'Primero debes marcar entrada.'], 422);
        }
        if ($registro->HoraSalida) {
            return response()->json(['success' => false, 'message' => 'Ya marcaste tu salida de hoy.'], 422);
        }

        DB::table('asistencia')->where('AsistenciaId', $registro->AsistenciaId)->update([
            'HoraSalida' => Carbon::now()->format('H:i:s'),
            'UpdatedAt' => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Salida registrada correctamente.']);
    }

    public function index(Request $request)
    {
        $this->requireAdmin();

        $query = $this->asistenciaQuery();

        if ($request->filled('fecha')) {
            $query->whereDate('a.Fecha', $request->fecha);
        }
        if ($request->filled('estado')) {
            $query->where('a.Estado', $request->estado);
        }
        if ($request->filled('search')) {
            $s = '%' . $request->search . '%';
            $query->where(function ($q) use ($s) {
                $q->where('p.Nombre', 'like', $s)
                    ->orWhere('p.Apellido', 'like', $s)
                    ->orWhere('c.Nombre', 'like', $s);
            });
        }

        return response()->json($query->orderByDesc('a.Fecha')->orderByDesc('a.AsistenciaId')->paginate(12));
    }

    public function trabajadores()
    {
        $this->requireAdmin();

        return response()->json(DB::table('trabajadores as t')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->whereNull('t.DeletedAt')
            ->select('t.TrabajadorId', 'p.Nombre', 'p.Apellido', 'c.Nombre as Cargo')
            ->orderBy('p.Nombre')
            ->orderBy('p.Apellido')
            ->get());
    }

    public function store(Request $request)
    {
        $this->requireAdmin();

        $data = $this->validated($request)->validate();

        $exists = DB::table('asistencia')
            ->where('TrabajadorId', $data['TrabajadorId'])
            ->whereDate('Fecha', $data['Fecha'])
            ->exists();

        if ($exists) {
            return response()->json(['success' => false, 'message' => 'Ese trabajador ya tiene asistencia registrada en esa fecha.'], 422);
        }

        DB::table('asistencia')->insert(array_merge($data, [
            'CreatedAt' => now(),
            'UpdatedAt' => now(),
        ]));

        return response()->json(['success' => true, 'message' => 'Asistencia registrada correctamente.']);
    }

    public function update(Request $request, int $id)
    {
        $this->requireAdmin();

        $data = $this->validated($request)->validate();

        $exists = DB::table('asistencia')
            ->where('TrabajadorId', $data['TrabajadorId'])
            ->whereDate('Fecha', $data['Fecha'])
            ->where('AsistenciaId', '!=', $id)
            ->exists();

        if ($exists) {
            return response()->json(['success' => false, 'message' => 'Ese trabajador ya tiene asistencia registrada en esa fecha.'], 422);
        }

        DB::table('asistencia')->where('AsistenciaId', $id)->update(array_merge($data, [
            'UpdatedAt' => now(),
        ]));

        return response()->json(['success' => true, 'message' => 'Asistencia actualizada correctamente.']);
    }

    public function destroy(int $id)
    {
        $this->requireAdmin();

        DB::table('asistencia')->where('AsistenciaId', $id)->delete();

        return response()->json(['success' => true, 'message' => 'Asistencia eliminada correctamente.']);
    }

    private function validated(Request $request)
    {
        return Validator::make($request->all(), [
            'TrabajadorId' => ['required', 'integer', Rule::exists('trabajadores', 'TrabajadorId')],
            'Fecha' => ['required', 'date'],
            'HoraEntrada' => ['nullable', 'date_format:H:i'],
            'HoraSalida' => ['nullable', 'date_format:H:i'],
            'Estado' => ['required', Rule::in($this->estados)],
            'Observaciones' => ['nullable', 'string', 'max:1000'],
        ]);
    }
}
