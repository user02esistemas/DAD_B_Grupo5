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
        Schema::table('compras', function (Blueprint $table) {
            $table->foreign(['ProveedorId'], 'compras_ibfk_1')->references(['ProveedorId'])->on('proveedores')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['TrabajadorId'], 'compras_ibfk_2')->references(['TrabajadorId'])->on('trabajadores')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['MetodoPagoId'], 'compras_ibfk_3')->references(['MetodoPagoId'])->on('metodopago')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['TipoComprobante'], 'compras_ibfk_4')->references(['Codigo'])->on('comprobantes')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('compras', function (Blueprint $table) {
            $table->dropForeign('compras_ibfk_1');
            $table->dropForeign('compras_ibfk_2');
            $table->dropForeign('compras_ibfk_3');
            $table->dropForeign('compras_ibfk_4');
        });
    }
};
