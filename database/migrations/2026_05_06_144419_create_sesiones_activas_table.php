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
        Schema::create('sesiones_activas', function (Blueprint $table) {
            $table->integer('SesionId', true);
            $table->integer('UsuarioId')->index('idx_usuario');
            $table->string('SessionToken')->index('idx_token');
            $table->timestamp('UltimaActividad')->useCurrentOnUpdate()->useCurrent();
            $table->timestamp('FechaInicio')->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sesiones_activas');
    }
};
