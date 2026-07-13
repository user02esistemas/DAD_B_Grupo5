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
        Schema::create('personas', function (Blueprint $table) {
            $table->integer('Id', true);
            $table->string('TipoPersona', 20)->nullable();
            $table->string('Nombre', 50)->nullable();
            $table->string('Apellido', 50)->nullable();
            $table->integer('TipoDocumento')->nullable()->index('tipodocumento');
            $table->string('NumeroDocumento', 20)->nullable();
            $table->string('Email', 100)->nullable();
            $table->date('FechaNacimiento')->nullable();
            $table->string('Telefono', 15)->nullable();
            $table->string('Direccion', 100)->nullable();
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
        Schema::dropIfExists('personas');
    }
};
