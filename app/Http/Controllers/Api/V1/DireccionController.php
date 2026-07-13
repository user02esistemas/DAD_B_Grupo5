<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\DireccionCliente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Libreta de direcciones de entrega del cliente (app Android). Ligada por
// EmailCliente, igual que los pedidos: el cliente autenticado (JWT de
// auth-service) no tiene por que existir en la tabla `clientes` interna.
class DireccionController extends Controller
{
    public function index(Request $request)
    {
        $cliente = $request->attributes->get('cliente');

        $direcciones = DireccionCliente::where('ClienteEmail', $cliente['email'])
            ->whereNull('DeletedAt')
            ->orderByDesc('EsPredeterminada')
            ->orderByDesc('CreatedAt')
            ->get();

        return response()->json(['success' => true, 'direcciones' => $direcciones]);
    }

    public function store(Request $request)
    {
        $cliente = $request->attributes->get('cliente');
        $data = $this->validarDatos($request);

        $direccion = DB::transaction(function () use ($cliente, $data) {
            if ($data['es_predeterminada']) {
                DireccionCliente::where('ClienteEmail', $cliente['email'])->update(['EsPredeterminada' => false]);
            }

            $nueva = DireccionCliente::create([
                'ClienteEmail' => $cliente['email'],
                'Calle' => $data['calle'],
                'Departamento' => $data['departamento'],
                'Provincia' => $data['provincia'],
                'Distrito' => $data['distrito'],
                'Apartamento' => $data['apartamento'],
                'NombreContacto' => $data['nombre_contacto'],
                'TelefonoContacto' => $data['telefono_contacto'],
                'EsPredeterminada' => $data['es_predeterminada'],
            ]);

            if (!DireccionCliente::where('ClienteEmail', $cliente['email'])->where('EsPredeterminada', true)->exists()) {
                $nueva->update(['EsPredeterminada' => true]);
            }

            return $nueva->fresh();
        });

        return response()->json(['success' => true, 'direccion' => $direccion], 201);
    }

    public function update(Request $request, int $id)
    {
        $cliente = $request->attributes->get('cliente');
        $direccion = DireccionCliente::where('DireccionId', $id)
            ->where('ClienteEmail', $cliente['email'])
            ->whereNull('DeletedAt')
            ->firstOrFail();

        $data = $this->validarDatos($request);

        DB::transaction(function () use ($direccion, $data, $cliente) {
            if ($data['es_predeterminada']) {
                DireccionCliente::where('ClienteEmail', $cliente['email'])
                    ->where('DireccionId', '!=', $direccion->DireccionId)
                    ->update(['EsPredeterminada' => false]);
            }

            $direccion->update([
                'Calle' => $data['calle'],
                'Departamento' => $data['departamento'],
                'Provincia' => $data['provincia'],
                'Distrito' => $data['distrito'],
                'Apartamento' => $data['apartamento'],
                'NombreContacto' => $data['nombre_contacto'],
                'TelefonoContacto' => $data['telefono_contacto'],
                'EsPredeterminada' => $data['es_predeterminada'],
            ]);
        });

        return response()->json(['success' => true, 'direccion' => $direccion->fresh()]);
    }

    public function marcarPredeterminada(Request $request, int $id)
    {
        $cliente = $request->attributes->get('cliente');
        $direccion = DireccionCliente::where('DireccionId', $id)
            ->where('ClienteEmail', $cliente['email'])
            ->whereNull('DeletedAt')
            ->firstOrFail();

        DB::transaction(function () use ($cliente, $direccion) {
            DireccionCliente::where('ClienteEmail', $cliente['email'])->update(['EsPredeterminada' => false]);
            $direccion->update(['EsPredeterminada' => true]);
        });

        return response()->json(['success' => true, 'direccion' => $direccion->fresh()]);
    }

    private function validarDatos(Request $request): array
    {
        $validado = $request->validate([
            'calle' => 'required|string|max:255',
            'departamento' => 'nullable|string|max:100',
            'provincia' => 'nullable|string|max:100',
            'distrito' => 'nullable|string|max:100',
            'apartamento' => 'nullable|string|max:100',
            'nombre_contacto' => 'nullable|string|max:150',
            'telefono_contacto' => 'nullable|string|max:20',
            'es_predeterminada' => 'boolean',
        ]);

        $defaults = [
            'departamento' => null,
            'provincia' => null,
            'distrito' => null,
            'apartamento' => null,
            'nombre_contacto' => null,
            'telefono_contacto' => null,
            'es_predeterminada' => false,
        ];

        return array_merge($defaults, $validado);
    }
}
