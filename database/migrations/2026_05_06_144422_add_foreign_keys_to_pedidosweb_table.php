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
        Schema::table('pedidosweb', function (Blueprint $table) {
            $table->foreign(['ClienteId'], 'fk_pedidosweb_cliente')->references(['ClienteId'])->on('clientes')->onUpdate('cascade')->onDelete('set null');
            $table->foreign(['MetodoPagoId'], 'fk_pedidosweb_metodopago')->references(['MetodoPagoId'])->on('metodopago')->onUpdate('cascade')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pedidosweb', function (Blueprint $table) {
            $table->dropForeign('fk_pedidosweb_cliente');
            $table->dropForeign('fk_pedidosweb_metodopago');
        });
    }
};
