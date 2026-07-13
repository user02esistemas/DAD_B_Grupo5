<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('asistencia', function (Blueprint $table) {
            $table->integer('AsistenciaId', true);
            $table->integer('TrabajadorId')->index('idx_trabajador');
            $table->date('Fecha')->index('idx_fecha');
            $table->time('HoraEntrada')->nullable();
            $table->time('HoraSalida')->nullable();
            $table->enum('Estado', ['Presente', 'Ausente', 'Tardanza', 'Permiso', 'Vacaciones'])->default('Presente')->index('idx_estado');
            $table->text('Observaciones')->nullable();
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();

            $table->unique(['TrabajadorId', 'Fecha'], 'unique_trabajador_fecha');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('asistencia');
    }
};
