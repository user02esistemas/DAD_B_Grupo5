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
        Schema::table('clientes', function (Blueprint $table) {
            $table->foreign(['PersonaId'], 'clientes_ibfk_1')->references(['Id'])->on('personas')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['PersonaId'], 'fk_clientes_personas')->references(['Id'])->on('personas')->onUpdate('restrict')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('clientes', function (Blueprint $table) {
            $table->dropForeign('clientes_ibfk_1');
            $table->dropForeign('fk_clientes_personas');
        });
    }
};
