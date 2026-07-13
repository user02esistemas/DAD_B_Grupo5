<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pedidosweb', function (Blueprint $table) {
            // Pedidos ya existentes quedan en 'Web' (el default): no hay forma
            // confiable de saber retroactivamente cuales vinieron de la app.
            $table->enum('Origen', ['App', 'Web'])->default('Web')->after('TipoEntrega');
        });
    }

    public function down(): void
    {
        Schema::table('pedidosweb', function (Blueprint $table) {
            $table->dropColumn('Origen');
        });
    }
};
