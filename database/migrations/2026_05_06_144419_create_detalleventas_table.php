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
        Schema::create('detalleventas', function (Blueprint $table) {
            $table->integer('DetalleVentaId', true);
            $table->integer('VentaId')->nullable()->index('ventaid');
            $table->integer('ProductoId')->nullable()->index('productoid');
            $table->integer('Cantidad')->nullable();
            $table->decimal('PrecioUnitario', 10)->nullable();
            $table->decimal('DescuentoPct', 5)->nullable()->default(0);
            $table->decimal('Subtotal', 10)->nullable()->storedAs('`Cantidad` * `PrecioUnitario`');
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
        Schema::dropIfExists('detalleventas');
    }
};
