<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ProveedorController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->get('search', '');
        $perPage = 10;
        $page    = max(1, (int) $request->get('page', 1));

        $query = DB::table('proveedores')->whereNull('DeletedAt');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('RazonSocial', 'like', "%$search%")
                  ->orWhere('RUC',        'like', "%$search%")
                  ->orWhere('Telefono',   'like', "%$search%");
            });
        }

        $total    = $query->count();
        $data     = $query->orderByDesc('ProveedorId')
                          ->skip(($page - 1) * $perPage)
                          ->take($perPage)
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
        $v = Validator::make($request->all(), [
            'RUC'         => 'required|string|size:11',
            'RazonSocial' => 'required|string|max:100',
            'Telefono'    => 'required|string|max:15',
            'Direccion'   => 'required|string|max:150',
            'Email'       => 'nullable|email|max:100',
        ]);

        if ($v->fails()) {
            return response()->json(['success' => false, 'message' => $v->errors()->first()]);
        }

        $exists = DB::table('proveedores')
            ->where('RUC', $request->RUC)
            ->whereNull('DeletedAt')
            ->first();

        if ($exists) {
            return response()->json(['success' => false, 'message' => 'Ya existe un proveedor con ese RUC.']);
        }

        DB::table('proveedores')->insert([
            'RazonSocial' => $request->RazonSocial,
            'RUC'         => $request->RUC,
            'Telefono'    => $request->Telefono,
            'Email'       => $request->Email,
            'Direccion'   => $request->Direccion,
            'Estado'      => 'Activo',
        ]);

        return response()->json(['success' => true, 'message' => 'Proveedor registrado correctamente.']);
    }

    public function update(Request $request, $id)
    {
        $v = Validator::make($request->all(), [
            'RUC'         => 'required|string|size:11',
            'RazonSocial' => 'required|string|max:100',
            'Telefono'    => 'required|string|max:15',
            'Direccion'   => 'required|string|max:150',
            'Email'       => 'nullable|email|max:100',
        ]);

        if ($v->fails()) {
            return response()->json(['success' => false, 'message' => $v->errors()->first()]);
        }

        $prov = DB::table('proveedores')->where('ProveedorId', $id)->first();
        if (!$prov) return response()->json(['success' => false], 404);

        $duplicate = DB::table('proveedores')
            ->where('RUC', $request->RUC)
            ->where('ProveedorId', '<>', $id)
            ->whereNull('DeletedAt')
            ->first();

        if ($duplicate) {
            return response()->json(['success' => false, 'message' => 'Otro proveedor ya tiene ese RUC.']);
        }

        DB::table('proveedores')->where('ProveedorId', $id)->update([
            'RazonSocial' => $request->RazonSocial,
            'RUC'         => $request->RUC,
            'Telefono'    => $request->Telefono,
            'Email'       => $request->Email,
            'Direccion'   => $request->Direccion,
        ]);

        return response()->json(['success' => true, 'message' => 'Proveedor actualizado correctamente.']);
    }

    public function toggleEstado($id)
    {
        $prov = DB::table('proveedores')->where('ProveedorId', $id)->first();
        if (!$prov) return response()->json(['success' => false], 404);

        $nuevo = $prov->Estado === 'Activo' ? 'Inactivo' : 'Activo';
        DB::table('proveedores')->where('ProveedorId', $id)->update(['Estado' => $nuevo]);

        return response()->json(['success' => true, 'estado' => $nuevo]);
    }
}
