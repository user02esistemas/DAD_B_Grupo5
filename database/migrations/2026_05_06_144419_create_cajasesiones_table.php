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
        Schema::create('cajasesiones', function (Blueprint $table) {
            $table->integer('CajaSesionId', true);
            $table->integer('UsuarioId')->index('usuarioid');
            $table->dateTime('FechaApertura')->useCurrent();
            $table->decimal('MontoApertura', 10);
            $table->dateTime('FechaCierre')->nullable();
            $table->decimal('MontoCierreSistema', 10)->nullable();
            $table->decimal('MontoCierreReal', 10)->nullable();
            $table->decimal('Diferencia', 10)->nullable();
            $table->enum('Estado', ['Abierta', 'Cerrada'])->nullable()->default('Abierta');
            $table->string('Observaciones')->nullable();
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();
            $table->dateTime('DeletedAt')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cajasesiones');
    }
};
