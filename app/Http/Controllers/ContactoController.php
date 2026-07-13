<?php

namespace App\Http\Controllers;

use App\Models\Contacto;
use Illuminate\Http\Request;

class ContactoController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre'   => 'required|string|max:120',
            'email'    => 'required|email|max:160',
            'telefono' => 'nullable|string|max:20',
            'asunto'   => 'required|string|max:200',
            'mensaje'  => 'required|string|max:2000',
        ], [
            'nombre.required'  => 'El nombre es obligatorio.',
            'email.required'   => 'El correo es obligatorio.',
            'email.email'      => 'El correo no tiene un formato válido.',
            'asunto.required'  => 'El asunto es obligatorio.',
            'mensaje.required' => 'El mensaje es obligatorio.',
        ]);

        Contacto::create($validated);

        return response()->json([
            'ok'      => true,
            'mensaje' => '¡Mensaje enviado! Nos pondremos en contacto contigo pronto.',
        ], 201);
    }

    public function index()
    {
        $contactos = Contacto::orderByDesc('created_at')->get();
        return response()->json($contactos);
    }

    public function marcarLeido(int $id)
    {
        $contacto = Contacto::findOrFail($id);
        $contacto->update(['estado' => 'leido']);
        return response()->json(['ok' => true]);
    }

    public function marcarRespondido(int $id)
    {
        $contacto = Contacto::findOrFail($id);
        $contacto->update(['estado' => 'respondido']);
        return response()->json(['ok' => true]);
    }

    public function destroy(int $id)
    {
        Contacto::findOrFail($id)->delete();
        return response()->json(['ok' => true]);
    }
}
