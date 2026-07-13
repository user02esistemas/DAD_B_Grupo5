<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class TrabajadorController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->get('search', '');

        $query = DB::table('trabajadores as t')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->select('t.TrabajadorId', 't.FechaInicio', 't.Salario', 't.DeletedAt', 't.CargoId',
                     'p.Nombre', 'p.Apellido', 'p.Telefono', 'p.NumeroDocumento',
                     'c.Nombre as NombreCargo');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('p.Nombre', 'like', "%$search%")
                  ->orWhere('p.Apellido', 'like', "%$search%")
                  ->orWhere('p.NumeroDocumento', 'like', "%$search%");
            });
        }

        $trabajadores = $query->get();
        $cargos       = DB::table('cargos')->whereNull('DeletedAt')->get();

        return view('Trabajador.index', compact('trabajadores', 'cargos', 'search'));
    }

    public function indexApi(Request $request)
    {
        $search  = $request->get('search', '');
        $perPage = 15;

        $query = DB::table('trabajadores as t')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('cargos as c', 't.CargoId', '=', 'c.CargoId')
            ->select('t.TrabajadorId', 't.FechaInicio', 't.Salario', 't.DeletedAt', 't.CargoId',
                     'p.Nombre', 'p.Apellido', 'p.Telefono', 'p.NumeroDocumento',
                     'c.Nombre as NombreCargo');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('p.Nombre', 'like', "%$search%")
                  ->orWhere('p.Apellido', 'like', "%$search%")
                  ->orWhere('p.NumeroDocumento', 'like', "%$search%");
            });
        }

        $totalActivos   = DB::table('trabajadores')->whereNull('DeletedAt')->count();
        $totalInactivos = DB::table('trabajadores')->whereNotNull('DeletedAt')->count();

        $paginated = $query->orderByDesc('t.TrabajadorId')->paginate($perPage);

        return response()->json(array_merge($paginated->toArray(), [
            'totalActivos'   => $totalActivos,
            'totalInactivos' => $totalInactivos,
        ]));
    }

    public function cargos()
    {
        return response()->json(DB::table('cargos')->whereNull('DeletedAt')->orderBy('Nombre')->get());
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nombre'          => 'required|string|max:50',
            'apellido'        => 'required|string|max:50',
            'numeroDocumento' => 'required|digits:8',
            'telefono'        => 'required|digits:9',
            'cargoId'         => 'required|integer',
            'fechaInicio'     => 'required|date',
            'salario'         => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()]);
        }

        $persona = DB::table('personas')->where('NumeroDocumento', $request->numeroDocumento)->first();

        if ($persona) {
            $trabActivo = DB::table('trabajadores')
                ->where('PersonaId', $persona->Id)
                ->whereNull('DeletedAt')
                ->first();

            if ($trabActivo) {
                return response()->json(['success' => false, 'message' => 'Ya existe un trabajador registrado con ese DNI.']);
            }
        }

        if (!$persona) {
            $personaId = DB::table('personas')->insertGetId([
                'TipoPersona'     => 'Trabajador',
                'Nombre'          => $request->nombre,
                'Apellido'        => $request->apellido,
                'NumeroDocumento' => $request->numeroDocumento,
                'Telefono'        => $request->telefono,
            ]);
        } else {
            $personaId = $persona->Id;
            DB::table('personas')->where('Id', $personaId)->update([
                'Nombre'   => $request->nombre,
                'Apellido' => $request->apellido,
                'Telefono' => $request->telefono,
            ]);
        }

        DB::table('trabajadores')->insert([
            'PersonaId'   => $personaId,
            'CargoId'     => $request->cargoId,
            'FechaInicio' => $request->fechaInicio,
            'Salario'     => $request->salario,
        ]);

        return response()->json(['success' => true, 'message' => 'Trabajador registrado correctamente']);
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nombre'      => 'required|string|max:50',
            'apellido'    => 'required|string|max:50',
            'telefono'    => 'required|digits:9',
            'cargoId'     => 'required|integer',
            'fechaInicio' => 'required|date',
            'salario'     => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()]);
        }

        $trabajador = DB::table('trabajadores')->where('TrabajadorId', $id)->first();
        if (!$trabajador) return response()->json(['success' => false], 404);

        DB::table('personas')->where('Id', $trabajador->PersonaId)->update([
            'Nombre'   => $request->nombre,
            'Apellido' => $request->apellido,
            'Telefono' => $request->telefono,
        ]);

        DB::table('trabajadores')->where('TrabajadorId', $id)->update([
            'CargoId'     => $request->cargoId,
            'FechaInicio' => $request->fechaInicio,
            'Salario'     => $request->salario,
        ]);

        return response()->json(['success' => true, 'message' => 'Trabajador actualizado correctamente']);
    }

    public function destroy($id)
    {
        DB::table('trabajadores')->where('TrabajadorId', $id)->update(['DeletedAt' => now()]);
        return response()->json(['success' => true]);
    }

    public function restore($id)
    {
        DB::table('trabajadores')->where('TrabajadorId', $id)->update(['DeletedAt' => null]);
        return response()->json(['success' => true]);
    }
}
