<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('cotizaciones')) {
            Schema::create('cotizaciones', function (Blueprint $table) {
                $table->id();
                $table->unsignedInteger('cliente_id')->index();
                $table->unsignedInteger('usuario_id')->index();
                $table->string('codigo', 30)->unique();
                $table->dateTime('fecha');
                $table->date('fecha_vencimiento');
                $table->decimal('subtotal', 12, 2)->default(0);
                $table->decimal('igv', 12, 2)->default(0);
                $table->decimal('total', 12, 2)->default(0);
                $table->enum('estado', ['Pendiente', 'Enviada', 'Aceptada', 'Rechazada', 'Vencida', 'Convertida en venta'])->default('Pendiente')->index();
                $table->text('observacion')->nullable();
                $table->unsignedInteger('venta_id')->nullable()->index();
                $table->timestamps();
            });
        }

        if (!Schema::hasTable('cotizacion_detalles')) {
            Schema::create('cotizacion_detalles', function (Blueprint $table) {
                $table->id();
                $table->foreignId('cotizacion_id')->index();
                $table->unsignedInteger('producto_id')->index();
                $table->integer('cantidad');
                $table->decimal('precio_unitario', 12, 2);
                $table->decimal('descuento', 5, 2)->default(0);
                $table->decimal('subtotal', 12, 2);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('cotizacion_detalles');
        Schema::dropIfExists('cotizaciones');
    }
};
