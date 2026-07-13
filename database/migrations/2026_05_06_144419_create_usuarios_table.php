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
        Schema::create('usuarios', function (Blueprint $table) {
            $table->integer('Id', true);
            $table->string('NombreUsuario', 50)->nullable();
            $table->string('Password', 100)->nullable();
            $table->integer('PersonaId')->nullable()->index('personaid');
            $table->string('Foto', 100)->nullable();
            $table->enum('Estado', ['Activo', 'Inactivo'])->nullable()->default('Activo');
            $table->integer('intentos_fallidos')->nullable()->default(0);
            $table->timestamp('bloqueo_until')->nullable();
            $table->dateTime('ultimo_login')->nullable()->comment('Fecha y hora del ├║ltimo inicio de sesi├│n exitoso');
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();
            $table->dateTime('DeletedAt')->nullable();
            $table->string('TokenRecuperacion', 100)->nullable();
            $table->dateTime('TokenExpira')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('usuarios');
    }
};
