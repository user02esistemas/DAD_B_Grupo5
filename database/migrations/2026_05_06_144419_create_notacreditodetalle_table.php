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
        Schema::create('notacreditodetalle', function (Blueprint $table) {
            $table->integer('NotaCreditoDetalleId', true);
            $table->integer('NotaCreditoId')->index('notacreditoid');
            $table->integer('ProductoId')->index('productoid');
            $table->decimal('Cantidad', 10);
            $table->decimal('Precio', 10);
            $table->decimal('Subtotal', 10);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notacreditodetalle');
    }
};
