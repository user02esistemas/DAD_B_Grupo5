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
        Schema::create('detallepedidoweb', function (Blueprint $table) {
            $table->integer('DetallePedidoWebId', true);
            $table->integer('PedidoWebId');
            $table->integer('ProductoId');
            $table->integer('Cantidad')->default(1);
            $table->decimal('PrecioUnitario', 10);
            $table->decimal('Subtotal', 10);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('detallepedidoweb');
    }
};
