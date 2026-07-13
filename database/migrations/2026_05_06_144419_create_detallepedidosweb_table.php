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
        Schema::create('detallepedidosweb', function (Blueprint $table) {
            $table->integer('DetallePedidoWebId', true);
            $table->integer('PedidoWebId')->index('idx_detallepedidosweb_pedido');
            $table->integer('ProductoId')->index('idx_detallepedidosweb_producto');
            $table->integer('Cantidad');
            $table->decimal('PrecioUnitario', 10);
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
        Schema::dropIfExists('detallepedidosweb');
    }
};
