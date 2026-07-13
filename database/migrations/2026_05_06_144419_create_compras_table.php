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
        Schema::create('compras', function (Blueprint $table) {
            $table->integer('CompraId', true);
            $table->dateTime('Fecha')->nullable();
            $table->integer('ProveedorId')->nullable()->index('proveedorid');
            $table->integer('TrabajadorId')->nullable()->index('trabajadorid');
            $table->string('Serie', 10)->nullable();
            $table->string('Numero', 10)->nullable();
            $table->string('NumeroFacturaProveedor', 50)->nullable()->comment('N·mero de factura del proveedor');
            $table->decimal('Subtotal', 10)->nullable()->default(0);
            $table->decimal('Igv', 10)->nullable()->default(0);
            $table->decimal('DescuentoTotal', 10)->nullable()->default(0);
            $table->decimal('MontoTotal', 10)->nullable()->default(0);
            $table->enum('EstadoSunat', ['Pendiente', 'Aceptado', 'ANULADO'])->nullable()->default('Pendiente');
            $table->integer('MetodoPagoId')->nullable()->index('metodopagoid');
            $table->integer('TipoComprobante')->nullable()->index('tipocomprobante');
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();
            $table->dateTime('DeletedAt')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('compras');
    }
};
