<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('preguntas_productos', function (Blueprint $table) {
            $table->id('PreguntaId');
            $table->integer('ProductoId')->index('idx_preguntas_producto');
            // El cliente viene de auth-service (JWT), no existe FK a una tabla local de clientes.
            $table->string('ClienteEmail');
            $table->string('ClienteNombre');
            $table->text('Pregunta');
            $table->text('Respuesta')->nullable();
            $table->string('RespondidoPor')->nullable();
            $table->dateTime('RespondidoAt')->nullable();
            $table->enum('Estado', ['Pendiente', 'Respondida'])->default('Pendiente');
            $table->timestamp('CreatedAt')->nullable()->useCurrent();
            $table->timestamp('UpdatedAt')->nullable()->useCurrentOnUpdate()->useCurrent();
            $table->timestamp('DeletedAt')->nullable();

            $table->foreign('ProductoId', 'fk_preguntas_producto')
                ->references('ProductoId')->on('productos')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('preguntas_productos');
    }
};
