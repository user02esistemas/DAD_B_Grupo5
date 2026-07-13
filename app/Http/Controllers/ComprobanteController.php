<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ComprobanteController extends Controller
{
    private function client()
    {
        return Http::withHeaders([
                'X-API-Key' => config('services.facturacion_service.api_key'),
            ])
            ->baseUrl(rtrim(config('services.facturacion_service.url'), '/') . '/api/v1')
            ->timeout(30);
    }

    /**
     * Reenvía la petición al microservicio y traduce fallos de red/servidor
     * a un 502 explícito en vez de dejar una excepción o un 500 crudo.
     */
    private function forward(callable $call)
    {
        try {
            $response = $call($this->client());
        } catch (ConnectionException $e) {
            Log::error('facturacion-service no responde.', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'ok'      => false,
                'mensaje' => 'No se pudo contactar al servicio de facturación electrónica.',
            ], 502);
        }

        if ($response->serverError()) {
            Log::error('facturacion-service respondió con error de servidor.', ['status' => $response->status()]);
            return response()->json([
                'success' => false,
                'ok'      => false,
                'mensaje' => 'No se pudo contactar al servicio de facturación electrónica.',
            ], 502);
        }

        return $response;
    }

    public function index(Request $request)
    {
        $response = $this->forward(fn ($client) => $client->get('/comprobantes', $request->query()));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function stats()
    {
        $response = $this->forward(fn ($client) => $client->get('/comprobantes/stats'));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function generar(Request $request)
    {
        $response = $this->forward(fn ($client) => $client->post('/comprobantes', $request->all()));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function anular(Request $request, int $id)
    {
        $response = $this->forward(fn ($client) => $client->post("/comprobantes/{$id}/anular", $request->all()));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function notaCredito(Request $request, int $id)
    {
        $response = $this->forward(fn ($client) => $client->post("/comprobantes/{$id}/nota-credito", $request->all()));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function notaDebito(Request $request, int $id)
    {
        $response = $this->forward(fn ($client) => $client->post("/comprobantes/{$id}/nota-debito", $request->all()));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function notas(int $id)
    {
        $response = $this->forward(fn ($client) => $client->get("/comprobantes/{$id}/notas"));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;
        return response()->json($response->json(), $response->status());
    }

    public function notaPdf(int $id)
    {
        $response = $this->forward(fn ($client) => $client->get("/notas/{$id}/pdf"));
        if ($response instanceof \Illuminate\Http\JsonResponse) return $response;

        return response($response->body(), $response->status())
            ->header('Content-Type', 'application/pdf');
    }
}
