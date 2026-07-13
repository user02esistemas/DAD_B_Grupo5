<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;

class AuthAdmin
{
    public function handle(Request $request, Closure $next)
    {
        if (!session('user_id')) {
            return redirect()->route('login')->with('error', 'Debes iniciar sesión para continuar.');
        }

        $token = session('jwt');
        if (!$token) {
            // Sesiones creadas antes de este cambio no tienen jwt: forzar re-login una vez.
            $request->session()->flush();
            return redirect()->route('login')->with('error', 'Tu sesión expiró, por favor inicia sesión de nuevo.');
        }

        try {
            JWT::decode($token, new Key(config('services.auth_service.jwt_secret'), 'HS256'));
        } catch (\Throwable $e) {
            $request->session()->flush();
            return redirect()->route('login')->with('error', 'Tu sesión expiró o no es válida, inicia sesión de nuevo.');
        }

        return $next($request);
    }
}
