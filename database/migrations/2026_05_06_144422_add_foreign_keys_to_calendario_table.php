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
        Schema::table('calendario', function (Blueprint $table) {
            $table->foreign(['CompraId'], 'calendario_ibfk_1')->references(['CompraId'])->on('compras')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['ProveedorId'], 'calendario_ibfk_2')->references(['ProveedorId'])->on('proveedores')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['ProductoId'], 'calendario_ibfk_3')->references(['ProductoId'])->on('productos')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('calendario', function (Blueprint $table) {
            $table->dropForeign('calendario_ibfk_1');
            $table->dropForeign('calendario_ibfk_2');
            $table->dropForeign('calendario_ibfk_3');
        });
    }
};
