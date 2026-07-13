<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pedidosweb', function (Blueprint $table) {
            $table->dateTime('EnviadoAt')->nullable()->after('Estado');
            $table->dateTime('EntregadoAt')->nullable()->after('EnviadoAt');
        });
    }

    public function down(): void
    {
        Schema::table('pedidosweb', function (Blueprint $table) {
            $table->dropColumn(['EnviadoAt', 'EntregadoAt']);
        });
    }
};
