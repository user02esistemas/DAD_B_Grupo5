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
        Schema::create('proveedores', function (Blueprint $table) {
            $table->integer('ProveedorId', true);
            $table->string('RazonSocial', 100)->nullable();
            $table->string('RUC', 20)->nullable();
            $table->string('Telefono', 15)->nullable();
            $table->string('Email', 100)->nullable();
            $table->string('Direccion', 150)->nullable();
            $table->enum('Estado', ['Activo', 'Inactivo'])->nullable()->default('Activo');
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
        Schema::dropIfExists('proveedores');
    }
};
