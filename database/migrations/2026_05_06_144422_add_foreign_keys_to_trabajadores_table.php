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
        Schema::table('trabajadores', function (Blueprint $table) {
            $table->foreign(['PersonaId'], 'trabajadores_ibfk_1')->references(['Id'])->on('personas')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['CargoId'], 'trabajadores_ibfk_2')->references(['CargoId'])->on('cargos')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('trabajadores', function (Blueprint $table) {
            $table->dropForeign('trabajadores_ibfk_1');
            $table->dropForeign('trabajadores_ibfk_2');
        });
    }
};
