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
        Schema::table('detallecompras', function (Blueprint $table) {
            $table->foreign(['CompraId'], 'detallecompras_ibfk_1')->references(['CompraId'])->on('compras')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['ProductoId'], 'detallecompras_ibfk_2')->references(['ProductoId'])->on('productos')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('detallecompras', function (Blueprint $table) {
            $table->dropForeign('detallecompras_ibfk_1');
            $table->dropForeign('detallecompras_ibfk_2');
        });
    }
};
