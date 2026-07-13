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
        Schema::create('ventas', function (Blueprint $table) {
            $table->integer('VentaId', true);
            $table->dateTime('Fecha')->nullable();
            $table->integer('ClienteId')->nullable()->index('clienteid');
            $table->integer('TrabajadorId')->nullable()->index('trabajadorid');
            $table->string('Serie', 10)->nullable();
            $table->string('Numero', 10)->nullable();
            $table->decimal('Subtotal', 10)->nullable()->default(0);
            $table->decimal('Igv', 10)->nullable()->default(0);
            $table->decimal('DescuentoTotal', 10)->nullable()->default(0);
            $table->decimal('MontoTotal', 10)->nullable()->default(0);
            $table->integer('MetodoPagoId')->nullable()->index('metodopagoid');
            $table->enum('EstadoSunat', ['Pendiente', 'Aceptado', 'Rechazado', 'ANULADO'])->nullable()->default('Pendiente');
            $table->integer('TipoComprobante')->nullable()->index('tipocomprobante');
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();
            $table->dateTime('DeletedAt')->nullable();
            $table->integer('CajaSesionId')->nullable()->index('fk_ventas_cajasesion');
            $table->integer('PedidoWebId')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ventas');
    }
};
