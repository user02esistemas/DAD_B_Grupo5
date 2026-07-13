<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PreguntaProducto extends Model
{
    protected $table = 'preguntas_productos';
    protected $primaryKey = 'PreguntaId';

    const CREATED_AT = 'CreatedAt';
    const UPDATED_AT = 'UpdatedAt';

    protected $fillable = [
        'ProductoId',
        'ClienteEmail',
        'ClienteNombre',
        'Pregunta',
        'Respuesta',
        'RespondidoPor',
        'RespondidoAt',
        'Estado',
    ];

    protected $casts = [
        'RespondidoAt' => 'datetime',
    ];
}
