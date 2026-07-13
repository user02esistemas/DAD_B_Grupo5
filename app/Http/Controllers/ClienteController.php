<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class ClienteController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->get('search', '');
        $perPage = 15;
        $page    = max(1, (int) $request->get('page', 1));

        $query = DB::table('clientes as c')
            ->join('personas as p', 'c.PersonaId', '=', 'p.Id')
            ->whereNull('c.DeletedAt')
            ->select('c.ClienteId', 'c.Estado', 'p.Nombre', 'p.Apellido',
                     'p.NumeroDocumento', 'p.Email', 'p.Telefono',
                     'p.Direccion', 'p.FechaNacimiento');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('p.Nombre', 'like', "%$search%")
                  ->orWhere('p.Apellido', 'like', "%$search%")
                  ->orWhere('p.NumeroDocumento', 'like', "%$search%")
                  ->orWhere('p.Email', 'like', "%$search%");
            });
        }

        $total      = $query->count();
        $totalPages = max(1, (int) ceil($total / $perPage));
        $page       = min($page, $totalPages);
        $clientes   = $query->offset(($page - 1) * $perPage)->limit($perPage)->get();

        return view('Person.Client.index', compact('clientes', 'search', 'page', 'totalPages'));
    }

    public function indexApi(Request $request)
    {
        $search  = $request->get('search', '');
        $perPage = 15;

        $query = DB::table('clientes as c')
            ->join('personas as p', 'c.PersonaId', '=', 'p.Id')
            ->whereNull('c.DeletedAt')
            ->select('c.ClienteId', 'c.Estado', 'p.Nombre', 'p.Apellido',
                     'p.NumeroDocumento', 'p.Email', 'p.Telefono',
                     'p.Direccion', 'p.FechaNacimiento');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('p.Nombre', 'like', "%$search%")
                  ->orWhere('p.Apellido', 'like', "%$search%")
                  ->orWhere('p.NumeroDocumento', 'like', "%$search%")
                  ->orWhere('p.Email', 'like', "%$search%");
            });
        }

        $totalActivos   = DB::table('clientes')->where('Estado', 'Activo')->whereNull('DeletedAt')->count();
        $totalInactivos = DB::table('clientes')->where('Estado', 'Inactivo')->whereNull('DeletedAt')->count();

        $paginated = $query->orderByDesc('c.ClienteId')->paginate($perPage);

        return response()->json(array_merge($paginated->toArray(), [
            'totalActivos'   => $totalActivos,
            'totalInactivos' => $totalInactivos,
        ]));
    }

    public function show($id)
    {
        $cliente = DB::table('clientes as c')
            ->join('personas as p', 'c.PersonaId', '=', 'p.Id')
            ->where('c.ClienteId', $id)
            ->whereNull('c.DeletedAt')
            ->select(
                'c.ClienteId', 'c.Estado', 'p.Nombre', 'p.Apellido',
                'p.NumeroDocumento', 'p.Email', 'p.Telefono',
                'p.Direccion', 'p.FechaNacimiento'
            )
            ->first();

        if (!$cliente) {
            return response()->json(['message' => 'Cliente no encontrado.'], 404);
        }

        $resumenVentas = DB::table('ventas')
            ->where('ClienteId', $id)
            ->whereNull('DeletedAt')
            ->selectRaw('COUNT(*) as cantidadVentas, COALESCE(SUM(MontoTotal), 0) as totalComprado')
            ->first();

        $ventas = DB::table('ventas as v')
            ->leftJoin('metodopago as m', 'm.MetodoPagoId', '=', 'v.MetodoPagoId')
            ->leftJoin('comprobantes as co', 'co.Codigo', '=', 'v.TipoComprobante')
            ->where('v.ClienteId', $id)
            ->whereNull('v.DeletedAt')
            ->select(
                'v.VentaId', 'v.Fecha', 'v.Serie', 'v.Numero',
                'v.MontoTotal', 'v.EstadoSunat',
                'm.Nombre as MetodoPago', 'co.Nombre as TipoComprobanteNombre'
            )
            ->orderByDesc('v.Fecha')
            ->limit(20)
            ->get();

        return response()->json([
            'cliente' => $cliente,
            'ventas' => $ventas,
            'resumen' => [
                'cantidadVentas' => (int) ($resumenVentas->cantidadVentas ?? 0),
                'totalComprado' => (float) ($resumenVentas->totalComprado ?? 0),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nombre'           => 'required|string|max:50',
            'apellido'         => 'required|string|max:50',
            'numero_documento' => 'required|digits:8',
            'email'            => 'required|email|max:100',
            'telefono'         => 'required|digits:9',
            'direccion'        => 'required|string|max:200',
            'fecha_nacimiento' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()]);
        }

        // DNI duplicado: persona ya registrada como cliente activo
        $personaExistente = DB::table('personas')
            ->where('NumeroDocumento', $request->numero_documento)
            ->first();

        if ($personaExistente) {
            $clienteActivo = DB::table('clientes')
                ->where('PersonaId', $personaExistente->Id)
                ->whereNull('DeletedAt')
                ->first();

            if ($clienteActivo) {
                return response()->json(['success' => false, 'message' => 'Ya existe un cliente registrado con ese DNI.']);
            }
        }

        // Email duplicado
        $emailUsado = DB::table('personas')
            ->where('Email', $request->email)
            ->whereExists(function ($q) {
                $q->select(DB::raw(1))
                  ->from('clientes')
                  ->whereColumn('clientes.PersonaId', 'personas.Id')
                  ->whereNull('clientes.DeletedAt');
            })
            ->first();

        if ($emailUsado) {
            return response()->json(['success' => false, 'message' => 'El correo electrónico ya está registrado en otro cliente.']);
        }

        // Edad mínima 18 años
        $fechaNac = Carbon::parse($request->fecha_nacimiento);
        if ($fechaNac->age < 18) {
            return response()->json(['success' => false, 'message' => 'El cliente debe ser mayor de 18 años.']);
        }

        if (!$personaExistente) {
            $personaId = DB::table('personas')->insertGetId([
                'TipoPersona'     => 'Cliente',
                'Nombre'          => $request->nombre,
                'Apellido'        => $request->apellido,
                'TipoDocumento'   => 1,
                'NumeroDocumento' => $request->numero_documento,
                'Email'           => $request->email,
                'Telefono'        => $request->telefono,
                'Direccion'       => $request->direccion,
                'FechaNacimiento' => $request->fecha_nacimiento,
            ]);
        } else {
            $personaId = $personaExistente->Id;
            DB::table('personas')->where('Id', $personaId)->update([
                'Nombre'          => $request->nombre,
                'Apellido'        => $request->apellido,
                'Email'           => $request->email,
                'Telefono'        => $request->telefono,
                'Direccion'       => $request->direccion,
                'FechaNacimiento' => $request->fecha_nacimiento,
            ]);
        }

        DB::table('clientes')->insert(['PersonaId' => $personaId, 'Estado' => 'Activo']);

        return response()->json(['success' => true, 'message' => 'Cliente registrado correctamente']);
    }

    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'nombre'           => 'required|string|max:50',
            'apellido'         => 'required|string|max:50',
            'email'            => 'required|email|max:100',
            'telefono'         => 'required|digits:9',
            'direccion'        => 'required|string|max:200',
            'fecha_nacimiento' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => $validator->errors()->first()]);
        }

        $cliente = DB::table('clientes')->where('ClienteId', $id)->first();
        if (!$cliente) {
            return response()->json(['success' => false, 'message' => 'Cliente no encontrado'], 404);
        }

        // Email duplicado (excluyendo el cliente actual)
        $emailUsado = DB::table('personas')
            ->where('Email', $request->email)
            ->where('Id', '!=', $cliente->PersonaId)
            ->whereExists(function ($q) {
                $q->select(DB::raw(1))
                  ->from('clientes')
                  ->whereColumn('clientes.PersonaId', 'personas.Id')
                  ->whereNull('clientes.DeletedAt');
            })
            ->first();

        if ($emailUsado) {
            return response()->json(['success' => false, 'message' => 'El correo electrónico ya está registrado en otro cliente.']);
        }

        // Edad mínima 18 años
        $fechaNac = Carbon::parse($request->fecha_nacimiento);
        if ($fechaNac->age < 18) {
            return response()->json(['success' => false, 'message' => 'El cliente debe ser mayor de 18 años.']);
        }

        DB::table('personas')->where('Id', $cliente->PersonaId)->update([
            'Nombre'          => $request->nombre,
            'Apellido'        => $request->apellido,
            'Email'           => $request->email,
            'Telefono'        => $request->telefono,
            'Direccion'       => $request->direccion,
            'FechaNacimiento' => $request->fecha_nacimiento,
        ]);

        return response()->json(['success' => true, 'message' => 'Cliente actualizado correctamente']);
    }

    public function toggleEstado($id)
    {
        $cliente = DB::table('clientes')->where('ClienteId', $id)->first();
        if (!$cliente) return response()->json(['success' => false], 404);

        $nuevo = $cliente->Estado === 'Activo' ? 'Inactivo' : 'Activo';
        DB::table('clientes')->where('ClienteId', $id)->update(['Estado' => $nuevo]);

        return response()->json(['success' => true, 'estado' => $nuevo]);
    }
}
