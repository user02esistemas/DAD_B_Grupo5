<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CalificacionProducto extends Model
{
    protected $table = 'calificaciones_productos';
    protected $primaryKey = 'CalificacionId';

    const CREATED_AT = 'CreatedAt';
    const UPDATED_AT = 'UpdatedAt';

    protected $fillable = [
        'ProductoId',
        'ClienteEmail',
        'ClienteNombre',
        'Estrellas',
        'Comentario',
    ];

    protected $casts = [
        'Estrellas' => 'integer',
    ];
}
