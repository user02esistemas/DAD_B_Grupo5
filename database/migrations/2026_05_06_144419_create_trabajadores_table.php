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
        Schema::create('trabajadores', function (Blueprint $table) {
            $table->integer('TrabajadorId', true);
            $table->integer('PersonaId')->nullable()->index('personaid');
            $table->integer('CargoId')->nullable()->index('cargoid');
            $table->date('FechaInicio')->nullable();
            $table->date('FechaFin')->nullable();
            $table->decimal('Salario', 10)->nullable();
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
        Schema::dropIfExists('trabajadores');
    }
};
