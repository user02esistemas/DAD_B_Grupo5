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
        Schema::table('notacredito', function (Blueprint $table) {
            $table->foreign(['CompraId'], 'fk_nota_credito_compra')->references(['CompraId'])->on('compras')->onUpdate('restrict')->onDelete('cascade');
            $table->foreign(['VentaId'], 'notacredito_ibfk_1')->references(['VentaId'])->on('ventas')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('notacredito', function (Blueprint $table) {
            $table->dropForeign('fk_nota_credito_compra');
            $table->dropForeign('notacredito_ibfk_1');
        });
    }
};
