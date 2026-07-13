<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CalendarController extends Controller
{
    private const TIPOS = ['Producto por llegar', 'Recibo pendiente', 'Mantenimiento', 'Otro'];

    public function index()
    {
        $eventos = DB::table('calendario')->orderBy('FechaInicio')->get();

        return response()->json($eventos->map(function ($e) {
            return [
                'id'              => $e->EventoId,
                'title'           => $e->Titulo,
                'start'           => $e->FechaInicio,
                'end'             => $e->FechaFin,
                'backgroundColor' => $e->Color,
                'borderColor'     => $e->Color,
                'extendedProps'   => [
                    'descripcion'  => $e->Descripcion,
                    'tipo_evento'  => $e->TipoEvento,
                    'tachado'      => (bool) $e->Tachado,
                    'compra_id'    => $e->CompraId,
                    'proveedor_id' => $e->ProveedorId,
                    'producto_id'  => $e->ProductoId,
                ],
            ];
        }));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'titulo'       => 'required|string|max:150',
            'fecha_inicio' => 'required|date',
            'fecha_fin'    => 'nullable|date',
            'descripcion'  => 'nullable|string',
            'tipo_evento'  => 'nullable|in:' . implode(',', self::TIPOS),
            'color'        => 'nullable|string|max:20',
            'compra_id'    => 'nullable|integer',
            'proveedor_id' => 'nullable|integer',
            'producto_id'  => 'nullable|integer',
        ]);

        $id = DB::table('calendario')->insertGetId([
            'Titulo'       => $data['titulo'],
            'FechaInicio'  => $data['fecha_inicio'],
            'FechaFin'     => $data['fecha_fin'] ?? null,
            'Descripcion'  => $data['descripcion'] ?? null,
            'TipoEvento'   => $data['tipo_evento'] ?? 'Otro',
            'Color'        => $data['color'] ?? '#fe8c24',
            'CompraId'     => $data['compra_id'] ?? null,
            'ProveedorId'  => $data['proveedor_id'] ?? null,
            'ProductoId'   => $data['producto_id'] ?? null,
            'CreatedAt'    => now(),
            'UpdatedAt'    => now(),
        ], 'EventoId');

        $evento = DB::table('calendario')->where('EventoId', $id)->first();

        return response()->json(['success' => true, 'evento' => $evento], 201);
    }

    public function update(Request $request, int $id)
    {
        $evento = DB::table('calendario')->where('EventoId', $id)->first();
        if (!$evento) {
            return response()->json(['message' => 'Evento no encontrado.'], 404);
        }

        $data = $request->validate([
            'titulo'       => 'sometimes|string|max:150',
            'fecha_inicio' => 'sometimes|date',
            'fecha_fin'    => 'nullable|date',
            'descripcion'  => 'nullable|string',
            'tipo_evento'  => 'nullable|in:' . implode(',', self::TIPOS),
            'color'        => 'nullable|string|max:20',
        ]);

        $update = ['UpdatedAt' => now()];
        if (array_key_exists('titulo', $data))       $update['Titulo']      = $data['titulo'];
        if (array_key_exists('fecha_inicio', $data))  $update['FechaInicio'] = $data['fecha_inicio'];
        if (array_key_exists('fecha_fin', $data))     $update['FechaFin']    = $data['fecha_fin'];
        if (array_key_exists('descripcion', $data))   $update['Descripcion'] = $data['descripcion'];
        if (array_key_exists('tipo_evento', $data))   $update['TipoEvento']  = $data['tipo_evento'];
        if (array_key_exists('color', $data))         $update['Color']       = $data['color'];

        DB::table('calendario')->where('EventoId', $id)->update($update);

        $evento = DB::table('calendario')->where('EventoId', $id)->first();

        return response()->json(['success' => true, 'evento' => $evento]);
    }

    public function toggleTachado(int $id)
    {
        $evento = DB::table('calendario')->where('EventoId', $id)->first();
        if (!$evento) {
            return response()->json(['message' => 'Evento no encontrado.'], 404);
        }

        $nuevo = !$evento->Tachado;

        DB::table('calendario')->where('EventoId', $id)->update([
            'Tachado'   => $nuevo,
            'UpdatedAt' => now(),
        ]);

        return response()->json(['success' => true, 'tachado' => $nuevo]);
    }

    public function destroy(int $id)
    {
        $deleted = DB::table('calendario')->where('EventoId', $id)->delete();

        if (!$deleted) {
            return response()->json(['message' => 'Evento no encontrado.'], 404);
        }

        return response()->json(['success' => true]);
    }
}
