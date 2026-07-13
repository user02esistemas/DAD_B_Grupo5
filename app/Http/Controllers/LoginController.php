<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class LoginController extends Controller
{
    public function showForm()
    {
        if (session('user_id')) {
            return redirect()->route('dashboard');
        }
        return view('app');
    }

    private function client()
    {
        return Http::withHeaders([
                'X-API-Key' => config('services.auth_service.api_key'),
            ])
            ->baseUrl(rtrim(config('services.auth_service.url'), '/') . '/api/v1')
            ->timeout(10);
    }

    public function login(Request $request)
    {
        $request->validate([
            'usuario'  => 'required|string',
            'password' => 'required|string',
        ]);

        try {
            $response = $this->client()->post('/login', [
                'usuario'  => $request->usuario,
                'password' => $request->password,
            ]);
        } catch (ConnectionException $e) {
            Log::error('auth-service no responde.', ['error' => $e->getMessage()]);
            return back()->withInput(['usuario' => $request->usuario])
                ->with('error', 'No se pudo contactar al servicio de autenticación. Intenta más tarde.');
        }

        if ($response->status() === 423) {
            return back()->withInput(['usuario' => $request->usuario])
                ->with('error', '⚠️ Cuenta bloqueada temporalmente. Intenta más tarde.');
        }

        if ($response->status() === 401) {
            return back()->withInput(['usuario' => $request->usuario])
                ->with('error', 'Usuario o contraseña incorrectos.');
        }

        if ($response->serverError()) {
            Log::error('auth-service respondió con error de servidor.', ['status' => $response->status()]);
            return back()->withInput(['usuario' => $request->usuario])
                ->with('error', 'No se pudo contactar al servicio de autenticación. Intenta más tarde.');
        }

        $data = $response->json();
        $user = $data['user'];

        // Contrato de sesión intacto: mismas keys y formato que antes de extraer el login.
        session([
            'user_id'         => $user['id'],
            'username'        => $user['username'],
            'nombre_completo' => $user['nombre_completo'],
            'roles'           => $user['roles'],
            'permisos'        => $user['permisos'],
            'foto'            => $user['foto'],
            'jwt'             => $data['token'],
        ]);

        return redirect()->route('dashboard');
    }

    public function logout(Request $request)
    {
        $request->session()->flush();
        return redirect()->route('login');
    }
}
