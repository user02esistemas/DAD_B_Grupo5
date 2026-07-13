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
        Schema::create('cajamovimientos', function (Blueprint $table) {
            $table->integer('MovimientoId', true);
            $table->integer('CajaSesionId')->index('idx_cajamov_sesion');
            $table->enum('Tipo', ['Ingreso', 'Egreso']);
            $table->enum('Origen', ['Venta', 'Compra', 'Gasto', 'Otro']);
            $table->integer('ReferenciaId')->nullable();
            $table->string('Descripcion')->nullable();
            $table->decimal('Monto', 10);
            $table->dateTime('FechaHora')->useCurrent();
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
        Schema::dropIfExists('cajamovimientos');
    }
};
