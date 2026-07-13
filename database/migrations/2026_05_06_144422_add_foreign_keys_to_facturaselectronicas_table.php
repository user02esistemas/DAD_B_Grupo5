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
        Schema::table('facturaselectronicas', function (Blueprint $table) {
            $table->foreign(['VentaId'], 'facturaselectronicas_ibfk_1')->references(['VentaId'])->on('ventas')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('facturaselectronicas', function (Blueprint $table) {
            $table->dropForeign('facturaselectronicas_ibfk_1');
        });
    }
};
