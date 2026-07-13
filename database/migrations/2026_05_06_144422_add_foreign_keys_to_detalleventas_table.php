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
        Schema::table('detalleventas', function (Blueprint $table) {
            $table->foreign(['VentaId'], 'detalleventas_ibfk_1')->references(['VentaId'])->on('ventas')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['ProductoId'], 'detalleventas_ibfk_2')->references(['ProductoId'])->on('productos')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('detalleventas', function (Blueprint $table) {
            $table->dropForeign('detalleventas_ibfk_1');
            $table->dropForeign('detalleventas_ibfk_2');
        });
    }
};
