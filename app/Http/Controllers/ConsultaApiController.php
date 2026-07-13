<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ConsultaApiController extends Controller
{
    private string $token = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJlbWFpbCI6Ikdlb3JkeV8zMV8zMUBob3RtYWlsLmNvbSJ9.4murKHUg_OUBlbvhunsoa2LXrrf3Z5mGSehMX4-DTk8';

    public function checkDni(Request $request)
    {
        $dni  = trim($request->get('dni', ''));
        $tipo = $request->get('tipo', 'cliente');

        if (!preg_match('/^\d{8}$/', $dni)) {
            return response()->json(['duplicado' => false]);
        }

        $persona = DB::table('personas')->where('NumeroDocumento', $dni)->first();

        if (!$persona) {
            return response()->json(['duplicado' => false]);
        }

        $tabla = $tipo === 'trabajador' ? 'trabajadores' : 'clientes';

        $registro = DB::table($tabla)
            ->where('PersonaId', $persona->Id)
            ->whereNull('DeletedAt')
            ->first();

        if ($registro) {
            return response()->json([
                'duplicado' => true,
                'message'   => "Este DNI ya pertenece a un {$tipo} registrado.",
                'nombre'    => $persona->Nombre . ' ' . $persona->Apellido,
            ]);
        }

        return response()->json(['duplicado' => false]);
    }

    public function ruc(Request $request)
    {
        $ruc = trim($request->get('ruc', ''));

        if (!preg_match('/^\d{11}$/', $ruc)) {
            return response()->json(['success' => false, 'message' => 'RUC inválido. Debe tener 11 dígitos.']);
        }

        $url = "https://dniruc.apisperu.com/api/v1/ruc/{$ruc}?token={$this->token}";

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_TIMEOUT        => 10,
            CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        ]);

        $response = curl_exec($ch);
        $status   = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error    = curl_error($ch);
        curl_close($ch);

        if ($response === false || $status !== 200) {
            return response()->json(['success' => false, 'message' => $error ?: "Error HTTP $status"]);
        }

        return response($response, 200)->header('Content-Type', 'application/json');
    }

    public function checkRuc(Request $request)
    {
        $ruc       = trim($request->get('ruc', ''));
        $excludeId = (int) $request->get('exclude', 0);

        if (!preg_match('/^\d{11}$/', $ruc)) {
            return response()->json(['duplicado' => false]);
        }

        $query = DB::table('proveedores')
            ->where('RUC', $ruc)
            ->whereNull('DeletedAt');

        if ($excludeId > 0) {
            $query->where('ProveedorId', '<>', $excludeId);
        }

        $existe = $query->first();

        if ($existe) {
            return response()->json([
                'duplicado'   => true,
                'razonSocial' => $existe->RazonSocial,
            ]);
        }

        return response()->json(['duplicado' => false]);
    }

    public function dni(Request $request)
    {
        $dni = trim($request->get('dni', ''));

        if (!preg_match('/^\d{8}$/', $dni)) {
            return response()->json(['success' => false, 'message' => 'DNI inválido. Debe tener 8 dígitos.']);
        }

        $url = "https://dniruc.apisperu.com/api/v1/dni/{$dni}?token={$this->token}";

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_TIMEOUT        => 10,
            CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        ]);

        $response = curl_exec($ch);
        $status   = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error    = curl_error($ch);
        curl_close($ch);

        if ($response === false || $status !== 200) {
            return response()->json(['success' => false, 'message' => $error ?: "Error HTTP $status"]);
        }

        return response($response, 200)->header('Content-Type', 'application/json');
    }
}
