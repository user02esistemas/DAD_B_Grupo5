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
        Schema::create('productos', function (Blueprint $table) {
            $table->integer('ProductoId', true);
            $table->string('Codigo', 30)->nullable();
            $table->string('Nombre', 100)->nullable();
            $table->string('Marca', 80)->nullable();
            $table->text('Descripcion')->nullable();
            $table->integer('CategoriaId')->nullable()->index('categoriaid');
            $table->decimal('Precio', 10)->nullable();
            $table->integer('Stock')->nullable();
            $table->boolean('CorreoEnviado')->nullable()->default(false);
            $table->integer('StockMinimo')->nullable()->default(5);
            $table->enum('Estado', ['Activo', 'Inactivo'])->nullable()->default('Activo');
            $table->string('Unidad', 20)->nullable()->default('UND');
            $table->string('Foto', 100)->nullable();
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
        Schema::dropIfExists('productos');
    }
};
