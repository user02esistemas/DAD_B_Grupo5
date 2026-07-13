<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('direcciones_clientes', function (Blueprint $table) {
            $table->id('DireccionId');
            $table->string('ClienteEmail', 100)->index();
            $table->string('Calle', 255);
            $table->string('Departamento', 100)->nullable();
            $table->string('Provincia', 100)->nullable();
            $table->string('Distrito', 100)->nullable();
            $table->string('Apartamento', 100)->nullable();
            $table->string('NombreContacto', 150)->nullable();
            $table->string('TelefonoContacto', 20)->nullable();
            $table->boolean('EsPredeterminada')->default(false);
            $table->dateTime('CreatedAt')->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable();
            $table->dateTime('DeletedAt')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('direcciones_clientes');
    }
};
