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
        Schema::create('calendario', function (Blueprint $table) {
            $table->integer('EventoId', true);
            $table->string('Titulo', 150);
            $table->dateTime('FechaInicio');
            $table->dateTime('FechaFin')->nullable();
            $table->text('Descripcion')->nullable();
            $table->enum('TipoEvento', ['Producto por llegar', 'Recibo pendiente', 'Mantenimiento', 'Otro'])->nullable()->default('Otro');
            $table->integer('CompraId')->nullable()->index('compraid');
            $table->integer('ProveedorId')->nullable()->index('proveedorid');
            $table->integer('ProductoId')->nullable()->index('productoid');
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();
            $table->string('Color', 20)->nullable()->default('#fe8c24');
            $table->boolean('Tachado')->nullable()->default(false)->comment('0=Activo, 1=Tachado/Completado');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('calendario');
    }
};
