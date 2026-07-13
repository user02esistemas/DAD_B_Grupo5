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
        Schema::table('usuariorol', function (Blueprint $table) {
            $table->foreign(['UsuarioId'], 'usuariorol_ibfk_1')->references(['Id'])->on('usuarios')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['RolId'], 'usuariorol_ibfk_2')->references(['RolId'])->on('roles')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('usuariorol', function (Blueprint $table) {
            $table->dropForeign('usuariorol_ibfk_1');
            $table->dropForeign('usuariorol_ibfk_2');
        });
    }
};
