<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class Asistencia extends Model
{
    // Nombre de la tabla (solo si no sigue la convención plural "asistencias")
    protected $table = 'Asistencia';

    // Clave primaria (por defecto es 'id', pero tu tabla usa 'AsistenciaId')
    protected $primaryKey = 'AsistenciaId';

    // Si tu tabla no tiene timestamps (created_at, updated_at) o tienen nombres distintos
    public $timestamps = false; // Comentamos esto si manejas auditoría con tus propios campos

    // Atributos que se pueden asignar masivamente
    protected $fillable = [
        'TrabajadorId',
        'Fecha',
        'HoraEntrada',
        'HoraSalida',
        'Estado',
        'Observaciones',
    ];

    // Si quieres usar timestamps de Laravel y tienes UpdatedAt/UpdatedBy, puedes personalizarlo.
    // const CREATED_AT = 'CreatedAt';
    // const UPDATED_AT = 'UpdatedAt';

    /* ============================================================
        RELACIONES
    ============================================================ */
    
    // Una asistencia pertenece a un Trabajador
    public function trabajador()
    {
        return $this->belongsTo(Trabajador::class, 'TrabajadorId', 'TrabajadorId');
    }

    // Si necesitas acceder directamente a Persona a través de Trabajador, 
    // puedes hacer una relación hasOneThrough o acceder mediante $this->trabajador->persona
    // Pero para queries, es mejor usar joins o relaciones anidadas.

    /* ============================================================
        SCOPES LOCALES (Para filtros reutilizables)
    ============================================================ */
    
    // Filtro por fecha
    public function scopePorFecha($query, $fecha)
    {
        if ($fecha) {
            return $query->where('Fecha', $fecha);
        }
        return $query;
    }

    // Filtro por estado
    public function scopePorEstado($query, $estado)
    {
        if ($estado) {
            return $query->where('Estado', $estado);
        }
        return $query;
    }

    // Filtro por trabajador
    public function scopeDelTrabajador($query, $trabajadorId)
    {
        return $query->where('TrabajadorId', $trabajadorId);
    }

    /* ============================================================
        QUERIES (Antiguamente en tu modelo)
    ============================================================ */

    /**
     * Listar todas las asistencias con datos del trabajador y cargo.
     * Reemplaza a listarAsistencias()
     */
    public static function listarAsistencias()
    {
        return self::with(['trabajador.persona', 'trabajador.cargo'])
                   ->orderBy('Fecha', 'desc')
                   ->get();
    }

    /**
     * Listar asistencias con filtros opcionales.
     * Reemplaza a listarAsistenciasFiltradas($fecha, $estado)
     */
    public static function listarAsistenciasFiltradas($fecha = null, $estado = null)
    {
        return self::with(['trabajador.persona', 'trabajador.cargo'])
                   ->porFecha($fecha)
                   ->porEstado($estado)
                   ->orderBy('Fecha', 'desc')
                   ->get();
    }

    /**
     * Buscar asistencia por ID.
     * Reemplaza a buscarPorId($id)
     */
    public static function buscarPorId($id)
    {
        return self::with(['trabajador.persona', 'trabajador.cargo'])
                   ->find($id);
    }

    /**
     * Obtener la asistencia de hoy para un trabajador.
     * Reemplaza a obtenerAsistenciaHoy($trabajadorId)
     */
    public static function obtenerAsistenciaHoy($trabajadorId)
    {
        return self::where('TrabajadorId', $trabajadorId)
                   ->whereDate('Fecha', Carbon::today())
                   ->first();
    }

    /**
     * Marcar entrada.
     * Reemplaza a marcarEntrada($trabajadorId)
     */
    public static function marcarEntrada($trabajadorId)
    {
        return self::create([
            'TrabajadorId' => $trabajadorId,
            'Fecha' => Carbon::today(),
            'HoraEntrada' => Carbon::now()->format('H:i:s'),
            'Estado' => 'Presente',
        ]);
    }

    /**
     * Marcar salida.
     * Reemplaza a marcarSalida($asistenciaId)
     */
    public static function marcarSalida($asistenciaId)
    {
        $asistencia = self::findOrFail($asistenciaId);
        $asistencia->HoraSalida = Carbon::now()->format('H:i:s');
        $asistencia->save();
        return $asistencia;
    }

    /* ============================================================
        MÉTODOS DE INSTANCIA (si los necesitas como objeto)
    ============================================================ */
    
    /**
     * Actualizar un registro.
     * Reemplaza a actualizar($data, $userId)
     */
    public function actualizarDatos($data, $userId = null)
    {
        $this->TrabajadorId = $data['TrabajadorId'];
        $this->Fecha = $data['Fecha'];
        $this->HoraEntrada = $data['HoraEntrada'] ?: null;
        $this->HoraSalida = $data['HoraSalida'] ?: null;
        $this->Estado = $data['Estado'];
        $this->Observaciones = $data['Observaciones'] ?? $this->Observaciones;
        // $this->UpdatedBy = $userId; // Si tienes este campo y no usas timestamps automáticos
        $this->save();
    }

    /**
     * Eliminar definitivo o suave (depende de tu lógica de negocio).
     * Reemplaza a eliminar($id)
     */
    public static function eliminarAsistencia($id)
    {
        $asistencia = self::findOrFail($id);
        // Si usas softdeletes, asegúrate de importar el trait y configurar la columna DeletedAt
        // $asistencia->delete(); // Soft delete
        $asistencia->forceDelete(); // Eliminación definitiva como tu código original
    }
}