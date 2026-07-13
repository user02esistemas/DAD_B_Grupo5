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
        Schema::create('pedidosweb', function (Blueprint $table) {
            $table->integer('PedidoWebId', true);
            $table->integer('VentaId')->nullable();
            $table->string('CodigoPedido', 20)->unique('codigopedido');
            $table->integer('ClienteId')->nullable()->index('idx_pedidosweb_cliente');
            $table->dateTime('Fecha')->useCurrent()->index('idx_pedidosweb_fecha');
            $table->string('NombreCliente', 150);
            $table->string('EmailCliente', 100);
            $table->string('TelefonoCliente', 20);
            $table->text('DireccionEnvio')->nullable();
            $table->enum('TipoEntrega', ['Envio', 'Recojo'])->default('Envio');
            $table->enum('Estado', ['Pendiente', 'Confirmado', 'En Preparación', 'Listo para Envío', 'Enviado', 'Listo para Recoger', 'Entregado', 'Cancelado'])->default('Pendiente')->index('idx_pedidosweb_estado');
            $table->decimal('Subtotal', 10)->default(0);
            $table->decimal('CostoEnvio', 10)->default(0);
            $table->decimal('MontoTotal', 10)->default(0);
            $table->string('MetodoPago', 50)->default('Efectivo');
            $table->integer('MetodoPagoId')->nullable()->index('fk_pedidosweb_metodopago');
            $table->text('Notas')->nullable();
            $table->dateTime('CreatedAt')->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable();
            $table->dateTime('DeletedAt')->nullable();

            $table->index(['CodigoPedido'], 'idx_pedidosweb_codigo');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pedidosweb');
    }
};
