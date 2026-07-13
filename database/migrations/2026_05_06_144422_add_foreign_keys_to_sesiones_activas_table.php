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
        Schema::table('sesiones_activas', function (Blueprint $table) {
            $table->foreign(['UsuarioId'], 'sesiones_activas_ibfk_1')->references(['Id'])->on('usuarios')->onUpdate('restrict')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sesiones_activas', function (Blueprint $table) {
            $table->dropForeign('sesiones_activas_ibfk_1');
        });
    }
};
