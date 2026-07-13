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
        Schema::table('detallepedidosweb', function (Blueprint $table) {
            $table->foreign(['PedidoWebId'], 'fk_detallepedidosweb_pedido')->references(['PedidoWebId'])->on('pedidosweb')->onUpdate('cascade')->onDelete('cascade');
            $table->foreign(['ProductoId'], 'fk_detallepedidosweb_producto')->references(['ProductoId'])->on('productos')->onUpdate('cascade')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('detallepedidosweb', function (Blueprint $table) {
            $table->dropForeign('fk_detallepedidosweb_pedido');
            $table->dropForeign('fk_detallepedidosweb_producto');
        });
    }
};
