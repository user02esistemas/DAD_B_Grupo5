<?php

use App\Http\Controllers\Api\V1\CalificacionController;
use App\Http\Controllers\Api\V1\DireccionController;
use App\Http\Controllers\Api\V1\FavoritoController;
use App\Http\Controllers\Api\V1\PedidoController;
use App\Http\Controllers\Api\V1\PedidoInvitadoController;
use App\Http\Controllers\Api\V1\PreguntaController;
use App\Http\Controllers\Api\V1\ProductoController;
use Illuminate\Support\Facades\Route;

// API para clientes externos (app Android, web de clientes). El panel admin
// interno sigue usando las rutas de routes/web.php con sesion (auth.admin).
Route::middleware('api.key')->prefix('v1')->group(function () {
    Route::get('/productos', [ProductoController::class, 'index']);
    Route::get('/productos/{id}', [ProductoController::class, 'show']);

    // Preguntas y calificaciones: lectura publica, escritura requiere cliente logueado.
    Route::get('/productos/{productoId}/preguntas', [PreguntaController::class, 'index']);
    Route::get('/productos/{productoId}/calificaciones', [CalificacionController::class, 'index']);

    // Checkout de invitado (igual que PagoController::procesar de la web), usado
    // por cliente-web para su pago sin cuenta.
    Route::post('/pedidos-invitado', [PedidoInvitadoController::class, 'store']);

    Route::middleware('auth.cliente')->group(function () {
        Route::post('/pedidos', [PedidoController::class, 'store']);
        Route::get('/pedidos', [PedidoController::class, 'index']);
        Route::get('/pedidos/{id}/comprobante', [PedidoController::class, 'comprobante']);

        Route::post('/productos/{productoId}/preguntas', [PreguntaController::class, 'store']);
        Route::post('/productos/{productoId}/calificaciones', [CalificacionController::class, 'store']);

        Route::get('/favoritos', [FavoritoController::class, 'index']);
        Route::post('/favoritos/{productoId}', [FavoritoController::class, 'store']);
        Route::delete('/favoritos/{productoId}', [FavoritoController::class, 'destroy']);

        Route::get('/direcciones', [DireccionController::class, 'index']);
        Route::post('/direcciones', [DireccionController::class, 'store']);
        Route::put('/direcciones/{id}', [DireccionController::class, 'update']);
        Route::post('/direcciones/{id}/predeterminada', [DireccionController::class, 'marcarPredeterminada']);
    });
});
