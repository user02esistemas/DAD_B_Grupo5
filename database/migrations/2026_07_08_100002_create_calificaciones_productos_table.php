<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('calificaciones_productos', function (Blueprint $table) {
            $table->id('CalificacionId');
            $table->integer('ProductoId')->index('idx_calificaciones_producto');
            $table->string('ClienteEmail');
            $table->string('ClienteNombre');
            $table->unsignedTinyInteger('Estrellas');
            $table->text('Comentario')->nullable();
            $table->timestamp('CreatedAt')->nullable()->useCurrent();
            $table->timestamp('UpdatedAt')->nullable()->useCurrentOnUpdate()->useCurrent();
            $table->timestamp('DeletedAt')->nullable();

            $table->foreign('ProductoId', 'fk_calificaciones_producto')
                ->references('ProductoId')->on('productos')->cascadeOnDelete();

            // Un cliente solo puede tener una calificacion vigente por producto (upsert).
            $table->unique(['ProductoId', 'ClienteEmail'], 'uq_calificacion_producto_cliente');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('calificaciones_productos');
    }
};
