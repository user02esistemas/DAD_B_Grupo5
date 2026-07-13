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
        Schema::create('auditoria', function (Blueprint $table) {
            $table->comment('Registro de auditor├¡a de acciones de usuarios');
            $table->integer('AuditoriaId', true);
            $table->integer('UsuarioId')->index('idx_usuario');
            $table->string('Accion', 100)->index('idx_accion')->comment('Tipo de acci├│n: Login, Crear Usuario, Editar Producto, etc.');
            $table->text('Detalle')->nullable()->comment('Informaci├│n adicional sobre la acci├│n realizada');
            $table->dateTime('Fecha')->index('idx_fecha')->comment('Fecha y hora exacta de la acci├│n');
            $table->string('IpAddress', 45)->nullable()->comment('Direcci├│n IP del usuario (opcional)');
            $table->string('UserAgent')->nullable()->comment('Navegador y sistema operativo (opcional)');
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('auditoria');
    }
};
