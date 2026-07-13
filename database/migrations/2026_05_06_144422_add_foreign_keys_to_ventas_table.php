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
        Schema::table('ventas', function (Blueprint $table) {
            $table->foreign(['CajaSesionId'], 'fk_ventas_cajasesion')->references(['CajaSesionId'])->on('cajasesiones')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['ClienteId'], 'ventas_ibfk_1')->references(['ClienteId'])->on('clientes')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['TrabajadorId'], 'ventas_ibfk_2')->references(['TrabajadorId'])->on('trabajadores')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['MetodoPagoId'], 'ventas_ibfk_3')->references(['MetodoPagoId'])->on('metodopago')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['TipoComprobante'], 'ventas_ibfk_4')->references(['Codigo'])->on('comprobantes')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('ventas', function (Blueprint $table) {
            $table->dropForeign('fk_ventas_cajasesion');
            $table->dropForeign('ventas_ibfk_1');
            $table->dropForeign('ventas_ibfk_2');
            $table->dropForeign('ventas_ibfk_3');
            $table->dropForeign('ventas_ibfk_4');
        });
    }
};
