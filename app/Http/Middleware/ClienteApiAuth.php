<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;

// Valida el JWT que emite auth-service para clientes (login/registro de la app Android
// y la web de clientes). No hay lookup a BD: el JWT_SECRET es compartido entre servicios
// (ver services.auth_service.jwt_secret), asi que se decodifica localmente sin llamar
// de vuelta a auth-service. Los datos del cliente (id, email, nombre) vienen en el propio token.
class ClienteApiAuth
{
    public function handle(Request $request, Closure $next)
    {
        $header = (string) $request->header('Authorization');

        if (!str_starts_with($header, 'Bearer ')) {
            return response()->json(['message' => 'Token no proporcionado.'], 401);
        }

        $token = substr($header, 7);

        try {
            $decoded = JWT::decode(
                $token,
                new Key(config('services.auth_service.jwt_secret'), 'HS256')
            );
        } catch (\Throwable $e) {
            return response()->json(['message' => 'Token inválido o expirado.'], 401);
        }

        if (($decoded->tipo ?? null) !== 'cliente') {
            return response()->json(['message' => 'Token no autorizado para este recurso.'], 403);
        }

        $request->attributes->set('cliente', [
            'id' => $decoded->sub,
            'email' => $decoded->email,
            'nombre_completo' => $decoded->nombre_completo,
        ]);

        return $next($request);
    }
}
