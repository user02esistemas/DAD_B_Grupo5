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
        Schema::table('rolpermiso', function (Blueprint $table) {
            $table->foreign(['RolId'], 'rolpermiso_ibfk_1')->references(['RolId'])->on('roles')->onUpdate('restrict')->onDelete('restrict');
            $table->foreign(['PermisoId'], 'rolpermiso_ibfk_2')->references(['Id'])->on('permisos')->onUpdate('restrict')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rolpermiso', function (Blueprint $table) {
            $table->dropForeign('rolpermiso_ibfk_1');
            $table->dropForeign('rolpermiso_ibfk_2');
        });
    }
};
