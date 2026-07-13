<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class Cargo extends Model
{
    use SoftDeletes;      // Para manejar DeletedAt automáticamente

    protected $table = 'Cargos';
    protected $primaryKey = 'CargoId';
    public $timestamps = false;          // Tus tablas no usan created_at/updated_at automáticos
    const DELETED_AT = 'DeletedAt';     // Nombre de la columna de borrado suave

    // Atributos que se pueden asignar de forma masiva
    protected $fillable = ['Nombre'];

    // Si quieres que UpdatedAt se actualice solo, puedes configurarlo:
    // const UPDATED_AT = 'UpdatedAt';

    protected $dates = ['DeletedAt'];

    /* ============================================================
        SCOPES LOCALES (filtros reutilizables)
    ============================================================ */

    /**
     * Filtrar solo cargos activos (DeletedAt nulo)
     */
    public function scopeActivos($query)
    {
        return $query->whereNull('DeletedAt');
    }

    /**
     * Filtrar solo cargos inactivos (DeletedAt no nulo)
     */
    public function scopeInactivos($query)
    {
        return $query->whereNotNull('DeletedAt');
    }

    /**
     * Filtro por término de búsqueda en el nombre
     */
    public function scopeSearch($query, $search)
    {
        if ($search !== '' && $search !== null) {
            return $query->where('Nombre', 'LIKE', "%{$search}%");
        }
        return $query;
    }

    /* ============================================================
        MÉTODOS ESTÁTICOS (equivalente a los del modelo antiguo)
    ============================================================ */

    /**
     * Obtener lista paginada con búsqueda y filtro de estado.
     * Reemplaza a getAll($search, $limit, $offset, $estado)
     */
    public static function listar($search = '', $limit = 5, $offset = 0, $estado = '')
    {
        $query = self::query();

        // Aplicar filtro de estado
        if ($estado === 'activos') {
            $query->activos();
        } elseif ($estado === 'inactivos') {
            $query->inactivos();
        }

        // Aplicar búsqueda
        $query->search($search);

        // Ordenar del más reciente al más antiguo (según CargoId DESC)
        $query->orderBy('CargoId', 'desc');

        // Paginar manualmente con limit y offset
        return $query->limit($limit)->offset($offset)->get();
    }

    /**
     * Contar total de registros según búsqueda y estado.
     * Reemplaza a count($search, $estado)
     */
    public static function contar($search = '', $estado = '')
    {
        $query = self::query();

        if ($estado === 'activos') {
            $query->activos();
        } elseif ($estado === 'inactivos') {
            $query->inactivos();
        }

        $query->search($search);

        return $query->count();
    }

    /**
     * Crear un nuevo cargo.
     * Reemplaza a create($nombre)
     */
    public static function crear($nombre)
    {
        return self::create(['Nombre' => $nombre]);
    }

    /**
     * Obtener cargo por ID.
     * Reemplaza a getById($id)
     */
    public static function obtenerPorId($id)
    {
        return self::find($id);
    }

    /**
     * Actualizar el nombre de un cargo y poner UpdatedAt = NOW().
     * Reemplaza a update($id, $nombre)
     */
    public static function actualizar($id, $nombre)
    {
        $cargo = self::findOrFail($id);
        $cargo->Nombre = $nombre;
        // Si tu columna UpdatedAt existe y no es automática, la actualizamos manualmente
        // $cargo->UpdatedAt = Carbon::now();
        $cargo->save();

        return $cargo;
    }

    /**
     * Cambiar estado: activar/desactivar (toggle DeletedAt).
     * Reemplaza a toggleEstado($id)
     */
    public static function toggleEstado($id)
    {
        // Incluimos los borrados suavemente para poder restaurarlos
        $cargo = self::withTrashed()->findOrFail($id);

        if ($cargo->trashed()) {
            // Está inactivo → restaurar (DeletedAt = null)
            $cargo->restore();
        } else {
            // Está activo → borrar suave (DeletedAt = now())
            $cargo->delete();
        }

        // Actualizar UpdatedAt si lo manejas
        // $cargo->UpdatedAt = Carbon::now();
        // $cargo->save();

        return $cargo->fresh(); // Devuelve el modelo actualizado
    }

    /**
     * Verificar si ya existe un cargo activo con ese nombre, excluyendo un ID opcional.
     * Reemplaza a existsByName($nombre, $excluirId)
     */
    public static function existePorNombre($nombre, $excluirId = null)
    {
        $query = self::activos()->where('Nombre', $nombre);

        if ($excluirId !== null) {
            $query->where('CargoId', '!=', $excluirId);
        }

        return $query->exists();
    }
}