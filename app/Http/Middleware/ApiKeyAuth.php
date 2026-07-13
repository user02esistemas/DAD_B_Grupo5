<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class ApiKeyAuth
{
    public function handle(Request $request, Closure $next)
    {
        $received = (string) $request->header('X-API-Key');
        $expected = (string) config('services.mobile_api.key');

        if (!$expected || !$received || !hash_equals($expected, $received)) {
            return response()->json([
                'message' => 'No autorizado: API key inválida o ausente.',
            ], 401);
        }

        return $next($request);
    }
}
