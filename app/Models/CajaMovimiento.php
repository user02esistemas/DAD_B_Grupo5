<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CajaMovimiento extends Model
{
    protected $table      = 'cajamovimientos';
    protected $primaryKey = 'MovimientoId';

    const CREATED_AT = 'CreatedAt';
    const UPDATED_AT = 'UpdatedAt';

    protected $fillable = [
        'CajaSesionId', 'Tipo', 'Origen', 'ReferenciaId',
        'Descripcion', 'Monto', 'FechaHora',
    ];
}
