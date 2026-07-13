<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    public function index()
    {
        $usuarios = DB::table('usuarios as u')
            ->leftJoin('personas as p', 'u.PersonaId', '=', 'p.Id')
            ->select('u.Id', 'u.NombreUsuario', 'u.Estado', 'p.Nombre', 'p.Apellido', 'p.Email')
            ->whereNull('u.DeletedAt')
            ->orderByDesc('u.Id')
            ->get()
            ->map(function ($u) {
                $rol = DB::table('usuariorol as ur')
                    ->join('roles as r', 'ur.RolId', '=', 'r.RolId')
                    ->where('ur.UsuarioId', $u->Id)
                    ->whereNull('r.DeletedAt')
                    ->select('r.RolId', 'r.Nombre')
                    ->first();

                $u->Rol   = $rol?->Nombre ?? 'Sin rol';
                $u->RolId = $rol?->RolId  ?? null;

                $u->permisoIds = DB::table('usuariopermiso')
                    ->where('UsuarioId', $u->Id)
                    ->pluck('PermisoId')
                    ->toArray();

                return $u;
            });

        return response()->json($usuarios);
    }

    public function store(Request $request)
    {
        $v = Validator::make($request->all(), [
            'trabajadorId' => 'required|integer',
            'usuario'      => 'required|string|max:50',
            'email'        => 'required|email',
            'password'     => 'required|string|min:4',
            'rolId'        => 'required|integer',
        ]);

        if ($v->fails()) {
            return response()->json(['success' => false, 'message' => $v->errors()->first()]);
        }

        $trab = DB::table('trabajadores')->where('TrabajadorId', $request->trabajadorId)->first();
        if (!$trab) {
            return response()->json(['success' => false, 'message' => 'Trabajador no encontrado.']);
        }

        $taken = DB::table('usuarios')
            ->where('PersonaId', $trab->PersonaId)
            ->whereNull('DeletedAt')
            ->first();
        if ($taken) {
            return response()->json(['success' => false, 'message' => 'Este trabajador ya tiene un usuario asignado.']);
        }

        $usernameTaken = DB::table('usuarios')
            ->where('NombreUsuario', $request->usuario)
            ->whereNull('DeletedAt')
            ->first();
        if ($usernameTaken) {
            return response()->json(['success' => false, 'message' => 'El nombre de usuario ya está en uso.']);
        }

        DB::table('personas')->where('Id', $trab->PersonaId)->update(['Email' => $request->email]);

        $userId = DB::table('usuarios')->insertGetId([
            'NombreUsuario' => $request->usuario,
            'Password'      => Hash::make($request->password),
            'PersonaId'     => $trab->PersonaId,
            'Estado'        => 'Activo',
        ]);

        DB::table('usuariorol')->insert(['UsuarioId' => $userId, 'RolId' => $request->rolId]);

        if ($request->has('permisos') && is_array($request->permisos)) {
            foreach ($request->permisos as $pid) {
                DB::table('usuariopermiso')->insert(['UsuarioId' => $userId, 'PermisoId' => (int) $pid]);
            }
        }

        return response()->json(['success' => true, 'message' => 'Usuario creado correctamente.']);
    }

    public function update(Request $request, $id)
    {
        $v = Validator::make($request->all(), [
            'usuario' => 'required|string|max:50',
            'email'   => 'required|email',
            'rolId'   => 'required|integer',
        ]);

        if ($v->fails()) {
            return response()->json(['success' => false, 'message' => $v->errors()->first()]);
        }

        $user = DB::table('usuarios')->where('Id', $id)->first();
        if (!$user) return response()->json(['success' => false], 404);

        $taken = DB::table('usuarios')
            ->where('NombreUsuario', $request->usuario)
            ->where('Id', '<>', $id)
            ->whereNull('DeletedAt')
            ->first();
        if ($taken) {
            return response()->json(['success' => false, 'message' => 'El nombre de usuario ya está en uso.']);
        }

        $updateData = ['NombreUsuario' => $request->usuario];
        if ($request->filled('password')) {
            $updateData['Password'] = Hash::make($request->password);
        }
        DB::table('usuarios')->where('Id', $id)->update($updateData);

        if ($user->PersonaId) {
            DB::table('personas')->where('Id', $user->PersonaId)->update(['Email' => $request->email]);
        }

        DB::table('usuariorol')->where('UsuarioId', $id)->delete();
        DB::table('usuariorol')->insert(['UsuarioId' => $id, 'RolId' => $request->rolId]);

        DB::table('usuariopermiso')->where('UsuarioId', $id)->delete();
        if ($request->has('permisos') && is_array($request->permisos)) {
            foreach ($request->permisos as $pid) {
                DB::table('usuariopermiso')->insert(['UsuarioId' => $id, 'PermisoId' => (int) $pid]);
            }
        }

        return response()->json(['success' => true, 'message' => 'Usuario actualizado correctamente.']);
    }

    public function toggleEstado($id)
    {
        $user = DB::table('usuarios')->where('Id', $id)->first();
        if (!$user) return response()->json(['success' => false], 404);

        $nuevo = $user->Estado === 'Activo' ? 'Inactivo' : 'Activo';
        DB::table('usuarios')->where('Id', $id)->update(['Estado' => $nuevo]);

        return response()->json(['success' => true, 'estado' => $nuevo]);
    }

    public function trabajadoresSinUsuario()
    {
        $data = DB::table('trabajadores as t')
            ->join('personas as p', 't.PersonaId', '=', 'p.Id')
            ->leftJoin('usuarios as u', function ($j) {
                $j->on('p.Id', '=', 'u.PersonaId')->whereNull('u.DeletedAt');
            })
            ->whereNull('t.DeletedAt')
            ->whereNull('u.Id')
            ->select('t.TrabajadorId', 'p.Nombre', 'p.Apellido')
            ->get();

        return response()->json($data);
    }

    public function roles()
    {
        return response()->json(DB::table('roles')->whereNull('DeletedAt')->get());
    }

    public function permisos()
    {
        return response()->json(DB::table('permisos')->whereNull('DeletedAt')->get());
    }
}
