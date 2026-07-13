<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('ventas', function (Blueprint $table) {
            if (!Schema::hasColumn('ventas', 'UsuarioId')) {
                $table->integer('UsuarioId')->nullable()->after('TrabajadorId')->index('idx_ventas_usuario');
            }

            if (!Schema::hasColumn('ventas', 'NumeroOperacion')) {
                $table->string('NumeroOperacion', 100)->nullable()->after('MetodoPagoId');
            }
        });
    }

    public function down(): void
    {
        Schema::table('ventas', function (Blueprint $table) {
            if (Schema::hasColumn('ventas', 'NumeroOperacion')) {
                $table->dropColumn('NumeroOperacion');
            }

            if (Schema::hasColumn('ventas', 'UsuarioId')) {
                $table->dropIndex('idx_ventas_usuario');
                $table->dropColumn('UsuarioId');
            }
        });
    }
};
