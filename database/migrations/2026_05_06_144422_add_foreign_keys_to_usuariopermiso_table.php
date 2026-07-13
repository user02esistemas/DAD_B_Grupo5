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
        Schema::table('usuariopermiso', function (Blueprint $table) {
            $table->foreign(['UsuarioId'], 'usuariopermiso_ibfk_1')->references(['Id'])->on('usuarios')->onUpdate('restrict')->onDelete('cascade');
            $table->foreign(['PermisoId'], 'usuariopermiso_ibfk_2')->references(['Id'])->on('permisos')->onUpdate('restrict')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('usuariopermiso', function (Blueprint $table) {
            $table->dropForeign('usuariopermiso_ibfk_1');
            $table->dropForeign('usuariopermiso_ibfk_2');
        });
    }
};
