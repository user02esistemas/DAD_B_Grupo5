<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DireccionCliente extends Model
{
    protected $table = 'direcciones_clientes';
    protected $primaryKey = 'DireccionId';

    const CREATED_AT = 'CreatedAt';
    const UPDATED_AT = 'UpdatedAt';

    protected $fillable = [
        'ClienteEmail',
        'Calle',
        'Departamento',
        'Provincia',
        'Distrito',
        'Apartamento',
        'NombreContacto',
        'TelefonoContacto',
        'EsPredeterminada',
    ];

    protected $casts = [
        'EsPredeterminada' => 'boolean',
    ];
}
