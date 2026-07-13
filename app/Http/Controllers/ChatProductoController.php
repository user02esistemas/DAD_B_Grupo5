<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ChatProductoController extends Controller
{
    // Mapa de palabras clave → categoría de BD
    private const KEYWORD_MAP = [
        'guitarra'   => 'guitarras',
        'guitarras'  => 'guitarras',
        'acustica'   => 'guitarras',
        'acústica'   => 'guitarras',
        'electrica'  => 'guitarras',
        'eléctrica'  => 'guitarras',
        'bajo'       => 'guitarras',
        'ukelele'    => 'ukeleles',
        'ukeleles'   => 'ukeleles',
        'ukulele'    => 'ukeleles',
        'violin'     => 'violines',
        'violines'   => 'violines',
        'violín'     => 'violines',
        'teclado'    => 'teclados',
        'teclados'   => 'teclados',
        'piano'      => 'teclados',
        'bateria'    => 'baterias',
        'baterias'   => 'baterias',
        'batería'    => 'baterías',
        'bombo'      => 'baterias',
        'trompeta'   => 'viento',
        'trompetas'  => 'viento',
        'flauta'     => 'viento',
        'flautas'    => 'viento',
        'saxofon'    => 'viento',
        'saxofón'    => 'viento',
        'saxo'       => 'viento',
        'clarinete'  => 'viento',
        'viento'     => 'viento',
        'vientos'    => 'viento',
        'trombón'    => 'viento',
        'trombon'    => 'viento',
        'cuerda'     => 'accesorios',
        'cuerdas'    => 'accesorios',
        'accesorio'  => 'accesorios',
        'accesorios' => 'accesorios',
        'microfono'  => 'accesorios',
        'micrófono'  => 'accesorios',
        'micro'      => 'accesorios',
        'cable'      => 'accesorios',
        'pedal'      => 'accesorios',
        'afinador'   => 'accesorios',
    ];

    private function detectarCategoria(string $mensaje): ?string
    {
        $texto = mb_strtolower($this->normalizar($mensaje));

        foreach (self::KEYWORD_MAP as $keyword => $categoria) {
            if (str_contains($texto, $keyword)) {
                return $categoria;
            }
        }

        return null;
    }

    private function normalizar(string $str): string
    {
        return iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $str) ?: $str;
    }

    // Respuestas instantáneas para mensajes simples (sin llamar a Ollama)
    private const RESPUESTAS_RAPIDAS = [
        ['patron' => '/^(hola|buenas|buenos días|buenas tardes|buenas noches|hey|hi|saludos|ola|buen dia)/i',
         'respuesta' => '¡Hola! Bienvenido a MeggaMusic 🎵 ¿En qué te puedo ayudar hoy? Puedo orientarte sobre guitarras, teclados, baterías, vientos y más.'],
        ['patron' => '/^(gracias|muchas gracias|ok gracias|genial|perfecto|excelente|listo)/i',
         'respuesta' => '¡Con gusto! Si necesitas algo más, aquí estoy. ¿Te puedo ayudar con algún instrumento?'],
        ['patron' => '/^(adios|adiós|chau|chao|hasta luego|bye|nos vemos)/i',
         'respuesta' => '¡Hasta luego! Fue un placer ayudarte. Visítanos en Av. Juan Cuglivan #884, Chiclayo.'],
        ['patron' => '/precio|cuanto cuesta|cuánto cuesta|cuanto vale|cuánto vale/i',
         'respuesta' => null], // null = usar Ollama con catálogo
        ['patron' => '/^(si|sí|no|ok|okey|claro|dale|bien|bueno)$/i',
         'respuesta' => '¿En qué instrumento estás interesado? Tenemos guitarras, teclados, baterías, vientos, ukeleles y accesorios.'],
        ['patron' => '/horario|atienden|abierto|abren|cierran/i',
         'respuesta' => 'Atendemos de lunes a sábado de 10am a 8pm. También puedes escribirnos al WhatsApp: 967 271 498.'],
        ['patron' => '/direcc|ubicac|donde están|dónde están|donde quedan/i',
         'respuesta' => 'Estamos en Av. Juan Cuglivan #884, Chiclayo, Perú. ¡Te esperamos!'],
        ['patron' => '/whatsapp|contacto|teléfono|telefono|llamar/i',
         'respuesta' => 'Puedes contactarnos al WhatsApp: 967 271 498 o escribirnos a ventas@meggamusicperu.com'],
        ['patron' => '/envio|envío|delivery|despacho|llega/i',
         'respuesta' => 'Sí, hacemos envíos a todo el Perú de forma rápida y segura. Para cotizar el envío contáctanos al 967 271 498.'],
    ];

    // Retorna string con respuesta instantánea, o null si debe usar Ollama
    private function respuestaRapida(string $mensaje): ?string
    {
        foreach (self::RESPUESTAS_RAPIDAS as $item) {
            if (preg_match($item['patron'], $mensaje)) {
                return $item['respuesta']; // null en precio = usar Ollama
            }
        }
        return null; // sin coincidencia → usar Ollama
    }

    public function responder(Request $request)
    {
        $request->validate(['mensaje' => 'required|string|max:1000']);

        $mensaje = trim($request->mensaje);

        // Intentar respuesta rápida sin Ollama
        $rapida = $this->respuestaRapida($mensaje);
        if ($rapida !== null) {
            return response()->json(['respuesta' => $rapida]);
        }

        $categoria = $this->detectarCategoria($mensaje);

        try {
            $query = DB::table('productos as p')
                ->leftJoin('categorias as c', 'c.CategoriaId', '=', 'p.CategoriaId')
                ->whereNull('p.DeletedAt')
                ->where('p.Estado', 'Activo')
                ->where('p.Stock', '>', 0)
                ->select('p.Nombre', 'p.Marca', 'p.Precio', 'c.Nombre as Categoria');

            // Si detectamos categoría, filtramos; si no, mandamos máximo 12 productos
            if ($categoria) {
                $query->whereRaw('LOWER(c.Nombre) LIKE ?', ["%{$categoria}%"]);
            } else {
                $query->limit(12);
            }

            $productos = $query->orderBy('p.Precio')->get();
        } catch (\Throwable $e) {
            Log::warning('Chat: error al consultar catálogo.', ['error' => $e->getMessage()]);
            $productos = collect();
        }

        // Construir catálogo conciso
        $catalogo = $productos->map(function ($p) {
            $linea = "- {$p->Nombre}";
            if ($p->Marca)    $linea .= " ({$p->Marca})";
            if ($p->Categoria) $linea .= " — sección de {$p->Categoria}";
            if ($p->Precio)   $linea .= " — S/ {$p->Precio}";
            return $linea;
        })->implode("\n");

        if (empty(trim($catalogo))) {
            $catalogo = $categoria
                ? "No tenemos productos de {$categoria} disponibles ahora."
                : "No hay productos disponibles en este momento.";
        }

        $prompt = <<<PROMPT
Eres un asesor de ventas de MeggaMusic, una tienda de instrumentos musicales en Chiclayo, Perú.

REGLAS ESTRICTAS:
1. Responde en máximo 2-3 oraciones. NUNCA más.
2. No uses asteriscos (*), guiones al inicio ni formato markdown. Solo texto plano.
3. Si el cliente pregunta por algo del catálogo, menciona máximo 2 productos con nombre y precio.
4. Termina siempre con: "Puedes verlo en la sección de [Categoría]."
5. Si no hay productos relevantes, di: "Por el momento no tenemos ese producto, pero puedes contactarnos al 967 271 498."
6. No inventes productos ni precios.

Productos disponibles:
{$catalogo}

Cliente pregunta: {$mensaje}
PROMPT;

        try {
            $response = Http::timeout(30)->post(config('services.ollama.url'), [
                'model'  => config('services.ollama.model'),
                'stream' => false,
                'options' => [
                    'temperature' => 0.3,
                    'num_predict' => 120,
                ],
                'messages' => [
                    [
                        'role'    => 'system',
                        'content' => 'Eres un vendedor de instrumentos musicales. Respondes corto, sin formato markdown, máximo 3 oraciones.',
                    ],
                    [
                        'role'    => 'user',
                        'content' => $prompt,
                    ],
                ],
            ]);

            if (!$response->successful()) {
                Log::warning('Ollama HTTP error.', ['status' => $response->status(), 'body' => $response->body()]);
                return response()->json(['respuesta' => 'No pude conectar con el asistente. Intenta nuevamente.'], 500);
            }

            $json = $response->json();
            Log::info('Ollama raw response.', ['json' => $json]);

            // Soporta /api/chat (message.content) y /api/generate (response)
            $texto = data_get($json, 'message.content')
                  ?? data_get($json, 'response')
                  ?? data_get($json, 'content')
                  ?? '';

            // Limpiar formato markdown residual
            $texto = preg_replace('/\*+/', '', (string) $texto);
            $texto = preg_replace('/#{1,6}\s*/', '', $texto);
            $texto = preg_replace('/^\s*[-•]\s*/m', '', $texto);
            $texto = trim($texto);

            return response()->json(['respuesta' => $texto ?: 'No pude generar una respuesta en este momento.']);

        } catch (\Throwable $e) {
            Log::error('Ollama no respondió.', ['error' => $e->getMessage()]);
            return response()->json(['respuesta' => 'Ollama no está respondiendo. Verifica que esté abierto.'], 500);
        }
    }
}
