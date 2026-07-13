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
        Schema::table('notacreditodetalle', function (Blueprint $table) {
            $table->foreign(['NotaCreditoId'], 'notacreditodetalle_ibfk_1')->references(['NotaCreditoId'])->on('notacredito')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['ProductoId'], 'notacreditodetalle_ibfk_2')->references(['ProductoId'])->on('productos')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notacreditodetalle', function (Blueprint $table) {
            $table->dropForeign('notacreditodetalle_ibfk_1');
            $table->dropForeign('notacreditodetalle_ibfk_2');
        });
    }
};
