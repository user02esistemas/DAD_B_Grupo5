<?php

namespace App\Http\Controllers;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Http;

class CotizacionController extends Controller
{
    public function index(Request $request)
    {
        $this->actualizarVencidas();

        $search = trim((string) $request->get('search', ''));
        $estado = trim((string) $request->get('estado', ''));
        $perPage = 10;

        $query = DB::table('cotizaciones as q')
            ->join('clientes as c', 'c.ClienteId', '=', 'q.cliente_id')
            ->join('personas as p', 'p.Id', '=', 'c.PersonaId')
            ->leftJoin('usuarios as u', 'u.Id', '=', 'q.usuario_id')
            ->select(
                'q.id',
                'q.codigo',
                'q.fecha',
                'q.fecha_vencimiento',
                'q.subtotal',
                'q.igv',
                'q.total',
                'q.estado',
                'q.venta_id',
                'p.Telefono',
                'p.Email',
                'u.NombreUsuario as Usuario',
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Cliente")
            );

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('q.codigo', 'like', "%{$search}%")
                    ->orWhere('p.Nombre', 'like', "%{$search}%")
                    ->orWhere('p.Apellido', 'like', "%{$search}%")
                    ->orWhere('p.NumeroDocumento', 'like', "%{$search}%")
                    ->orWhere('q.estado', 'like', "%{$search}%");
            });
        }

        if ($estado !== '') {
            $query->where('q.estado', $estado);
        }

        $paginated = $query->orderByDesc('q.id')->paginate($perPage);

        return response()->json($paginated);
    }

    public function show($id)
    {
        $this->actualizarVencidas();
        $data = $this->obtenerCotizacion((int) $id);

        if (!$data) {
            return response()->json(['message' => 'Cotización no encontrada.'], 404);
        }

        return response()->json($data);
    }

    public function store(Request $request)
    {
        $validated = $this->validar($request);
        $userId = (int) session('user_id');

        if (!$userId) {
            return response()->json(['message' => 'La sesión ha expirado.'], 401);
        }

        $this->validarCliente((int) $validated['ClienteId']);

        $id = DB::transaction(function () use ($validated, $userId) {
            [$detalles, $subtotal, $igv, $total] = $this->prepararDetalles($validated['items']);

            $id = DB::table('cotizaciones')->insertGetId([
                'cliente_id' => $validated['ClienteId'],
                'usuario_id' => $userId,
                'codigo' => 'TMP-' . Str::random(16),
                'fecha' => now(),
                'fecha_vencimiento' => $validated['FechaVencimiento'],
                'subtotal' => $subtotal,
                'igv' => $igv,
                'total' => $total,
                'estado' => 'Pendiente',
                'observacion' => $validated['Observacion'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $codigo = 'COT-' . now()->format('Ym') . '-' . str_pad($id, 6, '0', STR_PAD_LEFT);
            DB::table('cotizaciones')->where('id', $id)->update(['codigo' => $codigo]);

            foreach ($detalles as $detalle) {
                DB::table('cotizacion_detalles')->insert([
                    'cotizacion_id' => $id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad' => $detalle['cantidad'],
                    'precio_unitario' => $detalle['precio_unitario'],
                    'descuento' => $detalle['descuento'],
                    'subtotal' => $detalle['subtotal'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            return $id;
        });

        return response()->json([
            'ok' => true,
            'id' => $id,
            'message' => 'Cotización registrada correctamente.',
        ], 201);
    }

    public function update(Request $request, $id)
    {
        $validated = $this->validar($request);
        $this->validarCliente((int) $validated['ClienteId']);

        DB::transaction(function () use ($validated, $id) {
            $cotizacion = DB::table('cotizaciones')->where('id', $id)->lockForUpdate()->first();
            if (!$cotizacion) {
                throw ValidationException::withMessages(['cotizacion' => 'Cotización no encontrada.']);
            }

            if (!in_array($cotizacion->estado, ['Pendiente', 'Enviada'], true)) {
                throw ValidationException::withMessages([
                    'cotizacion' => 'Solo se pueden editar cotizaciones pendientes o enviadas.',
                ]);
            }

            [$detalles, $subtotal, $igv, $total] = $this->prepararDetalles($validated['items']);

            DB::table('cotizaciones')->where('id', $id)->update([
                'cliente_id' => $validated['ClienteId'],
                'fecha_vencimiento' => $validated['FechaVencimiento'],
                'subtotal' => $subtotal,
                'igv' => $igv,
                'total' => $total,
                'observacion' => $validated['Observacion'] ?? null,
                'updated_at' => now(),
            ]);

            DB::table('cotizacion_detalles')->where('cotizacion_id', $id)->delete();
            foreach ($detalles as $detalle) {
                DB::table('cotizacion_detalles')->insert([
                    'cotizacion_id' => $id,
                    'producto_id' => $detalle['producto_id'],
                    'cantidad' => $detalle['cantidad'],
                    'precio_unitario' => $detalle['precio_unitario'],
                    'descuento' => $detalle['descuento'],
                    'subtotal' => $detalle['subtotal'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        });

        return response()->json(['ok' => true, 'message' => 'Cotización actualizada correctamente.']);
    }

    public function cambiarEstado(Request $request, $id)
    {
        $validated = $request->validate([
            'estado' => 'required|in:Pendiente,Enviada,Aceptada,Rechazada',
        ]);

        $cotizacion = DB::table('cotizaciones')->where('id', $id)->first();
        if (!$cotizacion) {
            return response()->json(['message' => 'Cotización no encontrada.'], 404);
        }

        if ($cotizacion->estado === 'Convertida en venta') {
            return response()->json(['message' => 'La cotización ya fue convertida en venta.'], 422);
        }

        DB::table('cotizaciones')->where('id', $id)->update([
            'estado' => $validated['estado'],
            'updated_at' => now(),
        ]);

        return response()->json(['ok' => true, 'message' => 'Estado actualizado correctamente.']);
    }

    public function pdf($id)
    {
        $data = $this->obtenerCotizacion((int) $id);
        if (!$data) {
            return response()->json(['message' => 'Cotización no encontrada.'], 404);
        }

        $codigo = $data['cotizacion']->codigo ?? 'cotizacion-' . $id;

        return $this->generarPdf($data)->stream("{$codigo}.pdf");
    }

    public function enviarWhatsapp($id)
    {
        $data = $this->obtenerCotizacion((int) $id);

        if (!$data) {
            return response()->json([
                'message' => 'Cotización no encontrada.'
            ], 404);
        }

        $q = $data['cotizacion'];

        $telefono = preg_replace('/\D/', '', $q->Telefono ?? '');

        if (strlen($telefono) === 9) {
            $telefono = '51' . $telefono;
        }

        if (!preg_match('/^51\d{9}$/', $telefono)) {
            return response()->json([
                'message' => 'El cliente no tiene un número de WhatsApp válido.'
            ], 422);
        }

        $chatId = $telefono . '@c.us';

        $codigo = $q->codigo ?? 'COT-' . $id;
        $cliente = $q->Cliente ?? 'Cliente';
        $total = number_format((float) ($q->total ?? 0), 2);
        $vencimiento = $q->fecha_vencimiento ?? '-';

        $mensaje = "Hola {$cliente}, le enviamos su cotización {$codigo} de MeggaMusic.\n\n"
            . "Total: S/ {$total}\n"
            . "Válida hasta: {$vencimiento}\n\n"
            . "Adjuntamos el PDF de la cotización.\n\n"
            . "Gracias por confiar en MeggaMusic.";

        $baseUrl = rtrim(config('services.openwa.url'), '/');
        $openwaUrl = $baseUrl . '/api';

        $sessionName = config('services.openwa.session');
        $apiKey = config('services.openwa.key');

        if (!$apiKey || !$sessionName) {
            return response()->json([
                'message' => 'No está completa la configuración de OpenWA.'
            ], 500);
        }

        $headers = [
            'X-API-Key' => $apiKey,
        ];

        $sessionsResponse = Http::withHeaders($headers)
            ->timeout(15)
            ->get("{$openwaUrl}/sessions");

        if (!$sessionsResponse->successful()) {
            return response()->json([
                'message' => 'No se pudo consultar la sesión de WhatsApp.',
                'error' => $sessionsResponse->body(),
            ], 500);
        }

        $session = collect($sessionsResponse->json())
            ->first(fn ($item) => ($item['name'] ?? null) === $sessionName);

        if (!$session || ($session['status'] ?? null) !== 'ready') {
            return response()->json([
                'message' => "La sesión de WhatsApp {$sessionName} no está conectada.",
            ], 503);
        }

        $sessionId = $session['id'];

        try {
            $pdfBase64 = base64_encode($this->generarPdf($data)->output());
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'No se pudo generar el PDF de la cotizacion.',
            ], 500);
        }

        // 1. Enviar mensaje de texto
        $textResponse = Http::withHeaders($headers)
            ->timeout(30)
            ->post("{$openwaUrl}/sessions/{$sessionId}/messages/send-text", [
                'chatId' => $chatId,
                'text' => $mensaje,
            ]);

        if (!$textResponse->successful()) {
            return response()->json([
                'message' => 'No se pudo enviar el mensaje por WhatsApp.',
                'error' => $textResponse->body(),
            ], 500);
        }

        // 2. Enviar PDF
        $pdfResponse = Http::withHeaders($headers)
            ->timeout(60)
            ->post("{$openwaUrl}/sessions/{$sessionId}/messages/send-document", [
                'chatId' => $chatId,
                'base64' => $pdfBase64,
                'mimetype' => 'application/pdf',
                'filename' => "{$codigo}.pdf",
                'caption' => "Cotización MeggaMusic {$codigo}",
            ]);

        if (!$pdfResponse->successful()) {
            return response()->json([
                'message' => 'Se envió el texto, pero no se pudo enviar el PDF.',
                'error' => $pdfResponse->body(),
            ], 500);
        }

        if (($q->estado ?? '') === 'Pendiente') {
            DB::table('cotizaciones')->where('id', $id)->update([
                'estado' => 'Enviada',
                'updated_at' => now(),
            ]);
        }

        return response()->json([
            'message' => 'Cotización enviada por WhatsApp correctamente.'
        ]);
    }

    private function generarPdf(array $data): \Barryvdh\DomPDF\PDF
    {
        return Pdf::loadView('Cotizaciones.pdf', $data)->setPaper('a4');
    }

    private function validar(Request $request): array
    {
        return $request->validate([
            'ClienteId' => 'required|integer',
            'FechaVencimiento' => 'required|date|after_or_equal:today',
            'Observacion' => 'nullable|string|max:1000',
            'items' => 'required|array|min:1',
            'items.*.ProductoId' => 'required|integer|distinct',
            'items.*.Cantidad' => 'required|integer|min:1',
            'items.*.PrecioUnitario' => 'required|numeric|min:0.01',
            'items.*.DescuentoPct' => 'nullable|numeric|min:0|max:100',
        ]);
    }

    private function prepararDetalles(array $items): array
    {
        $productoIds = collect($items)->pluck('ProductoId')->map(fn($id) => (int) $id)->all();
        $productos = DB::table('productos')
            ->whereIn('ProductoId', $productoIds)
            ->where('Estado', 'Activo')
            ->whereNull('DeletedAt')
            ->get()
            ->keyBy('ProductoId');

        $detalles = [];
        $total = 0;
        foreach ($items as $item) {
            $producto = $productos->get((int) $item['ProductoId']);
            if (!$producto) {
                throw ValidationException::withMessages(['items' => 'Uno de los productos ya no está disponible.']);
            }

            $cantidad = (int) $item['Cantidad'];
            $precio = round((float) $item['PrecioUnitario'], 2);
            $descuento = round((float) ($item['DescuentoPct'] ?? 0), 2);
            $importe = round($precio * $cantidad * (1 - $descuento / 100), 2);
            $total += $importe;
            $detalles[] = [
                'producto_id' => $producto->ProductoId,
                'cantidad' => $cantidad,
                'precio_unitario' => $precio,
                'descuento' => $descuento,
                'subtotal' => $importe,
            ];
        }

        $total = round($total, 2);
        if ($total <= 0) {
            throw ValidationException::withMessages(['items' => 'El total de la cotización debe ser mayor a cero.']);
        }

        $subtotal = round($total / 1.18, 2);
        $igv = round($total - $subtotal, 2);

        return [$detalles, $subtotal, $igv, $total];
    }

    private function validarCliente(int $clienteId): void
    {
        $existe = DB::table('clientes')
            ->where('ClienteId', $clienteId)
            ->where('Estado', 'Activo')
            ->whereNull('DeletedAt')
            ->exists();

        if (!$existe) {
            throw ValidationException::withMessages([
                'ClienteId' => 'El cliente seleccionado no esta disponible.',
            ]);
        }
    }

    private function obtenerCotizacion(int $id): ?array
    {
        $cotizacion = DB::table('cotizaciones as q')
            ->join('clientes as c', 'c.ClienteId', '=', 'q.cliente_id')
            ->join('personas as p', 'p.Id', '=', 'c.PersonaId')
            ->join('usuarios as u', 'u.Id', '=', 'q.usuario_id')
            ->leftJoin('personas as pu', 'pu.Id', '=', 'u.PersonaId')
            ->where('q.id', $id)
            ->select(
                'q.*',
                'p.NumeroDocumento',
                'p.Telefono',
                'p.Email',
                'p.Direccion',
                'u.NombreUsuario as Usuario',
                DB::raw("TRIM(CONCAT(COALESCE(p.Nombre,''),' ',COALESCE(p.Apellido,''))) as Cliente"),
                DB::raw("TRIM(CONCAT(COALESCE(pu.Nombre,''),' ',COALESCE(pu.Apellido,''))) as Vendedor")
            )
            ->first();

        if (!$cotizacion) {
            return null;
        }

        $detalles = DB::table('cotizacion_detalles as d')
            ->join('productos as p', 'p.ProductoId', '=', 'd.producto_id')
            ->leftJoin('categorias as c', 'c.CategoriaId', '=', 'p.CategoriaId')
            ->where('d.cotizacion_id', $id)
            ->select(
                'd.id',
                'd.producto_id as ProductoId',
                'd.cantidad as Cantidad',
                'd.precio_unitario as PrecioUnitario',
                'd.descuento as DescuentoPct',
                'd.subtotal as Subtotal',
                'p.Nombre',
                'p.Marca',
                'p.Stock',
                'c.Nombre as Categoria'
            )
            ->get();

        return ['cotizacion' => $cotizacion, 'items' => $detalles];
    }

    private function actualizarVencidas(): void
    {
        DB::table('cotizaciones')
            ->whereDate('fecha_vencimiento', '<', today())
            ->whereIn('estado', ['Pendiente', 'Enviada'])
            ->update(['estado' => 'Vencida', 'updated_at' => now()]);
    }
}
