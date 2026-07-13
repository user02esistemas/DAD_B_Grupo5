<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class Trabajador extends Model
{
    use SoftDeletes;  // Maneja DeletedAt automáticamente

    // Especificamos la tabla si no sigue la convención (trabajadors/trabajadores)
    protected $table = 'Trabajadores';

    // Clave primaria personalizada
    protected $primaryKey = 'TrabajadorId';

    // Desactivamos timestamps automáticos si manejas UpdatedAt/DeletedAt manualmente.
    // Pero con SoftDeletes es mejor activarlos.
    public $timestamps = false;  // ← Cambia a true si vas a usar created_at/updated_at

    // Si tu columna de borrado suave se llama 'DeletedAt', se lo indicamos a Laravel
    const DELETED_AT = 'DeletedAt';
    
    // Atributos que se pueden asignar masivamente
    protected $fillable = [
        'PersonaId',
        'CargoId',
        'FechaInicio',
        'FechaFin',
        'Salario',
    ];

    // Fechas que deben ser instancias Carbon
    protected $dates = ['FechaInicio', 'FechaFin', 'DeletedAt'];

    /* ============================================================
        RELACIONES
    ============================================================ */
    
    /**
     * Un trabajador pertenece a una Persona
     */
    public function persona()
    {
        return $this->belongsTo(Persona::class, 'PersonaId', 'Id');
    }

    /**
     * Un trabajador pertenece a un Cargo
     */
    public function cargo()
    {
        return $this->belongsTo(Cargo::class, 'CargoId', 'CargoId');
    }

    /**
     * Un trabajador puede tener un Usuario asociado (a través de PersonaId)
     * (Si solo hay un usuario por persona, puedes definir una relación hasOneThrough,
     * pero normalmente accedemos desde Persona)
     */
    public function usuario()
    {
        // Suponiendo que la tabla Usuarios tiene PersonaId y relación 1:1
        return $this->hasOneThrough(
            Usuario::class,
            Persona::class,
            'Id',           // Foreign key on Personas table...
            'PersonaId',    // Foreign key on Usuarios table...
            'PersonaId',    // Local key on Trabajadores table...
            'Id'            // Local key on Personas table...
        );
    }

    /* ============================================================
        SCOPES LOCALES (Filtros reutilizables)
    ============================================================ */
    
    /**
     * Solo trabajadores activos (DeletedAt nulo)
     */
    public function scopeActivo($query)
    {
        return $query->whereNull('DeletedAt');
    }

    /**
     * Trabajadores con cargo distinto a Limpieza
     */
    public function scopeSinLimpieza($query)
    {
        return $query->whereHas('cargo', function ($q) {
            $q->where('Nombre', '!=', 'Limpieza');
        });
    }

    /* ============================================================
        MÉTODOS ESTÁTICOS (equivalente a los del modelo antiguo)
    ============================================================ */

    /**
     * Obtener todos los trabajadores con datos completos.
     * Reemplaza a getTrabajadores()
     */
    public static function listarTrabajadores()
    {
        return self::with(['persona', 'cargo'])
            ->orderBy('DeletedAt', 'asc')
            ->orderBy('TrabajadorId', 'desc')
            ->get();
    }

    /**
     * Obtener trabajadores sin el cargo de Limpieza.
     * Reemplaza a getTrabajadoresSinLimpieza()
     */
    public static function listarSinLimpieza()
    {
        return self::with(['persona', 'cargo'])
            ->activo()            // solo activos
            ->sinLimpieza()       // sin cargo limpieza
            ->orderBy('persona.Nombre')  // ordenar por nombre desde la relación
            ->orderBy('persona.Apellido')
            ->get();
    }

    /**
     * Obtener todos los cargos activos.
     * NOTA: Esto es más natural en el modelo Cargo, pero lo mantengo aquí por fidelidad.
     * Reemplaza a getCargos()
     */
    public static function listarCargos()
    {
        return Cargo::whereNull('DeletedAt')->orderBy('Nombre')->get();
    }

    /**
     * Obtener trabajador por ID con toda su información.
     * Reemplaza a getTrabajadorById($id)
     */
    public static function obtenerPorId($id)
    {
        return self::with(['persona', 'cargo'])->find($id);
    }

    /**
     * Verificar si un DNI ya existe en trabajadores activos.
     * Reemplaza a existeDNI($dni)
     */
    public static function existeDNI($dni)
    {
        return self::whereHas('persona', function ($q) use ($dni) {
                $q->where('NumeroDocumento', $dni);
            })
            ->activo()
            ->exists();
    }

    /**
     * Crear un nuevo trabajador junto con su persona (transacción).
     * Reemplaza a createTrabajador(...)
     */
    public static function crear($nombre, $apellido, $numeroDocumento, $telefono, $cargoId, $fechaInicio, $salario)
    {
        return DB::transaction(function () use ($nombre, $apellido, $numeroDocumento, $telefono, $cargoId, $fechaInicio, $salario) {
            // 1. Crear persona
            $persona = Persona::create([
                'Nombre'          => $nombre,
                'Apellido'        => $apellido,
                'NumeroDocumento' => $numeroDocumento,
                'Telefono'        => $telefono,
            ]);

            // 2. Crear trabajador
            $trabajador = self::create([
                'PersonaId'    => $persona->Id,
                'CargoId'      => $cargoId,
                'FechaInicio'  => $fechaInicio,
                'Salario'      => $salario,
            ]);

            return $trabajador;
        });
    }

    /**
     * Actualizar datos del trabajador y su persona.
     * Reemplaza a updateTrabajador(...)
     */
    public static function actualizar($trabajadorId, $nombre, $apellido, $telefono, $cargoId, $fechaInicio, $salario)
    {
        return DB::transaction(function () use ($trabajadorId, $nombre, $apellido, $telefono, $cargoId, $fechaInicio, $salario) {
            $trabajador = self::findOrFail($trabajadorId);

            // Actualizar persona
            $trabajador->persona->update([
                'Nombre'   => $nombre,
                'Apellido' => $apellido,
                'Telefono' => $telefono,
            ]);

            // Actualizar trabajador
            $trabajador->update([
                'CargoId'     => $cargoId,
                'FechaInicio' => $fechaInicio,
                'Salario'     => $salario,
            ]);

            return $trabajador;
        });
    }

    /**
     * Eliminar suavemente (soft delete) y desactivar usuario.
     * Reemplaza a deleteTrabajador($id)
     */
    public static function eliminar($id)
    {
        return DB::transaction(function () use ($id) {
            $trabajador = self::findOrFail($id);
            
            // Desactivar usuario asociado
            if ($usuario = $trabajador->usuario) {
                $usuario->update([
                    'DeletedAt' => Carbon::now(),
                    'Estado'    => 'Inactivo',
                ]);
            }

            // Soft delete del trabajador (pondrá DeletedAt = now())
            $trabajador->delete();

            return $trabajador;
        });
    }

    /**
     * Restaurar un trabajador (quitar soft delete) y reactivar usuario.
     * Reemplaza a restoreTrabajador($id)
     */
    public static function restaurar($id)
    {
        return DB::transaction(function () use ($id) {
            // withTrashed() para incluir los borrados suavemente
            $trabajador = self::withTrashed()->findOrFail($id);
            
            // Reactivar usuario
            if ($usuario = $trabajador->usuario()->withTrashed()->first()) {
                $usuario->update([
                    'DeletedAt' => null,
                    'Estado'    => 'Activo',
                ]);
            }

            // Restaurar trabajador (pondrá DeletedAt = null)
            $trabajador->restore();

            return $trabajador;
        });
    }

    /**
     * Eliminar permanentemente de la base de datos.
     * Reemplaza a deleteTrabajadorPermanente($id)
     */
    public static function eliminarPermanente($id)
    {
        return DB::transaction(function () use ($id) {
            $trabajador = self::withTrashed()->findOrFail($id);
            
            // Opcional: eliminar persona asociada (descomenta si lo necesitas)
            // $trabajador->persona->delete();
            
            // Force delete
            $trabajador->forceDelete();

            return true;
        });
    }
}
