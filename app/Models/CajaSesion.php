<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CajaSesion extends Model
{
    protected $table      = 'cajasesiones';
    protected $primaryKey = 'CajaSesionId';

    const CREATED_AT = 'CreatedAt';
    const UPDATED_AT = 'UpdatedAt';

    protected $fillable = [
        'UsuarioId', 'FechaApertura', 'MontoApertura',
        'FechaCierre', 'MontoCierreSistema', 'MontoCierreReal',
        'Diferencia', 'Estado', 'Observaciones',
    ];
}
